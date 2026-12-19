import React, { useState } from 'react';
import { Download, Share, Smartphone, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { AdaptiveModal } from './AdaptiveModal';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label="Install Sankalp UPSC 2027 App"
        title="Install Sankalp UPSC 2027 App"
        className="h-9 px-2.5 sm:px-3 inline-flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden xs:inline sm:inline">Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Install on iPhone or iPad"
          title="Install on iPhone or iPad"
          className="h-9 px-2.5 sm:px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Smartphone className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">Install App</span>
        </button>

        <AdaptiveModal
          open={showIOSGuide}
          onClose={() => setShowIOSGuide(false)}
          title="Install Sankalp UPSC 2027"
          subtitle="Add to your iPhone or iPad Home Screen for full-screen mock tests."
          maxWidthClass="sm:max-w-md"
        >
          <div className="space-y-4">
            <ol className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
              <li className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-400 mt-0.5 shrink-0">
                  01
                </span>
                <span>
                  Tap the{' '}
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-900 dark:text-slate-100">
                    <Share className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                    Share
                  </span>{' '}
                  button in your Safari navigation bar.
                </span>
              </li>
              <li className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-400 mt-0.5 shrink-0">
                  02
                </span>
                <span>
                  Scroll down and tap{' '}
                  <strong className="text-slate-900 dark:text-slate-100">
                    Add to Home Screen
                  </strong>
                  .
                </span>
              </li>
              <li className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-400 mt-0.5 shrink-0">
                  03
                </span>
                <span>
                  Tap <strong className="text-slate-900 dark:text-slate-100">Add</strong> to launch
                  Sankalp 27 in full-screen standalone mode.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full py-2.5 text-sm font-semibold text-white bg-slate-900 dark:bg-blue-600 rounded-lg hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors cursor-pointer"
            >
              Got It
            </button>
          </div>
        </AdaptiveModal>
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-4 right-4 sm:right-auto z-50 flex items-center gap-2 rounded-lg bg-amber-800 dark:bg-amber-700 border border-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline Mode — Cached interface active. Connect to sync answers.</span>
    </div>
  );
};
