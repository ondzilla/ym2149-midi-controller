import React, { useRef, useState, useEffect } from 'react';
import { usePatchState } from '../hooks/usePatchState';
import { midiService } from '../services/midiService';
import { percentageToMidi } from '../utils/mathUtils';

export const InfiniteModulatorPad: React.FC = () => {
  const [globalChannel] = usePatchState('globalChannel', '1');
  const activeChannel = Number(globalChannel);

  const [detune, setDetune] = usePatchState('detune', '64', (val) => {
    try { midiService.sendCC(activeChannel, 1, Number(val)); } catch (e) { console.warn('MIDI error', e); }
  });

  const [vibratoDepth, setVibratoDepth] = usePatchState('vibratoDepth', 40, (val) => {
    try { midiService.sendCC(activeChannel, 3, percentageToMidi(Number(val))); } catch (e) { console.warn('MIDI error', e); }
  });

  const padRef = useRef<HTMLDivElement>(null);
  const [isLocked, setIsLocked] = useState(false);

  // Keep track of accumulated positions independently of modulo values
  // We use the actual current states as the baseline
  const accumX = useRef(Number(detune));
  const accumY = useRef(Number(vibratoDepth));

  // Sync accumulators with state if it changes externally
  useEffect(() => {
      accumX.current = Number(detune);
  }, [detune]);

  useEffect(() => {
      accumY.current = Number(vibratoDepth);
  }, [vibratoDepth]);


  useEffect(() => {
    const handlePointerLockChange = () => {
      setIsLocked(document.pointerLockElement === padRef.current);
    };

    document.addEventListener('pointerlockchange', handlePointerLockChange);
    return () => {
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
    };
  }, []);

  const handleClick = () => {
    if (!isLocked && padRef.current) {
      padRef.current.requestPointerLock();
    } else {
        document.exitPointerLock();
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isLocked) return;

    // Adjust sensitivity. Divide by 2 makes it feel a bit more natural.
    accumX.current += e.movementX / 2;
    accumY.current -= e.movementY / 2; // Y is inverted typically (up is positive CC usually)

    const xMax = 128;
    const yMax = 101; // Vibrato depth is 0-100

    const newDetune = Math.floor(((accumX.current % xMax) + xMax) % xMax);
    const newVibratoDepth = Math.floor(((accumY.current % yMax) + yMax) % yMax);

    // Only update if changed
    if (newDetune.toString() !== detune) {
        setDetune(newDetune.toString());
    }

    if (newVibratoDepth !== vibratoDepth) {
        setVibratoDepth(newVibratoDepth);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Escape' && isLocked) {
          document.exitPointerLock();
      }
  };

  return (
    <section className="bg-surface-container-high relative p-6 solder-point solder-tl solder-tr solder-bl solder-br border border-[#32152f] h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <h2 className="font-headline text-xs tracking-[0.3em] text-tertiary uppercase">INFINITE_MODULATOR</h2>
        <button
          onClick={() => { setDetune('64'); setVibratoDepth(40); }}
          className="text-tertiary hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-high rounded p-1"
          aria-label="Reset Infinite Modulator"
          title="Reset"
        >
          <span className="material-symbols-outlined text-sm" aria-hidden="true">refresh</span>
        </button>
      </div>

      <div
        ref={padRef}
        className={`flex-1 min-h-[200px] relative border flex items-center justify-center cursor-crosshair group touch-none outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-high transition-colors ${isLocked ? 'bg-primary/5 border-primary shadow-[inset_0_0_20px_#8eff7140]' : 'bg-surface-container-lowest border-outline/20'}`}
        onClick={handleClick}
        onMouseMove={handleMouseMove}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="button"
        aria-pressed={isLocked}
        aria-label="Infinite Pointer Modulator Pad"
      >
        {/* Background Grid Lines - animated when locked */}
        <div className={`absolute inset-0 pointer-events-none opacity-10 ${isLocked ? 'animate-pulse' : ''}`} style={{
          backgroundImage: 'linear-gradient(to right, #8eff71 1px, transparent 1px), linear-gradient(to bottom, #8eff71 1px, transparent 1px)',
          backgroundSize: '10% 10%',
          backgroundPosition: `${Number(detune)}% ${100 - Number(vibratoDepth)}%`
        }}></div>

        <div className="relative z-10 text-center pointer-events-none select-none">
            {isLocked ? (
                <div className="flex flex-col items-center">
                    <span className="material-symbols-outlined text-primary text-4xl mb-2 animate-spin-slow">radar</span>
                    <span className="font-headline text-primary tracking-widest text-sm uppercase font-bold drop-shadow-[0_0_8px_#8eff71]">Modulating</span>
                    <span className="font-body text-tertiary text-xs mt-2">Press ESC to unlock</span>
                </div>
            ) : (
                <div className="flex flex-col items-center opacity-60 group-hover:opacity-100 transition-opacity">
                    <span className="material-symbols-outlined text-tertiary text-3xl mb-2">touch_app</span>
                    <span className="font-headline text-tertiary tracking-widest text-xs uppercase">Click to lock pointer</span>
                </div>
            )}
        </div>

        {/* Values feedback */}
        <div className="absolute bottom-2 left-2 font-headline text-[10px] text-tertiary opacity-75 pointer-events-none">DETUNE {detune}</div>
        <div className="absolute top-2 right-2 font-headline text-[10px] text-secondary opacity-75 pointer-events-none origin-top-right -rotate-90 translate-x-full">DEPTH {vibratoDepth}%</div>

        {/* Visual indicator of position */}
        {isLocked && (
            <div
                className="absolute w-2 h-2 bg-primary rounded-full blur-[2px] transition-all duration-75"
                style={{
                    left: `${(Number(detune) / 127) * 100}%`,
                    top: `${100 - Number(vibratoDepth)}%`,
                    transform: 'translate(-50%, -50%)'
                }}
            />
        )}
      </div>
    </section>
  );
};
