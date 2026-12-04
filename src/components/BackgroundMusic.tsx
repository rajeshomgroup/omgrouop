'use client';

import { useEffect, useRef, useState } from 'react';

// Balanced light background level for the upbeat pop track
const TARGET_VOLUME = 0.18;

export default function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);
  const userPausedRef = useRef(false);
  const fadeFrameRef = useRef(0);

  useEffect(() => {
    const preloader = document.getElementById('preloader');
    const check = () => {
      if (!preloader || preloader.classList.contains('loaded')) setVisible(true);
    };
    check();
    if (!preloader) return;
    const observer = new MutationObserver(check);
    observer.observe(preloader, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const fadeTo = (target: number, durationMs = 1100) => {
      cancelAnimationFrame(fadeFrameRef.current);
      const startVol = audio.volume;
      const startTime = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * progress));
        if (progress < 1) {
          fadeFrameRef.current = requestAnimationFrame(step);
        }
      };
      fadeFrameRef.current = requestAnimationFrame(step);
    };

    const tryStart = () => {
      if (userPausedRef.current || !audio.paused || document.hidden) return;
      audio.volume = 0;
      audio
        .play()
        .then(() => {
          setPlaying(true);
          fadeTo(TARGET_VOLUME, 1200);
          removeUnlockListeners();
        })
        .catch(() => {
          // Browser blocked autoplay until first user gesture.
        });
    };

    const onFirstInteraction = () => {
      tryStart();
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (!audio.paused) {
          cancelAnimationFrame(fadeFrameRef.current);
          audio.pause();
        }
      } else if (!userPausedRef.current) {
        tryStart();
      }
    };

    const removeUnlockListeners = () => {
      window.removeEventListener('pointerdown', onFirstInteraction);
      window.removeEventListener('keydown', onFirstInteraction);
      window.removeEventListener('touchstart', onFirstInteraction);
    };

    window.addEventListener('pointerdown', onFirstInteraction, { passive: true });
    window.addEventListener('keydown', onFirstInteraction);
    window.addEventListener('touchstart', onFirstInteraction, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Attempt subtle autoplay on mount (works on browsers that permit it).
    tryStart();

    return () => {
      cancelAnimationFrame(fadeFrameRef.current);
      removeUnlockListeners();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      userPausedRef.current = true;
      cancelAnimationFrame(fadeFrameRef.current);
      audio.pause();
      setPlaying(false);
    } else {
      userPausedRef.current = false;
      audio.volume = TARGET_VOLUME;
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => {});
    }
  };

  return (
    <>
      <audio ref={audioRef} src="/assets/bg-music.mp3" loop preload="auto" aria-hidden="true" />
      <button
        type="button"
        className={`bg-music-toggle${visible ? ' is-visible' : ''}${playing ? ' is-playing' : ''}`}
        onClick={toggleMusic}
        aria-pressed={playing}
        aria-label={playing ? 'Mute background music' : 'Play background music'}
        title={playing ? 'Mute background music' : 'Play background music'}
      >
        <span className="bg-music-bars" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="bg-music-label">{playing ? 'Music On' : 'Music Off'}</span>
      </button>
    </>
  );
}
