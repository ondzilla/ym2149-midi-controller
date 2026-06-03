import React, { useRef, useEffect, useState } from 'react';
import { usePatchState } from '../hooks/usePatchState';
import { midiService } from '../services/midiService';

export const InfiniteModulatorPad: React.FC = () => {
  const [globalChannel] = usePatchState('globalChannel', '1');
  const activeChannel = Number(globalChannel);

  const padRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);

  const [isLocked, setIsLocked] = useState(false);

  // Using refs for accumulators to prevent re-renders on fast mousemove events
  const xAccumulator = useRef(64); // Start at center (Detune)
  const yAccumulator = useRef(40); // Start at 40 (Vibrato depth)

  const SENSITIVITY = 0.5;

  const handleClick = async () => {
    if (!padRef.current) return;
    try {
      if (document.pointerLockElement !== padRef.current) {
        await padRef.current.requestPointerLock();
      } else {
        document.exitPointerLock();
      }
    } catch (err) {
      console.warn('Pointer lock failed', err);
    }
  };

  useEffect(() => {
    const handlePointerLockChange = () => {
      setIsLocked(document.pointerLockElement === padRef.current);
    };

    document.addEventListener('pointerlockchange', handlePointerLockChange);
    return () => document.removeEventListener('pointerlockchange', handlePointerLockChange);
  }, []);

  useEffect(() => {
    const handleMouseMoveFixed = (e: MouseEvent) => {
      if (document.pointerLockElement !== padRef.current) return;

      const { movementX, movementY } = e;

      xAccumulator.current += movementX * SENSITIVITY;
      yAccumulator.current -= movementY * SENSITIVITY;

      const maxMidi = 128;

      const xWrapped = Math.floor(((xAccumulator.current % maxMidi) + maxMidi) % maxMidi);
      const yWrapped = Math.floor(((yAccumulator.current % maxMidi) + maxMidi) % maxMidi);

      try {
        midiService.sendCC(activeChannel, 1, xWrapped);
        midiService.sendCC(activeChannel, 3, yWrapped);
      } catch (err) {
        console.warn('MIDI error', err);
      }

      // Update Visual Indicator bypassing React state
      if (indicatorRef.current) {
        // Map 0-127 back to percentages for visuals
        const xPercent = (xWrapped / 127) * 100;
        // Invert Y percentage for visual top-to-bottom
        const yPercent = 100 - ((yWrapped / 127) * 100);

        indicatorRef.current.style.left = `${xPercent}%`;
        indicatorRef.current.style.top = `${yPercent}%`;
        indicatorRef.current.setAttribute('aria-valuetext', `X: ${xWrapped}, Y: ${yWrapped}`);
      }
    };

    document.addEventListener('mousemove', handleMouseMoveFixed);
    return () => document.removeEventListener('mousemove', handleMouseMoveFixed);
  }, [activeChannel]);

  return (
    <section className="bg-surface-container-high relative p-6 solder-point solder-tl solder-tr solder-bl solder-br border border-[#32152f] h-full flex flex-col min-h-[300px]">
      <div className="flex justify-between items-center mb-8">
        <h2 className="font-headline text-xs tracking-[0.3em] text-tertiary uppercase flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">all_out</span>
          INFINITE_MODULATOR
        </h2>
        <div className="flex items-center gap-2">
           <span className={`font-headline text-[10px] tracking-widest ${isLocked ? 'text-primary' : 'text-tertiary opacity-50'}`}>
             {isLocked ? 'LOCKED' : 'UNLOCKED'}
           </span>
           <div className={`w-2 h-2 rounded-full ${isLocked ? 'bg-primary shadow-[0_0_10px_#8eff71]' : 'bg-primary/20'}`}></div>
        </div>
      </div>

      <div
        ref={padRef}
        onClick={handleClick}
        className={`flex-1 relative border cursor-none group touch-none outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-high transition-colors duration-300 ${isLocked ? 'bg-black border-primary shadow-[inset_0_0_50px_rgba(142,255,113,0.1)]' : 'bg-surface-container-lowest border-outline/20 hover:border-primary/50'}`}
        role="button"
        tabIndex={0}
        aria-pressed={isLocked}
        aria-label="Infinite Modulator Pad. Click to lock pointer."
        title="Click to lock pointer and modulate infinitely"
        onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleClick();
            }
        }}
      >
        {/* Background Grid Lines that glow when locked */}
        <div className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${isLocked ? 'opacity-30' : 'opacity-10'}`} style={{
          backgroundImage: 'linear-gradient(to right, #8eff71 1px, transparent 1px), linear-gradient(to bottom, #8eff71 1px, transparent 1px)',
          backgroundSize: '10% 10%'
        }}></div>

        {/* Center Crosshairs */}
        <div className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${isLocked ? 'opacity-40' : 'opacity-20'}`}>
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-primary -translate-x-1/2"></div>
          <div className="absolute top-1/2 left-0 right-0 h-px bg-primary -translate-y-1/2"></div>
        </div>

        {/* The Indicator Puck */}
        <div
          ref={indicatorRef}
          className={`absolute w-8 h-8 -ml-4 -mt-4 rounded-full border-2 bg-primary/20 backdrop-blur-sm pointer-events-none transition-all ease-out ${isLocked ? 'border-primary shadow-[0_0_20px_#8eff71] scale-110' : 'border-primary/50 opacity-50'}`}
          style={{
            left: '50%',
            top: '50%',
            transitionDuration: isLocked ? '0ms' : '150ms' // Remove CSS transition while locked for instant 1:1 feel
          }}
        >
          <div className={`absolute inset-0 m-auto w-1 h-1 rounded-full ${isLocked ? 'bg-primary' : 'bg-primary/50'}`}></div>
        </div>

        {!isLocked && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="font-headline text-xs text-primary/70 tracking-widest bg-black/80 px-4 py-2 rounded border border-primary/30 backdrop-blur-md">
                    CLICK TO LOCK
                </span>
            </div>
        )}
      </div>
      <div className="mt-4 flex justify-between font-headline text-[10px] text-tertiary opacity-75">
        <span>X: DETUNE (CC 1)</span>
        <span>Y: VIBRATO (CC 3)</span>
      </div>
    </section>
  );
};
