import React, { useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { featureFlags } from '@/lib/featureFlags';

interface WatermarkLayerProps {
  opacity?: number;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left' | 'center';
  size?: 'small' | 'medium' | 'large';
}

export function WatermarkLayer({ 
  opacity = 0.1, 
  position = 'bottom-right',
  size = 'small'
}: WatermarkLayerProps) {
  const { user } = useAuth();

  useEffect(() => {
    if (!user || !featureFlags.securityWatermark) return;

    // Remove existing watermark if any
    const existingWatermark = document.getElementById('security-watermark');
    if (existingWatermark) {
      existingWatermark.remove();
    }

    const watermark = document.createElement('div');
    watermark.id = 'security-watermark';
    
    // Position styles
    const positions = {
      'bottom-right': 'bottom: 15px; right: 15px;',
      'bottom-left': 'bottom: 15px; left: 15px;',
      'top-right': 'top: 15px; right: 15px;',
      'top-left': 'top: 15px; left: 15px;',
      'center': 'top: 50%; left: 50%; transform: translate(-50%, -50%);'
    };

    // Size styles
    const sizes = {
      small: 'font-size: 10px; padding: 4px 8px;',
      medium: 'font-size: 12px; padding: 6px 12px;',
      large: 'font-size: 14px; padding: 8px 16px;'
    };

    watermark.style.cssText = `
      position: fixed;
      ${positions[position]}
      background: rgba(0,0,0,${opacity});
      color: rgba(0,0,0,${opacity + 0.2});
      ${sizes[size]}
      font-family: 'Courier New', monospace;
      border-radius: 4px;
      z-index: 9999;
      pointer-events: none;
      user-select: none;
      white-space: nowrap;
      backdrop-filter: blur(1px);
      border: 1px solid rgba(0,0,0,${opacity * 0.5});
    `;

    const updateWatermark = () => {
      const timestamp = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      
      watermark.innerText = `${user.username} • ${timestamp}`;
    };

    updateWatermark();
    document.body.appendChild(watermark);

    // Update timestamp every 30 seconds
    const interval = setInterval(updateWatermark, 30000);

    return () => {
      clearInterval(interval);
      watermark.remove();
    };
  }, [user, opacity, position, size]);

  return null; // This is a side-effect component
}

// Full page diagonal watermark for high-security screens
export function DiagonalWatermark({ 
  text, 
  opacity = 0.05,
  repeat = true 
}: { 
  text?: string; 
  opacity?: number;
  repeat?: boolean;
}) {
  const { user } = useAuth();
  
  useEffect(() => {
    if (!user || !featureFlags.securityWatermark) return;

    const watermarkText = text || `${user.username} • ${user.email} • CONFIDENTIAL`;
    
    // Remove existing diagonal watermark
    const existing = document.getElementById('diagonal-watermark');
    if (existing) existing.remove();

    const watermark = document.createElement('div');
    watermark.id = 'diagonal-watermark';
    watermark.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 8888;
      overflow: hidden;
    `;

    if (repeat) {
      // Create repeating diagonal pattern
      const pattern = document.createElement('div');
      pattern.style.cssText = `
        position: absolute;
        top: -50%;
        left: -50%;
        width: 200%;
        height: 200%;
        background-image: repeating-linear-gradient(
          45deg,
          transparent,
          transparent 100px,
          rgba(0,0,0,${opacity}) 100px,
          rgba(0,0,0,${opacity}) 200px
        );
        transform: rotate(45deg);
      `;
      
      // Add text overlay
      const textOverlay = document.createElement('div');
      textOverlay.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) rotate(-45deg);
        font-family: 'Arial Black', sans-serif;
        font-size: 24px;
        font-weight: bold;
        color: rgba(0,0,0,${opacity * 2});
        white-space: nowrap;
        letter-spacing: 4px;
      `;
      textOverlay.innerText = watermarkText;
      
      watermark.appendChild(pattern);
      watermark.appendChild(textOverlay);
    } else {
      // Single centered watermark
      watermark.style.cssText += `
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: 'Arial Black', sans-serif;
        font-size: 48px;
        font-weight: bold;
        color: rgba(0,0,0,${opacity});
        transform: rotate(-45deg);
        letter-spacing: 8px;
      `;
      watermark.innerText = watermarkText;
    }

    document.body.appendChild(watermark);

    return () => watermark.remove();
  }, [user, text, opacity, repeat]);

  return null;
}

// Secure screen overlay for sensitive data
export function SecureScreenOverlay({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  return (
    <div className="relative">
      {children}
      {user && featureFlags.securityWatermark && (
        <>
          <WatermarkLayer opacity={0.08} position="bottom-right" size="small" />
          <DiagonalWatermark opacity={0.03} repeat={true} />
        </>
      )}
    </div>
  );
}
