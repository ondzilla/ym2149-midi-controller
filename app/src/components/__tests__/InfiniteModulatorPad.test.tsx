import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { InfiniteModulatorPad } from '../InfiniteModulatorPad';
import { midiService } from '../../services/midiService';

vi.mock('../../services/midiService', () => ({
  midiService: {
    sendCC: vi.fn(),
  },
}));

describe('InfiniteModulatorPad', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('renders the component and initial state correctly', () => {
    render(<InfiniteModulatorPad />);
    expect(screen.getByText('INFINITE_MODULATOR')).toBeInTheDocument();
    expect(screen.getByText('CLICK TO ENGAGE POINTER LOCK')).toBeInTheDocument();
  });

  it('requests pointer lock on click when not locked', () => {
    render(<InfiniteModulatorPad />);
    const pad = screen.getByRole('button', { name: /Infinite Modulator Pad/i });

    pad.requestPointerLock = vi.fn();
    fireEvent.pointerDown(pad);

    expect(pad.requestPointerLock).toHaveBeenCalled();
  });

  it('updates state and visual indicator when pointerlockchange is dispatched', () => {
    render(<InfiniteModulatorPad />);
    const pad = screen.getByRole('button', { name: /Infinite Modulator Pad/i });

    // Simulate pointer lock active
    Object.defineProperty(document, 'pointerLockElement', {
      writable: true,
      value: pad,
    });

    fireEvent(document, new Event('pointerlockchange'));

    // "CLICK TO ENGAGE" should disappear when locked
    expect(screen.queryByText('CLICK TO ENGAGE POINTER LOCK')).not.toBeInTheDocument();
    expect(pad).toHaveAttribute('aria-pressed', 'true');

    // Simulate pointer lock released
    Object.defineProperty(document, 'pointerLockElement', {
      writable: true,
      value: null,
    });

    fireEvent(document, new Event('pointerlockchange'));

    expect(screen.getByText('CLICK TO ENGAGE POINTER LOCK')).toBeInTheDocument();
    expect(pad).toHaveAttribute('aria-pressed', 'false');
  });

  it('sends MIDI CC on mouse move when locked', () => {
    render(<InfiniteModulatorPad />);
    const pad = screen.getByRole('button', { name: /Infinite Modulator Pad/i });

    // Simulate pointer lock active
    Object.defineProperty(document, 'pointerLockElement', {
      writable: true,
      value: pad,
    });
    fireEvent(document, new Event('pointerlockchange'));

    // Simulate mouse move
    fireEvent.mouseMove(pad, {
      movementX: 20, // 20 * 0.5 sensitivity = 10. Accum = 64 + 10 = 74
      movementY: -10, // -(-10 * 0.5) = +5. Accum = 64 + 5 = 69
    });

    // Global channel defaults to 1. CC defaults to 1 and 3.
    expect(midiService.sendCC).toHaveBeenCalledWith(1, 1, 74); // X
    expect(midiService.sendCC).toHaveBeenCalledWith(1, 3, 69); // Y
  });
});
