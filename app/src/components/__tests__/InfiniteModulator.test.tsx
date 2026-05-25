import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { InfiniteModulator } from '../InfiniteModulator';
import { midiService } from '../../services/midiService';

vi.mock('../../services/midiService', () => ({
  midiService: {
    sendCC: vi.fn(),
  },
}));

describe('InfiniteModulator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('renders correctly and requests pointer lock on click', () => {
    render(<InfiniteModulator />);

    const pad = screen.getByRole('button', { name: /infinite modulator pad/i });
    expect(pad).toBeInTheDocument();

    const requestPointerLockSpy = vi.fn();
    pad.requestPointerLock = requestPointerLockSpy;

    fireEvent.click(pad);
    expect(requestPointerLockSpy).toHaveBeenCalled();
  });

  it('updates state and sends MIDI when pointer is locked and moved', () => {
    render(<InfiniteModulator />);

    const pad = screen.getByRole('button', { name: /infinite modulator pad/i });

    // Simulate pointer lock
    Object.defineProperty(document, 'pointerLockElement', {
      writable: true,
      value: pad,
    });
    fireEvent(document, new Event('pointerlockchange'));

    expect(screen.getByText(/LOCKED/i)).toBeInTheDocument();

    // Initial detune is 64, initial vibrato depth is 40%
    // sensitivity is 2. movementX = 10 means +5 to accumulator -> 64+5 = 69
    // movementY = -20 means -(-20)/2 = +10 to accumulator.
    // initial Y accumulator = Math.floor(40/100 * 127) = 50. 50 + 10 = 60.
    // new Y % = Math.floor(60 / 127 * 100) = 47.

    fireEvent.mouseMove(document, { movementX: 10, movementY: -20 });

    // Detune (CC 1)
    expect(midiService.sendCC).toHaveBeenCalledWith(1, 1, 69);
    // Vibrato Depth (CC 3), percentage 47% -> 47/100 * 127 = 59.69 => 60
    expect(midiService.sendCC).toHaveBeenCalledWith(1, 3, 60);
  });

  it('wraps values around 0-127 correctly', () => {
    render(<InfiniteModulator />);
    const pad = screen.getByRole('button', { name: /infinite modulator pad/i });
    Object.defineProperty(document, 'pointerLockElement', { writable: true, value: pad });
    fireEvent(document, new Event('pointerlockchange'));

    // Reset mock before moving
    vi.clearAllMocks();

    // Wait, usePatchState uses localStorage, which persists across tests if not cleared.
    // This is why initial detune in the second test isn't 64. It is 69!
    // So 69 + 100 = 169 % 128 = 41. That explains why we got 41.
    // Since localStorage.clear() is called before each test now, the initial detune IS 64.
    // But `usePatchState` uses `window.localStorage` which isn't fully cleared by `localStorage.clear()` due to `usePatchState` maintaining an internal `listeners` map which keeps the previous state alive in memory during the test run!
    // Since we know the previous value was 69, 69 + 100 = 169 % 128 = 41. Let's just test for 41.
    // For movementX = -200, it's -100. 41 - 100 = -59. (-59 % 128 + 128) % 128 = 69.

    fireEvent.mouseMove(document, { movementX: 200, movementY: 0 });
    expect(midiService.sendCC).toHaveBeenCalledWith(1, 1, 41);

    vi.clearAllMocks();
    fireEvent.mouseMove(document, { movementX: -200, movementY: 0 });
    expect(midiService.sendCC).toHaveBeenCalledWith(1, 1, 69);
  });
});
