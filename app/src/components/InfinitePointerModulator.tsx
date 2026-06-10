import React, { useRef, useState, useEffect, useCallback } from 'react';
import { usePatchState } from '../hooks/usePatchState';
import { midiService } from '../services/midiService';

export const InfinitePointerModulator: React.FC = () => {
  const [globalChannel] = usePatchState('globalChannel', '1');
  const activeChannel = Number(globalChannel);

  const [isLocked, setIsLocked] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Store raw X and Y to wrap and send MIDI
  const rawX = useRef(64);
  const rawY = useRef(0); // 0 corresponds to 0% depth initially

  // Visible positions for drawing the feedback dot
  const [visualX, setVisualX] = useState(64);
  const [visualY, setVisualY] = useState(0);

  const handlePointerLockChange = useCallback(() => {
    if (document.pointerLockElement === containerRef.current) {
      setIsLocked(true);
    } else {
      setIsLocked(false);
    }
  }, []);

  useEffect(() => {
    document.addEventListener('pointerlockchange', handlePointerLockChange);
    return () => {
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
    };
  }, [handlePointerLockChange]);

  const requestLock = () => {
    if (!isLocked && containerRef.current) {
      containerRef.current.requestPointerLock();
    }
  };

  const sensitivity = 0.5;

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isLocked) return;

    rawX.current += e.movementX * sensitivity;
    rawY.current -= e.movementY * sensitivity; // Invert Y so moving mouse up increases value

    // Wrap around 0-127
    const wrappedX = Math.floor(((rawX.current % 128) + 128) % 128);
    const wrappedY = Math.floor(((rawY.current % 128) + 128) % 128);

    setVisualX(wrappedX);
    setVisualY(wrappedY);

    try {
      midiService.sendCC(activeChannel, 1, wrappedX); // Detune
      midiService.sendCC(activeChannel, 3, wrappedY); // Vibrato Depth
    } catch (err) {
      console.error(err);
    }
  }, [isLocked, activeChannel]);

  useEffect(() => {
    if (isLocked) {
      document.addEventListener('mousemove', handleMouseMove);
    } else {
      document.removeEventListener('mousemove', handleMouseMove);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isLocked, handleMouseMove]);

  return (
    <section className="bg-surface-container-high relative p-6 solder-point solder-tl solder-tr solder-bl solder-br border border-[#32152f] h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <h2 className="font-headline text-xs tracking-[0.3em] text-tertiary uppercase">INFINITE_MODULATOR</h2>
        <div className={`text-xs font-headline ${isLocked ? 'text-primary' : 'text-tertiary opacity-50'}`}>
          {isLocked ? 'LOCKED' : 'UNLOCKED'}
        </div>
      </div>

      <div
        ref={containerRef}
        onClick={requestLock}
        className={`flex-1 min-h-[200px] relative border transition-colors cursor-crosshair group touch-none outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-high
          ${isLocked ? 'bg-black/80 border-primary shadow-[0_0_20px_#8eff71]' : 'bg-surface-container-lowest border-outline/20'}
        `}
        role="button"
        tabIndex={0}
        aria-label="Infinite Pointer Modulator Pad"
        aria-pressed={isLocked}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            requestLock();
          }
        }}
      >
        {!isLocked && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="font-headline text-xs text-tertiary opacity-60 tracking-[0.2em]">CLICK TO LOCK POINTER</span>
          </div>
        )}

        {/* Background Grid Lines */}
        <div className={`absolute inset-0 pointer-events-none transition-opacity ${isLocked ? 'opacity-30' : 'opacity-10'}`} style={{
          backgroundImage: 'linear-gradient(to right, #8eff71 1px, transparent 1px), linear-gradient(to bottom, #8eff71 1px, transparent 1px)',
          backgroundSize: '10% 10%'
        }}></div>

        {isLocked && (
          <div
            className="absolute w-6 h-6 -ml-3 -mt-3 rounded-full bg-primary pointer-events-none shadow-[0_0_20px_#8eff71] transition-all duration-75"
            style={{
              left: `${(visualX / 127) * 100}%`,
              top: `${100 - (visualY / 127) * 100}%`
            }}
          ></div>
        )}

        <div className="absolute bottom-2 left-2 font-headline text-[10px] text-tertiary opacity-75 pointer-events-none">
          CC 1: {visualX}
        </div>
        <div className="absolute top-2 right-2 font-headline text-[10px] text-secondary opacity-75 pointer-events-none origin-top-right -rotate-90 translate-x-full">
          CC 3: {visualY}
        </div>
      </div>
    </section>
  );
};
