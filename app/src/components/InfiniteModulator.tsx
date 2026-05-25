import React, { useRef, useEffect, useState } from 'react';
import { usePatchState } from '../hooks/usePatchState';
import { midiService } from '../services/midiService';

export const InfiniteModulator: React.FC = () => {
  const [globalChannel] = usePatchState('globalChannel', '1');
  const activeChannel = Number(globalChannel);

  const [detune, setDetune] = usePatchState('detune', '64', (val) => {
    try { midiService.sendCC(activeChannel, 1, Number(val)); } catch (e) { console.warn('MIDI error', e); }
  });

  const percentageToMidi = (percentage: number): number => {
    return Math.max(0, Math.min(127, Math.round((percentage / 100) * 127)));
  };

  const [vibratoDepth, setVibratoDepth] = usePatchState('vibratoDepth', 40, (val) => {
    try { midiService.sendCC(activeChannel, 3, percentageToMidi(Number(val))); } catch (e) { console.warn('MIDI error', e); }
  });

  const padRef = useRef<HTMLDivElement>(null);
  const [isLocked, setIsLocked] = useState(false);

  // Use refs for accumulators to avoid re-rendering on every mouse move
  const detuneAccumulator = useRef(Number(detune));
  // Keep an accumulator for Y from 0-127
  // we'll map the UI vibrato depth (0-100) to 0-127 for internal math
  const vibratoAccumulator = useRef(Math.floor((Number(vibratoDepth) / 100) * 127));

  useEffect(() => {
    const handlePointerLockChange = () => {
      if (document.pointerLockElement === padRef.current) {
        setIsLocked(true);
      } else {
        setIsLocked(false);
      }
    };

    document.addEventListener('pointerlockchange', handlePointerLockChange);
    return () => {
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
    };
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isLocked) return;

      const sensitivity = 2; // adjust sensitivity as needed

      // Update X (Detune)
      detuneAccumulator.current += e.movementX / sensitivity;
      const newDetune = Math.floor(((detuneAccumulator.current % 128) + 128) % 128);

      if (newDetune !== Number(detune)) {
         setDetune(newDetune.toString());
         detuneAccumulator.current = newDetune; // Keep accumulator grounded
      }

      // Update Y (Vibrato Depth) - vertical movement usually negative is up
      vibratoAccumulator.current -= e.movementY / sensitivity;
      const newVibratoCC = Math.floor(((vibratoAccumulator.current % 128) + 128) % 128);

      const newVibratoDepth = Math.floor((newVibratoCC / 127) * 100);

      if (newVibratoDepth !== Number(vibratoDepth)) {
          setVibratoDepth(newVibratoDepth);
          vibratoAccumulator.current = newVibratoCC; // Keep accumulator grounded
      }
    };

    if (isLocked) {
      document.addEventListener('mousemove', handleMouseMove);
    } else {
      document.removeEventListener('mousemove', handleMouseMove);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isLocked, detune, vibratoDepth, setDetune, setVibratoDepth]);

  const handleClick = () => {
    if (padRef.current && !isLocked) {
      padRef.current.requestPointerLock();
    }
  };

  return (
    <div className="fixed top-24 left-[50%] -translate-x-[50%] z-50 p-4 w-96 max-w-[90vw]">
        <div className="bg-surface-container-high relative p-6 solder-point solder-tl solder-tr solder-bl solder-br border border-[#32152f] flex flex-col items-center">
            <div className="flex justify-between items-center w-full mb-6">
                <h2 className="font-headline text-xs tracking-[0.3em] text-tertiary uppercase">INFINITE_MODULATOR</h2>
            </div>

            <div
                ref={padRef}
                onClick={handleClick}
                className={`w-full h-48 border-2 transition-colors cursor-crosshair flex flex-col items-center justify-center relative overflow-hidden group outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-high ${isLocked ? 'border-primary bg-primary/10 shadow-[0_0_20px_rgba(142,255,113,0.3)]' : 'border-outline/20 bg-surface-container-lowest hover:border-primary/50'}`}
                role="button"
                tabIndex={0}
                aria-pressed={isLocked}
                aria-label="Infinite Modulator Pad"
            >
                {isLocked ? (
                    <>
                        {/* Dynamic Visual Feedback when locked */}
                        <div
                           className="absolute inset-0 pointer-events-none opacity-30"
                           style={{
                              backgroundImage: 'linear-gradient(to right, #8eff71 1px, transparent 1px), linear-gradient(to bottom, #8eff71 1px, transparent 1px)',
                              backgroundSize: '20px 20px',
                              backgroundPosition: `${Number(detune) * 2}px ${Math.floor(Number(vibratoDepth) / 100 * 127) * 2}px`
                           }}
                        ></div>
                        <div className="absolute w-12 h-12 border border-primary rounded-full animate-ping opacity-50"></div>
                        <div className="w-2 h-2 bg-primary rounded-full shadow-[0_0_10px_#8eff71]"></div>
                        <div className="absolute bottom-4 font-headline text-[10px] text-primary opacity-80 uppercase tracking-widest text-center">
                            LOCKED<br/>
                            <span className="opacity-60 text-[8px]">PRESS ESC TO RELEASE</span>
                        </div>
                    </>
                ) : (
                    <div className="text-center pointer-events-none">
                        <span className="material-symbols-outlined text-4xl text-tertiary opacity-40 group-hover:opacity-80 transition-opacity mb-2 block">touch_app</span>
                        <span className="font-headline text-[10px] text-tertiary opacity-60 uppercase tracking-widest">CLICK TO LOCK POINTER</span>
                    </div>
                )}
            </div>

            <div className="flex w-full justify-between mt-4 font-headline text-[10px] text-tertiary">
                <div className="flex flex-col">
                    <span className="opacity-60">X : DETUNE (CC1)</span>
                    <span className="text-secondary font-bold text-sm">{detune}</span>
                </div>
                <div className="flex flex-col text-right">
                    <span className="opacity-60">Y : VIBRATO (CC3)</span>
                    <span className="text-secondary font-bold text-sm">{vibratoDepth}%</span>
                </div>
            </div>
        </div>
    </div>
  );
};
