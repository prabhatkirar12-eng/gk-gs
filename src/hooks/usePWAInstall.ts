import { useCallback, useEffect, useState } from 'react';
import {
  detectInstallPlatform,
  type InstallPlatformMode,
} from '../utils/offlinePack';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export interface UsePWAInstallResult {
  isInstalled: boolean;
  canNativeInstall: boolean;
  isInIframe: boolean;
  platformMode: InstallPlatformMode;
  installing: boolean;
  install: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
}

function checkStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const mediaMatch = window.matchMedia?.('(display-mode: standalone)')?.matches ?? false;
  const iosStandalone =
    Boolean((window.navigator as { standalone?: boolean }).standalone);
  return mediaMatch || iosStandalone;
}

function checkInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function usePWAInstall(): UsePWAInstallResult {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => checkStandalone());
  const [installing, setInstalling] = useState<boolean>(false);

  const isInIframe = checkInIframe();
  const userAgent =
    typeof navigator !== 'undefined' ? navigator.userAgent : '';

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia?.('(display-mode: standalone)');
    const handleDisplayModeChange = () => {
      setIsInstalled(checkStandalone());
    };

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    mediaQuery?.addEventListener?.('change', handleDisplayModeChange);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      mediaQuery?.removeEventListener?.('change', handleDisplayModeChange);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) {
      return 'unavailable' as const;
    }
    setInstalling(true);
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      return outcome;
    } finally {
      setInstalling(false);
    }
  }, [deferredPrompt]);

  const platformMode = detectInstallPlatform({
    userAgent,
    isStandalone: isInstalled,
    isInIframe,
    hasNativePrompt: deferredPrompt !== null,
  });

  return {
    isInstalled,
    canNativeInstall: deferredPrompt !== null && !isInstalled,
    isInIframe,
    platformMode,
    installing,
    install,
  };
}
