import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export const PWAInstallButton: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowGuide(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Install app on this device"
        title="ដំឡើងកម្មវិធីលើទូរស័ព្ទ ឬកុំព្យូទ័រ"
        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#f2be63]/35 bg-[#f2be63]/14 px-3 text-xs font-khmer font-medium text-[#ffd98a] hover:bg-[#f2be63]/24 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2be63]"
      >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">ដំឡើង App</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060b14]/72 px-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#f2be63]/30 bg-[#0f1929] p-6 shadow-[0_24px_64px_rgba(0,0,0,0.65)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-moul text-base text-[#f7e8c8]">ដំឡើងលើឧបករណ៍របស់អ្នក</h3>
                <p className="mt-1 text-xs font-khmer text-[#aeb8c9]">
                  {isIOS
                    ? 'សម្រាប់ iPhone / iPad (Safari)'
                    : 'សម្រាប់ Windows, Mac និង Android'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 text-[#cfd8e6] hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-sm font-khmer text-[#e2e8f0] leading-relaxed">
              {isIOS ? (
                <>
                  <p>1. ចុចប៊ូតុង <strong className="text-[#ffd98a]">Share</strong> នៅខាងក្រោម Safari។</p>
                  <p>2. រំកិលចុះ រួចចុច <strong className="text-[#ffd98a]">Add to Home Screen</strong>។</p>
                </>
              ) : (
                <>
                  <p>
                    <strong className="text-[#ffd98a]">Windows / Android (Chrome / Edge):</strong>{' '}
                    ចុចម៉ឺនុយ <strong>⋮</strong> → <strong>Install App / Add to Home screen</strong>។
                  </p>
                  <p>
                    <strong className="text-[#ffd98a]">macOS (Safari):</strong>{' '}
                    ចុច <strong>File → Add to Dock</strong>។
                  </p>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-xl bg-[#f2be63] py-2.5 text-sm font-semibold font-khmer text-[#101826] hover:bg-[#ffd480] transition-colors cursor-pointer"
            >
              យល់ព្រម
            </button>
          </div>
        </div>
      )}
    </>
  );
};
