import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { InfiniteModulator } from '../InfiniteModulator';
import { midiService } from '../../services/midiService';

vi.mock('../../services/midiService', () => ({
  midiService: {
    sendCC: vi.fn(),
  },
}));

// Mock usePatchState to return default values and a dummy setter
vi.mock('../../hooks/usePatchState', () => ({
  usePatchState: vi.fn((key, defaultVal) => [defaultVal, vi.fn()]),
}));

describe('InfiniteModulator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders correctly and has initial state', () => {
    render(<InfiniteModulator />);
    expect(screen.getByText('INFINITE_MODULATOR')).toBeInTheDocument();
    expect(screen.getByText('CLICK TO LOCK')).toBeInTheDocument();
  });

  it('requests pointer lock on click', () => {
    render(<InfiniteModulator />);
    const pad = screen.getByRole('button', { name: 'Infinite Modulator Pad' });

    pad.requestPointerLock = vi.fn();
    fireEvent.click(pad);

    expect(pad.requestPointerLock).toHaveBeenCalled();
  });

  it('handles pointerlockchange correctly', () => {
    render(<InfiniteModulator />);
    const pad = screen.getByRole('button', { name: 'Infinite Modulator Pad' });

    // Simulate pointer lock active
    Object.defineProperty(document, 'pointerLockElement', {
      value: pad,
      configurable: true,
    });

    fireEvent(document, new Event('pointerlockchange'));

    // "CLICK TO LOCK" should not be visible when locked
    expect(screen.queryByText('CLICK TO LOCK')).not.toBeInTheDocument();
  });

  it('handles mousemove and sends MIDI CC when locked', () => {
    render(<InfiniteModulator />);
    const pad = screen.getByRole('button', { name: 'Infinite Modulator Pad' });

    // Activate pointer lock
    Object.defineProperty(document, 'pointerLockElement', {
      value: pad,
      configurable: true,
    });
    fireEvent(document, new Event('pointerlockchange'));

    // Create a custom MouseEvent to include movementX/Y
    const mouseMoveEvent = new MouseEvent('mousemove', {
      bubbles: true,
    }) as unknown as MouseEvent & { movementX: number; movementY: number };

    // Add movement properties for the test
    Object.defineProperty(mouseMoveEvent, 'movementX', { value: 10 });
    Object.defineProperty(mouseMoveEvent, 'movementY', { value: 20 });

    fireEvent(document, mouseMoveEvent);

    // Sensitivity is 0.5, so 10 * 0.5 = 5, 20 * 0.5 = 10
    // Math.floor(((0 + 5) % 128 + 128) % 128) = 5
    // Math.floor(((0 + 10) % 128 + 128) % 128) = 10

    // Default CC X is 1, Default CC Y is 3. Default channel is 1.
    expect(midiService.sendCC).toHaveBeenCalledWith(1, 1, 5);
    expect(midiService.sendCC).toHaveBeenCalledWith(1, 3, 10);
  });

  it('wraps accumulated values correctly', () => {
    render(<InfiniteModulator />);
    const pad = screen.getByRole('button', { name: 'Infinite Modulator Pad' });

    // Activate pointer lock
    Object.defineProperty(document, 'pointerLockElement', {
      value: pad,
      configurable: true,
    });
    fireEvent(document, new Event('pointerlockchange'));

    const mouseMoveEvent = new MouseEvent('mousemove', {
      bubbles: true,
    }) as unknown as MouseEvent & { movementX: number; movementY: number };

    // Move backward by a large amount (e.g., -300 * 0.5 = -150)
    Object.defineProperty(mouseMoveEvent, 'movementX', { value: -300 });
    Object.defineProperty(mouseMoveEvent, 'movementY', { value: 0 });

    fireEvent(document, mouseMoveEvent);

    // -150 modulo wrap: Math.floor(((-150 % 128) + 128) % 128)
    // -150 % 128 = -22
    // -22 + 128 = 106
    // 106 % 128 = 106
    expect(midiService.sendCC).toHaveBeenCalledWith(1, 1, 106);
  });
});
