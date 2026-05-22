import React, { useRef, useEffect, useState, useCallback } from 'react';
import { usePatchState } from '../hooks/usePatchState';
import { midiService } from '../services/midiService';

// Available CCs based on hardware spec
const CC_OPTIONS = [
  { value: '1', label: 'CC 1 (Detune)' },
  { value: '3', label: 'CC 3 (Vibrato Depth)' },
  { value: '4', label: 'CC 4 (Vibrato Speed)' },
  { value: '6', label: 'CC 6 (Arpeggiator pattern)' }
];

export const InfiniteModulatorPad: React.FC = () => {
  const [globalChannel] = usePatchState('globalChannel', '1');
  const activeChannel = Number(globalChannel);

  const [isLocked, setIsLocked] = useState(false);

  // Use state for tracking mappings since usePatchState triggers MIDI side-effects
  // on value change which we might not want just when changing the mapping
  const [xAxisCC, setXAxisCC] = usePatchState('infiniteXCC', '1');
  const [yAxisCC, setYAxisCC] = usePatchState('infiniteYCC', '3');

  const xAccumulatorRef = useRef(0);
  const yAccumulatorRef = useRef(0);
  const padRef = useRef<HTMLDivElement>(null);

  // We want to scale the movement down so it's controllable
  const SENSITIVITY = 0.5;

  const handlePointerLockChange = useCallback(() => {
    if (document.pointerLockElement === padRef.current) {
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

  const handlePointerLockError = useCallback(() => {
    setIsLocked(false);
    console.error('Pointer lock failed');
  }, []);

  useEffect(() => {
    document.addEventListener('pointerlockerror', handlePointerLockError);
    return () => {
      document.removeEventListener('pointerlockerror', handlePointerLockError);
    };
  }, [handlePointerLockError]);


  const sendMidiCC = useCallback((cc: number, value: number) => {
    try {
      midiService.sendCC(activeChannel, cc, value);
    } catch (e) {
      console.warn('MIDI error', e);
    }
  }, [activeChannel]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== padRef.current) return;

      // Update X
      if (xAxisCC !== 'off') {
        xAccumulatorRef.current += e.movementX * SENSITIVITY;
        const xVal = Math.floor(((xAccumulatorRef.current % 128) + 128) % 128);
        sendMidiCC(Number(xAxisCC), xVal);
      }

      // Update Y
      if (yAxisCC !== 'off') {
        // usually Y movement down is positive in browser, but users might expect "up" to increase value.
        // Let's invert Y so moving mouse up increases the value.
        yAccumulatorRef.current -= e.movementY * SENSITIVITY;
        const yVal = Math.floor(((yAccumulatorRef.current % 128) + 128) % 128);
        sendMidiCC(Number(yAxisCC), yVal);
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
  }, [isLocked, xAxisCC, yAxisCC, sendMidiCC]);


  const handleClick = () => {
    if (!padRef.current) return;
    if (document.pointerLockElement !== padRef.current) {
      padRef.current.requestPointerLock();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <div className="bg-surface-container border border-[#32152f] p-4 flex flex-col h-full gap-4 relative solder-point solder-tl solder-tr solder-bl solder-br">
      <div className="flex justify-between items-center z-10 relative">
        <h2 className="font-headline text-xs tracking-[0.3em] text-tertiary uppercase">MODULATOR_PAD</h2>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <label className="text-[10px] text-tertiary opacity-60 uppercase font-headline">X:</label>
            <select
              value={xAxisCC}
              onChange={(e) => setXAxisCC(e.target.value)}
              className="bg-surface-container-highest border border-outline-variant/20 text-xs px-2 py-1 text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="X Axis CC Mapping"
            >
              <option value="off">Off</option>
              {CC_OPTIONS.map(opt => (
                <option key={`x-${opt.value}`} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-[10px] text-tertiary opacity-60 uppercase font-headline">Y:</label>
            <select
              value={yAxisCC}
              onChange={(e) => setYAxisCC(e.target.value)}
              className="bg-surface-container-highest border border-outline-variant/20 text-xs px-2 py-1 text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="Y Axis CC Mapping"
            >
              <option value="off">Off</option>
              {CC_OPTIONS.map(opt => (
                <option key={`y-${opt.value}`} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div
        ref={padRef}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="button"
        aria-pressed={isLocked}
        className={`flex-1 min-h-[200px] border relative overflow-hidden transition-colors duration-300 flex items-center justify-center cursor-crosshair focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-high ${
          isLocked
            ? 'bg-primary/20 border-primary shadow-[0_0_15px_rgba(255,156,244,0.3)]'
            : 'bg-surface-container-high border-outline-variant/30 hover:border-primary/50'
        }`}
      >
        {isLocked ? (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {/* Crosshair indicator */}
            <div className="w-full h-[1px] bg-primary/50 absolute top-1/2 left-0 transform -translate-y-1/2" />
            <div className="h-full w-[1px] bg-primary/50 absolute left-1/2 top-0 transform -translate-x-1/2" />
            <div className="w-4 h-4 border-2 border-primary rounded-full absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 shadow-[0_0_10px_#ff9cf4]" />
            <div className="absolute top-4 text-primary text-xs uppercase tracking-widest animate-pulse font-headline">LOCKED - Press ESC to release</div>
          </div>
        ) : (
          <div className="text-tertiary opacity-50 text-xs uppercase tracking-widest font-headline text-center px-4">
            Click to Lock Pointer<br/>&amp; Modulate Infinite
          </div>
        )}
      </div>
    </div>
  );
};
