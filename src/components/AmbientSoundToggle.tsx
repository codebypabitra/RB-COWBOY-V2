import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  westernAmbientAudio,
  type AmbientAudioState,
} from '../utils/westernAmbientAudio';

export default function AmbientSoundToggle() {
  const [audioState, setAudioState] = useState<AmbientAudioState>(() =>
    westernAmbientAudio.getState()
  );

  useEffect(() => {
    const unsubscribe = westernAmbientAudio.subscribe(setAudioState);

    const onFirstInteraction = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-ambient-toggle="true"]')) {
        return;
      }
      void westernAmbientAudio.handleUserInteraction().then((resolved) => {
        if (resolved) {
          removeListeners();
        }
      });
    };

    const removeListeners = () => {
      window.removeEventListener('pointerdown', onFirstInteraction, true);
      window.removeEventListener('click', onFirstInteraction, true);
      window.removeEventListener('keydown', onFirstInteraction, true);
      window.removeEventListener('touchend', onFirstInteraction, true);
    };

    if (!westernAmbientAudio.getState().hasInteracted) {
      window.addEventListener('pointerdown', onFirstInteraction, { capture: true, passive: true });
      window.addEventListener('click', onFirstInteraction, { capture: true, passive: true });
      window.addEventListener('keydown', onFirstInteraction, { capture: true, passive: true });
      window.addEventListener('touchend', onFirstInteraction, { capture: true, passive: true });
    }

    return () => {
      removeListeners();
      unsubscribe();
    };
  }, []);

  const isActive = audioState.isPlaying && !audioState.isMuted;
  const isMuted = audioState.isMuted;

  const label = isMuted ? 'Muted' : isActive ? 'Ambient' : 'Sound';
  const ariaLabel = isActive
    ? 'Mute western ambient background sound'
    : 'Play western ambient background sound';

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <button
        type="button"
        data-ambient-toggle="true"
        onClick={() => westernAmbientAudio.toggle()}
        aria-label={ariaLabel}
        aria-pressed={isActive}
        title={isActive ? 'Mute frontier ambiance' : 'Play frontier ambiance (wind & campfire)'}
        className={`ww-btn group flex items-center gap-2 px-3 py-2 text-[10px] tracking-[0.06em] shadow-[0_6px_18px_rgba(0,0,0,0.55)] transition-transform active:translate-y-0.5 sm:px-3.5 sm:py-2.5 ${
          isMuted
            ? '!bg-[#2d1e15]/95 !text-[#bfa48b] !shadow-[inset_3px_3px_0_#4d3424,inset_-3px_-3px_0_#140b06,0_6px_18px_rgba(0,0,0,0.55)] hover:!bg-[#3b271c]'
            : '!bg-[#6b3c1c]/95 !text-[#fff3d6] !shadow-[inset_3px_3px_0_#b5743c,inset_-3px_-3px_0_#3a1d0a,0_6px_18px_rgba(0,0,0,0.55)] hover:!bg-[#824a23]'
        }`}
      >
        <span className="relative flex h-4 w-4 items-center justify-center">
          {isMuted ? (
            <VolumeX className="h-4 w-4 text-[#bfa48b]" aria-hidden="true" />
          ) : (
            <Volume2
              className={`h-4 w-4 transition-colors ${
                isActive ? 'text-[#ffd166]' : 'text-[#f3cfa0]'
              }`}
              aria-hidden="true"
            />
          )}
        </span>

        <span className="hidden sm:inline">{label}</span>

        {isActive && (
          <span
            aria-hidden="true"
            className="flex h-3 items-end gap-[2px] pl-0.5"
          >
            <span className="h-1.5 w-[2px] animate-pulse bg-[#ffd166]" />
            <span className="h-3 w-[2px] animate-pulse bg-[#ffb732] [animation-delay:180ms]" />
            <span className="h-2 w-[2px] animate-pulse bg-[#ffd166] [animation-delay:360ms]" />
          </span>
        )}
      </button>
    </div>
  );
}
