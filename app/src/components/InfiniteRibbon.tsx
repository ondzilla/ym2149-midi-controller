import React, { useRef, useState, useEffect } from 'react';
import { usePatchState } from '../hooks/usePatchState';
import { midiService } from '../services/midiService';

export const InfiniteRibbon: React.FC = () => {
  const [globalChannel] = usePatchState('globalChannel', '1');
  const activeChannel = Number(globalChannel);

  const [isLocked, setIsLocked] = useState(false);
  const padRef = useRef<HTMLDivElement>(null);

  // Accumulate unbounded mouse movements
  const accumX = useRef(64);
  const accumY = useRef(0);

  useEffect(() => {
    const handleLockChange = () => {
      if (document.pointerLockElement === padRef.current) {
        setIsLocked(true);
      } else {
        setIsLocked(false);
      }
    };

    document.addEventListener('pointerlockchange', handleLockChange);
    return () => {
      document.removeEventListener('pointerlockchange', handleLockChange);
    };
  }, []);

  useEffect(() => {
    if (!isLocked) return;

    const handleMouseMove = (e: MouseEvent) => {
      // Sensitivity factor, lower means faster movement
      const sensitivity = 2;

      accumX.current += e.movementX / sensitivity;
      accumY.current -= e.movementY / sensitivity; // Invert Y so up increases value

      // Wrap values securely 0-127
      const wrapX = Math.floor(((accumX.current % 128) + 128) % 128);
      const wrapY = Math.floor(((accumY.current % 128) + 128) % 128);

      try {
        midiService.sendCC(activeChannel, 1, wrapX);
      } catch (err) {
        console.warn('MIDI error', err);
      }

      try {
        midiService.sendCC(activeChannel, 3, wrapY);
      } catch (err) {
        console.warn('MIDI error', err);
      }

      // Update visual feedback directly without React renders for performance
      if (padRef.current) {
         padRef.current.style.setProperty('--ribbon-x', `${(wrapX / 127) * 100}%`);
         padRef.current.style.setProperty('--ribbon-y', `${(wrapY / 127) * 100}%`);
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isLocked, activeChannel]);

  const handlePointerDown = () => {
    if (!isLocked && padRef.current) {
      padRef.current.requestPointerLock();
    }
  };

  return (
    <section className="bg-surface-container-high relative p-6 solder-point solder-tl solder-tr solder-bl solder-br border border-[#32152f] h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <h2 className="font-headline text-xs tracking-[0.3em] text-tertiary uppercase">INFINITE_RIBBON</h2>
      </div>

      <div
        ref={padRef}
        className={`flex-1 min-h-[200px] relative border cursor-crosshair group touch-none outline-none transition-colors ${
          isLocked ? 'bg-surface-container border-primary shadow-[0_0_15px_rgba(142,255,113,0.2)]' : 'bg-surface-container-lowest border-outline/20'
        }`}
        onPointerDown={handlePointerDown}
        tabIndex={0}
        role="slider"
        aria-label="Infinite Ribbon Controller"
        aria-valuemin={0}
        aria-valuemax={127}
      >
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
           <span className={`font-headline tracking-widest text-sm transition-opacity ${isLocked ? 'opacity-10 text-primary' : 'opacity-50 text-tertiary'}`}>
              {isLocked ? 'LOCKED (ESC to exit)' : 'CLICK TO LOCK'}
           </span>
        </div>

        {/* Visual feedback crosshair */}
        <div
          className="absolute w-full h-px bg-primary/40 pointer-events-none transition-opacity duration-100"
          style={{ top: 'var(--ribbon-y, 50%)', opacity: isLocked ? 1 : 0 }}
        />
        <div
          className="absolute h-full w-px bg-primary/40 pointer-events-none transition-opacity duration-100"
          style={{ left: 'var(--ribbon-x, 50%)', opacity: isLocked ? 1 : 0 }}
        />

        {/* Visual Puck */}
        <div
          className="absolute w-4 h-4 -ml-2 -mt-2 rounded-full bg-primary shadow-[0_0_10px_#8eff71] pointer-events-none transition-opacity duration-100"
          style={{
            left: 'var(--ribbon-x, 50%)',
            top: 'var(--ribbon-y, 50%)',
            opacity: isLocked ? 1 : 0
          }}
        />
      </div>
    </section>
  );
};
