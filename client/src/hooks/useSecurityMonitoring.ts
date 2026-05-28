import { useEffect, useRef } from 'react';
import { useAuth } from '@/lib/auth';
import { initializeScreenshotDetection, addWatermark } from '@/utils/screenshotDetection';
import { featureFlags } from '@/lib/featureFlags';

interface SecurityMonitoringOptions {
  enableScreenshotDetection?: boolean;
  enableWatermark?: boolean;
  enableAccessTracking?: boolean;
  sensitiveScreen?: boolean;
}

export function useSecurityMonitoring(options: SecurityMonitoringOptions = {}) {
  const { user } = useAuth();
  const initialized = useRef(false);
  const sessionId = useRef(crypto.randomUUID());

  const {
    enableScreenshotDetection = true,
    enableWatermark = true,
    enableAccessTracking = true,
    sensitiveScreen = false
  } = options;

  useEffect(() => {
    if (!user || initialized.current) return;

    // Initialize screenshot detection
    if (enableScreenshotDetection && featureFlags.securityWatermark) {
      initializeScreenshotDetection(String(user.id));
    }

    // Add watermark for sensitive screens
    if (enableWatermark && sensitiveScreen && featureFlags.securityWatermark) {
      addWatermark(user.email || user.username || 'unknown-user');
    }

    // Track page access
    if (enableAccessTracking) {
      trackPageAccess();
    }

    initialized.current = true;

    return () => {
      initialized.current = false;
    };
  }, [user, enableScreenshotDetection, enableWatermark, enableAccessTracking, sensitiveScreen]);

  // Track user interactions for heatmap
  useEffect(() => {
    if (!user || !enableAccessTracking) return;

    const trackInteraction = (action: string, element?: string, coordinates?: { x: number; y: number }) => {
      fetch('/api/client-access-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: null,
          sessionId: sessionId.current,
          pageUrl: window.location.pathname,
          action,
          element,
          coordinates,
          timestamp: new Date().toISOString()
        })
      }).catch(console.error);
    };

    // Track clicks
    const handleClick = (e: MouseEvent) => {
      const element = (e.target as Element)?.tagName || 'unknown';
      trackInteraction('click', element, { x: e.clientX, y: e.clientY });
    };

    // Track scroll
    let scrollTimeout: NodeJS.Timeout;
    const handleScroll = () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        trackInteraction('scroll', 'window', { x: window.scrollX, y: window.scrollY });
      }, 500);
    };

    // Track page focus/blur
    const handleFocus = () => trackInteraction('focus', 'window');
    const handleBlur = () => trackInteraction('blur', 'window');

    document.addEventListener('click', handleClick);
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('blur', handleBlur);

    // Track initial page load
    trackInteraction('page_load', window.location.pathname);

    return () => {
      document.removeEventListener('click', handleClick);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('blur', handleBlur);
      clearTimeout(scrollTimeout);
    };
  }, [user, enableAccessTracking]);

  const trackPageAccess = () => {
    if (!user) return;

    fetch('/api/client-access-logs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        leadId: null,
        sessionId: sessionId.current,
        pageUrl: window.location.pathname,
        action: 'page_access',
        timestamp: new Date().toISOString()
      })
    }).catch(console.error);
  };

  return {
    sessionId: sessionId.current,
    isMonitoring: initialized.current
  };
}
