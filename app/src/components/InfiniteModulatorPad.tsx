import React, { useRef, useState, useEffect, useId } from 'react';
import { usePatchState } from '../hooks/usePatchState';
import { midiService } from '../services/midiService';

const CC_OPTIONS = [
  { value: 1, label: 'CC 1 (Detune)' },
  { value: 2, label: 'CC 2 (Noise Freq)' },
  { value: 3, label: 'CC 3 (Vibrato Amount)' },
  { value: 4, label: 'CC 4 (Vibrato Speed)' },
  { value: 5, label: 'CC 5 (Env Attack)' },
  { value: 6, label: 'CC 6 (Env Decay)' },
  { value: 7, label: 'CC 7 (Volume)' },
];

export const InfiniteModulatorPad: React.FC = () => {
  const [globalChannel] = usePatchState('globalChannel', '1');
  const activeChannel = Number(globalChannel);

  const [ccX, setCcX] = usePatchState('infiniteModulatorCcX', 1);
  const [ccY, setCcY] = usePatchState('infiniteModulatorCcY', 3);

  const padRef = useRef<HTMLDivElement>(null);
  const puckRef = useRef<HTMLDivElement>(null);
  const [isLocked, setIsLocked] = useState(false);

  const accumXRef = useRef(64);
  const accumYRef = useRef(64);
  const sensitivity = 0.5;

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

  const handlePointerDown = () => {
    if (!isLocked && padRef.current) {
      padRef.current.requestPointerLock();
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isLocked) return;

    accumXRef.current += e.movementX * sensitivity;
    accumYRef.current -= e.movementY * sensitivity; // Invert Y for standard spatial mapping

    const valX = Math.floor(((accumXRef.current % 128) + 128) % 128);
    const valY = Math.floor(((accumYRef.current % 128) + 128) % 128);

    // Update visual indicator
    if (puckRef.current) {
      puckRef.current.style.left = `${(valX / 127) * 100}%`;
      puckRef.current.style.top = `${100 - (valY / 127) * 100}%`;
    }

    try {
      midiService.sendCC(activeChannel, Number(ccX), valX);
      midiService.sendCC(activeChannel, Number(ccY), valY);
    } catch (e) {
      console.warn('MIDI error', e);
    }
  };

  const ccXId = useId();
  const ccYId = useId();

  return (
    <section className="bg-surface-container-high relative p-6 solder-point solder-tl solder-tr solder-bl solder-br border border-[#32152f] h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-headline text-xs tracking-[0.3em] text-tertiary uppercase">INFINITE_MODULATOR</h2>
        <div className="flex gap-2">
           <div className="flex items-center gap-2 border border-outline-variant/20 bg-surface-container-highest px-2 py-1 rounded">
             <label htmlFor={ccXId} className="font-headline text-[10px] text-primary">X_AXIS</label>
             <select
               id={ccXId}
               value={ccX}
               onChange={(e) => setCcX(Number(e.target.value))}
               className="bg-transparent text-[10px] font-headline text-secondary cursor-pointer outline-none ring-0 border-none appearance-none"
             >
               {CC_OPTIONS.map(opt => (
                 <option key={opt.value} value={opt.value} className="bg-surface-container-highest">{opt.label}</option>
               ))}
             </select>
           </div>
           <div className="flex items-center gap-2 border border-outline-variant/20 bg-surface-container-highest px-2 py-1 rounded">
             <label htmlFor={ccYId} className="font-headline text-[10px] text-tertiary">Y_AXIS</label>
             <select
               id={ccYId}
               value={ccY}
               onChange={(e) => setCcY(Number(e.target.value))}
               className="bg-transparent text-[10px] font-headline text-secondary cursor-pointer outline-none ring-0 border-none appearance-none"
             >
               {CC_OPTIONS.map(opt => (
                 <option key={opt.value} value={opt.value} className="bg-surface-container-highest">{opt.label}</option>
               ))}
             </select>
           </div>
        </div>
      </div>

      <div
        ref={padRef}
        className={`flex-1 min-h-[200px] relative border cursor-crosshair group touch-none outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-high transition-colors ${isLocked ? 'bg-black/60 border-primary shadow-[inset_0_0_20px_rgba(142,255,113,0.2)]' : 'bg-surface-container-lowest border-outline/20'}`}
        onPointerDown={handlePointerDown}
        onMouseMove={handleMouseMove}
        tabIndex={0}
        role="button"
        aria-pressed={isLocked}
        aria-label="Infinite Modulator Pad"
      >
        {!isLocked && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="font-headline text-xs text-tertiary tracking-widest opacity-60 animate-pulse">CLICK TO ENGAGE POINTER LOCK</span>
            </div>
        )}

        {isLocked && (
           <div className="absolute inset-0 pointer-events-none opacity-20" style={{
            backgroundImage: 'radial-gradient(circle at center, #8eff71 1px, transparent 1px)',
            backgroundSize: '20px 20px'
          }}></div>
        )}

        <div
          ref={puckRef}
          className={`absolute w-8 h-8 -ml-4 -mt-4 rounded-full border-2 border-primary bg-primary/20 backdrop-blur-sm pointer-events-none shadow-[0_0_15px_#8eff71] ${isLocked ? 'opacity-100' : 'opacity-0'} transition-opacity duration-300`}
          style={{
            left: '50%',
            top: '50%'
          }}
        >
          <div className="absolute inset-0 m-auto w-1 h-1 bg-primary rounded-full"></div>
          {isLocked && (
            <>
               <div className="absolute top-1/2 left-full ml-2 w-4 h-px bg-primary/50"></div>
               <div className="absolute top-1/2 right-full mr-2 w-4 h-px bg-primary/50"></div>
               <div className="absolute left-1/2 bottom-full mb-2 h-4 w-px bg-primary/50"></div>
               <div className="absolute left-1/2 top-full mt-2 h-4 w-px bg-primary/50"></div>
            </>
          )}
        </div>
      </div>
      <p className="font-headline text-[9px] text-tertiary opacity-60 mt-4 text-center">
        PRESS ESC TO DISENGAGE.
      </p>
    </section>
  );
};
