import React, { useCallback, useEffect, useRef } from 'react';

// Invisible background full-song audio player — NO song UI, NO title, NO play button.
// Plays "Champey Siem Reap" (ចំប៉ីសៀមរាប) from beginning to end in a continuous loop
// at a whisper-soft ambient volume (5%) and slow-mo pace (0.75×).
const TRACK_IDS = ['aMjubkd5zFE', 'VuJ-8x9zctI'];
const SOFT_VOLUME = 5;     // Ultra-quiet whisper-soft background volume (0..100)
const PLAYBACK_RATE = 0.75; // Slow-mo nostalgic tempo (supported by YouTube across all devices)
const FADE_IN_SECONDS = 5;

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        config: {
          videoId: string;
          host?: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: { target: YTIntroPlayer }) => void;
            onStateChange?: (event: { data: number; target: YTIntroPlayer }) => void;
            onError?: () => void;
          };
        }
      ) => YTIntroPlayer;
      PlayerState?: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
        BUFFERING: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTIntroPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  getCurrentTime?: () => number;
  getPlayerState?: () => number;
  mute: () => void;
  unMute: () => void;
  isMuted?: () => boolean;
  setVolume: (vol: number) => void;
  setPlaybackRate: (rate: number) => void;
  destroy: () => void;
}

let ytApiPromise: Promise<void> | null = null;

function loadYouTubeApi(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve) => {
    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevCallback) prevCallback();
      resolve();
    };
    const check = window.setInterval(() => {
      if (window.YT?.Player) {
        window.clearInterval(check);
        resolve();
      }
    }, 200);
    window.setTimeout(() => {
      window.clearInterval(check);
      resolve();
    }, 6000);
  });

  return ytApiPromise;
}

interface AmbientIntroAudioProps {
  muted: boolean;
}

export const AmbientIntroAudio: React.FC<AmbientIntroAudioProps> = ({ muted }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTIntroPlayer | null>(null);
  const trackIdxRef = useRef(0);
  const mutedRef = useRef(muted);
  const unlockedRef = useRef(false);
  const fadeTimerRef = useRef<number | null>(null);
  const readyRef = useRef(false);

  mutedRef.current = muted;

  const stopFadeTimer = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  // Gentle soft fade-in from 0% up to quiet 9% volume
  const startSoftFadeIn = useCallback(() => {
    stopFadeTimer();
    const player = playerRef.current;
    if (!player || !readyRef.current || mutedRef.current) return;

    const startTime = performance.now();
    try {
      player.setVolume(0);
    } catch {
      // ignore
    }

    fadeTimerRef.current = window.setInterval(() => {
      const p = playerRef.current;
      if (!p || !readyRef.current || mutedRef.current) {
        stopFadeTimer();
        return;
      }
      const elapsedSec = (performance.now() - startTime) / 1000;
      const ratio = Math.min(1, elapsedSec / FADE_IN_SECONDS);
      const eased = ratio * ratio * (3 - 2 * ratio);
      try {
        p.setVolume(Math.round(SOFT_VOLUME * eased));
      } catch {
        // ignore
      }
      if (ratio >= 1) {
        stopFadeTimer();
      }
    }, 100);
  }, [stopFadeTimer]);

  // Initialize hidden YouTube player playing the full song from start to end
  useEffect(() => {
    let cancelled = false;

    const mountPlayer = (videoId: string) => {
      if (cancelled || !mountRef.current || !window.YT?.Player) return;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }

      const hostEl = document.createElement('div');
      mountRef.current.innerHTML = '';
      mountRef.current.appendChild(hostEl);

      playerRef.current = new window.YT.Player(hostEl, {
        videoId,
        host: 'https://www.youtube-nocookie.com',
        playerVars: {
          autoplay: 1,
          start: 0,
          loop: 1,
          playlist: videoId,
          playsinline: 1,
          controls: 0,
          rel: 0,
          modestbranding: 1,
          origin: typeof window !== 'undefined' ? window.location.origin : '',
        },
        events: {
          onReady: (event) => {
            if (cancelled) return;
            readyRef.current = true;
            try {
              event.target.setPlaybackRate(PLAYBACK_RATE);
              event.target.setVolume(0);
              if (mutedRef.current) {
                event.target.mute();
              } else {
                event.target.unMute();
              }
              event.target.playVideo();

              // Fallback: start muted immediately if browser blocks unmuted autoplay,
              // then silently unmute & fade in softly on the very first interaction
              window.setTimeout(() => {
                if (cancelled) return;
                const st = event.target.getPlayerState?.();
                const YTState = window.YT?.PlayerState;
                if (YTState && st !== YTState.PLAYING) {
                  try {
                    event.target.mute();
                    event.target.playVideo();
                  } catch {
                    // ignore
                  }
                } else if (!mutedRef.current && !(event.target.isMuted?.() ?? false)) {
                  unlockedRef.current = true;
                  startSoftFadeIn();
                }
              }, 700);
            } catch {
              // ignore
            }
          },
          onStateChange: (event) => {
            if (cancelled) return;
            const YTState = window.YT?.PlayerState;
            if (!YTState) return;
            if (event.data === YTState.PLAYING) {
              try {
                event.target.setPlaybackRate(PLAYBACK_RATE);
              } catch {
                // ignore
              }
              if (unlockedRef.current && !mutedRef.current && fadeTimerRef.current === null) {
                try {
                  event.target.setVolume(SOFT_VOLUME);
                } catch {
                  // ignore
                }
              }
            } else if (event.data === YTState.ENDED) {
              // Replay full song seamlessly from the beginning
              try {
                event.target.seekTo(0, true);
                event.target.playVideo();
                if (!mutedRef.current) {
                  startSoftFadeIn();
                }
              } catch {
                // ignore
              }
            }
          },
          onError: () => {
            if (cancelled) return;
            if (trackIdxRef.current < TRACK_IDS.length - 1) {
              trackIdxRef.current += 1;
              mountPlayer(TRACK_IDS[trackIdxRef.current]);
            }
          },
        },
      });
    };

    loadYouTubeApi().then(() => {
      if (!cancelled) {
        mountPlayer(TRACK_IDS[trackIdxRef.current]);
      }
    });

    return () => {
      cancelled = true;
      stopFadeTimer();
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
    };
  }, [startSoftFadeIn, stopFadeTimer]);

  // Silently unlock background full-song audio on first click, tap, or keypress
  useEffect(() => {
    const unlock = () => {
      if (unlockedRef.current) return;
      unlockedRef.current = true;
      const player = playerRef.current;
      if (player && readyRef.current) {
        try {
          player.setPlaybackRate(PLAYBACK_RATE);
          player.setVolume(0);
          if (!mutedRef.current) {
            player.unMute();
          }
          player.playVideo();
          startSoftFadeIn();
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchend', unlock, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchend', unlock);
    };
  }, [startSoftFadeIn]);

  // Sync mute state cleanly with the game's single Mute toggle
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current) return;
    try {
      if (muted) {
        stopFadeTimer();
        player.mute();
      } else if (unlockedRef.current) {
        player.unMute();
        player.setVolume(SOFT_VOLUME);
        player.playVideo();
      }
    } catch {
      // ignore
    }
  }, [muted, stopFadeTimer]);

  // Completely invisible off-screen mount (zero visible UI)
  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed -left-[9999px] -top-[9999px] w-[160px] h-[90px] opacity-0 pointer-events-none"
    />
  );
};
