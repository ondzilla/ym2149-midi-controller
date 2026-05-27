import React, { useRef, useState, useEffect } from 'react';
import { usePatchState } from '../hooks/usePatchState';
import { midiService } from '../services/midiService';

export const InfiniteModulator: React.FC = () => {
  const [globalChannel] = usePatchState('globalChannel', '1');
  const activeChannel = Number(globalChannel);

  const [ccX, setCcX] = useState<number>(1);
  const [ccY, setCcY] = useState<number>(3);

  const padRef = useRef<HTMLDivElement>(null);
  const crosshairRef = useRef<HTMLDivElement>(null);

  const [isLocked, setIsLocked] = useState(false);

  const accXRef = useRef(0);
  const accYRef = useRef(0);

  const ccXRef = useRef(ccX);
  const ccYRef = useRef(ccY);
  const channelRef = useRef(activeChannel);

  useEffect(() => {
    ccXRef.current = ccX;
    ccYRef.current = ccY;
    channelRef.current = activeChannel;
  }, [ccX, ccY, activeChannel]);

  useEffect(() => {
    const handlePointerLockChange = () => {
      setIsLocked(document.pointerLockElement === padRef.current);
    };

    document.addEventListener('pointerlockchange', handlePointerLockChange);
    return () => {
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
    };
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isLocked) return;

      const sensitivity = 0.5;

      accXRef.current += e.movementX * sensitivity;
      accYRef.current += e.movementY * sensitivity;

      const midiX = Math.floor(((accXRef.current % 128) + 128) % 128);
      const midiY = Math.floor(((accYRef.current % 128) + 128) % 128);

      try {
        midiService.sendCC(channelRef.current, ccXRef.current, midiX);
        midiService.sendCC(channelRef.current, ccYRef.current, midiY);
      } catch (err) {
        console.error('MIDI error', err);
      }

      if (crosshairRef.current) {
        const visualX = (midiX / 127) * 100;
        const visualY = (midiY / 127) * 100;
        crosshairRef.current.style.left = `${visualX}%`;
        crosshairRef.current.style.top = `${visualY}%`;
      }
    };

    if (isLocked) {
      document.addEventListener('mousemove', handleMouseMove);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
    };
  }, [isLocked]);

  const handlePadClick = () => {
    if (padRef.current && !isLocked) {
      padRef.current.requestPointerLock();
    }
  };

  return (
    <section className="bg-surface-container-high relative p-6 solder-point solder-tl solder-tr solder-bl solder-br border border-[#32152f] h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <h2 className="font-headline text-xs tracking-[0.3em] text-tertiary uppercase">INFINITE_MODULATOR</h2>
      </div>

      <div className="flex gap-4 mb-4">
        <div className="flex flex-col">
          <label htmlFor="cc-x" className="font-headline text-[10px] text-tertiary opacity-60 mb-1">X-AXIS CC</label>
          <select
            id="cc-x"
            value={ccX}
            onChange={(e) => setCcX(Number(e.target.value))}
            className="bg-surface-container-lowest text-primary border border-primary/30 p-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-high"
          >
            {Array.from({ length: 120 }).map((_, i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col">
          <label htmlFor="cc-y" className="font-headline text-[10px] text-tertiary opacity-60 mb-1">Y-AXIS CC</label>
          <select
            id="cc-y"
            value={ccY}
            onChange={(e) => setCcY(Number(e.target.value))}
            className="bg-surface-container-lowest text-primary border border-primary/30 p-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-high"
          >
            {Array.from({ length: 120 }).map((_, i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
        </div>
      </div>

      <div
        ref={padRef}
        onClick={handlePadClick}
        className={`flex-1 min-h-[200px] bg-surface-container-lowest relative border ${isLocked ? 'border-primary' : 'border-outline/20'} cursor-crosshair group touch-none outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-high`}
        tabIndex={0}
        role="button"
        aria-label="Infinite Modulator Pad"
        aria-pressed={isLocked}
        title="Infinite Modulator Pad"
      >
        <div className="absolute inset-0 pointer-events-none opacity-10" style={{
          backgroundImage: 'linear-gradient(to right, #ff9cf4 1px, transparent 1px), linear-gradient(to bottom, #ff9cf4 1px, transparent 1px)',
          backgroundSize: '10% 10%'
        }}></div>

        {!isLocked && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-50">
            <span className="font-headline text-xs text-tertiary tracking-widest">CLICK TO LOCK</span>
          </div>
        )}

        {/* The Puck/Crosshair */}
        <div
          ref={crosshairRef}
          className={`absolute w-8 h-8 -ml-4 -mt-4 rounded-full border-2 border-tertiary bg-tertiary/20 backdrop-blur-sm pointer-events-none shadow-[0_0_15px_#ff9cf4] transition-opacity duration-200 ${isLocked ? 'opacity-100' : 'opacity-0'}`}
          style={{ left: '50%', top: '50%' }}
        >
          <div className="absolute inset-0 m-auto w-1 h-1 bg-tertiary rounded-full"></div>
        </div>
      </div>
    </section>
  );
};
