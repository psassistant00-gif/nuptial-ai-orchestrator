// @ts-nocheck
import html2canvas from 'html2canvas';
import { apiRequest } from '@/lib/queryClient';

export interface ScreenshotData {
  userId: string;
  screenName: string;
  triggerType: 'printscr' | 'blur' | 'devtools' | 'manual';
  userAgent: string;
  timestamp: string;
}

export function initializeScreenshotDetection(userId: string) {
  // Detect PrintScreen key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'PrintScreen' || e.keyCode === 44) {
      handleScreenshotAttempt(userId, 'printscr');
    }
  });

  // Detect window blur (potential screenshot via external tools)
  let blurTimeout: NodeJS.Timeout;
  window.addEventListener('blur', () => {
    blurTimeout = setTimeout(() => {
      handleScreenshotAttempt(userId, 'blur');
    }, 1000); // Delay to avoid false positives
  });

  window.addEventListener('focus', () => {
    clearTimeout(blurTimeout);
  });

  // Detect DevTools opening (potential screenshot via DevTools)
  let devToolsOpen = false;
  const threshold = 160;
  
  const detectDevTools = () => {
    if (window.outerHeight - window.innerHeight > threshold || 
        window.outerWidth - window.innerWidth > threshold) {
      if (!devToolsOpen) {
        devToolsOpen = true;
        handleScreenshotAttempt(userId, 'devtools');
      }
    } else {
      devToolsOpen = false;
    }
  };

  setInterval(detectDevTools, 1000);

  // Detect context menu (right-click)
  document.addEventListener('contextmenu', (e) => {
    // Allow context menu but log the attempt
    logSecurityEvent(userId, 'context_menu', {
      element: (e.target as Element)?.tagName || 'unknown',
      timestamp: new Date().toISOString()
    });
  });
}

async function handleScreenshotAttempt(userId: string, triggerType: string) {
  try {
    // Show warning to user
    showScreenshotWarning();
    
    // Capture current screen for security analysis
    const screenshotData = await captureScreenForSecurity(userId, triggerType);
    
    // Log the attempt
    await apiRequest('/api/screenshot-logs', 'POST', screenshotData);
    
    // Create security alert if needed
    await checkAndCreateAlert(userId, triggerType);
    
  } catch (error) {
    console.error('Failed to handle screenshot attempt:', error);
  }
}

async function captureScreenForSecurity(userId: string, triggerType: string): Promise<ScreenshotData> {
  const canvas = await html2canvas(document.body, {
    useCORS: true,
    allowTaint: false,
    scale: 0.5, // Reduce file size
    logging: false
  });
  
  // Convert to base64 for storage
  const imageData = canvas.toDataURL('image/jpeg', 0.7);
  
  // Get page content for AI analysis
  const pageContent = document.body.innerText.toLowerCase();
  const contentHash = btoa(pageContent.substring(0, 500)); // First 500 chars
  
  return {
    userId,
    screenName: window.location.pathname,
    triggerType: triggerType as any,
    userAgent: navigator.userAgent,
    timestamp: new Date().toISOString(),
    imageData,
    contentHash,
    pageTitle: document.title
  };
}

function showScreenshotWarning() {
  // Create floating warning message
  const warning = document.createElement('div');
  warning.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #fee2e2;
    border: 2px solid #fca5a5;
    color: #dc2626;
    padding: 16px;
    border-radius: 8px;
    font-weight: 600;
    z-index: 10000;
    max-width: 300px;
    box-shadow: 0 10px 25px rgba(0,0,0,0.1);
  `;
  
  warning.innerHTML = `
    <div style="display: flex; align-items: center; gap: 8px;">
      <span style="font-size: 18px;">⚠️</span>
      <div>
        <div>Screenshot Detected</div>
        <div style="font-size: 12px; margin-top: 4px; opacity: 0.8;">
          Admin has been notified for security review
        </div>
      </div>
    </div>
  `;
  
  document.body.appendChild(warning);
  
  setTimeout(() => {
    warning.remove();
  }, 5000);
}

async function logSecurityEvent(userId: string, eventType: string, metadata: any) {
  try {
    await apiRequest('/api/security-events', 'POST', {
      userId,
      eventType,
      metadata,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Failed to log security event:', error);
  }
}

async function checkAndCreateAlert(userId: string, triggerType: string) {
  // Check if this user has multiple screenshot attempts recently
  const recentAttempts = await apiRequest(`/api/screenshot-logs/recent/${userId}`, 'GET');
  
  if (recentAttempts.length >= 3) {
    await apiRequest('/api/security-alerts', 'POST', {
      alertType: 'multiple_screenshot_attempts',
      severity: 'high',
      userId,
      message: `User has attempted ${recentAttempts.length} screenshots in the last hour`,
      metadata: { triggerType, attempts: recentAttempts.length }
    });
  }
}

// AI-powered content classification
export function classifyScreenshotContent(contentText: string): 'clean' | 'moderate' | 'red_flag' {
  const lowered = contentText.toLowerCase();
  
  // Red flag indicators (sensitive financial/personal data)
  const redFlagKeywords = [
    'budget', 'payment', 'revenue', 'profit', 'expense', 'invoice',
    'bank account', 'credit card', 'phone number', 'address',
    'confidential', 'private', 'internal'
  ];
  
  // Moderate indicators (business data but not critical)
  const moderateKeywords = [
    'guest', 'rsvp', 'vendor', 'quote', 'proposal',
    'timeline', 'schedule', 'checklist'
  ];
  
  for (const keyword of redFlagKeywords) {
    if (lowered.includes(keyword)) {
      return 'red_flag';
    }
  }
  
  for (const keyword of moderateKeywords) {
    if (lowered.includes(keyword)) {
      return 'moderate';
    }
  }
  
  return 'clean';
}

// Watermark utility
export function addWatermark(userEmail: string) {
  const watermark = document.createElement('div');
  watermark.id = 'security-watermark';
  watermark.style.cssText = `
    position: fixed;
    bottom: 10px;
    right: 10px;
    background: rgba(0,0,0,0.05);
    color: rgba(0,0,0,0.3);
    padding: 4px 8px;
    font-size: 10px;
    font-family: monospace;
    border-radius: 3px;
    z-index: 9999;
    pointer-events: none;
    user-select: none;
  `;
  
  const timestamp = new Date().toLocaleString();
  watermark.innerText = `${userEmail} • ${timestamp}`;
  
  document.body.appendChild(watermark);
  
  // Update timestamp every minute
  setInterval(() => {
    watermark.innerText = `${userEmail} • ${new Date().toLocaleString()}`;
  }, 60000);
}