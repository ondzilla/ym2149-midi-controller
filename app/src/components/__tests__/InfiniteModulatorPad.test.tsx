import { describe, it, expect, vi, beforeEach, Mock } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { InfiniteModulatorPad } from '../InfiniteModulatorPad';
import { usePatchState } from '../../hooks/usePatchState';

// Mock the custom hook
vi.mock('../../hooks/usePatchState', () => ({
  usePatchState: vi.fn(),
}));

// Mock MIDI service to prevent actual MIDI calls during tests
vi.mock('../../services/midiService', () => ({
  midiService: {
    sendCC: vi.fn(),
  },
}));

describe('InfiniteModulatorPad', () => {
  let mockSetDetune: Mock;
  let mockSetVibratoDepth: Mock;

  beforeEach(() => {
    vi.clearAllMocks();

    mockSetDetune = vi.fn();
    mockSetVibratoDepth = vi.fn();

    // Default mock implementation
    (usePatchState as unknown as Mock).mockImplementation((key: string, defaultValue: unknown) => {
      if (key === 'globalChannel') return ['1', vi.fn()];
      if (key === 'detune') return [defaultValue.toString(), mockSetDetune];
      if (key === 'vibratoDepth') return [defaultValue, mockSetVibratoDepth];
      return [defaultValue, vi.fn()];
    });
  });

  it('renders correctly with default values', () => {
    render(<InfiniteModulatorPad />);

    expect(screen.getByText('INFINITE_MODULATOR')).toBeInTheDocument();
    expect(screen.getByText('Click to lock pointer')).toBeInTheDocument();
    expect(screen.getByText('DETUNE 64')).toBeInTheDocument();
    expect(screen.getByText('DEPTH 40%')).toBeInTheDocument();
  });

  it('requests pointer lock on click', () => {
    const requestPointerLockMock = vi.fn();

    // Mock requestPointerLock on the element prototype
    const originalRequestPointerLock = HTMLElement.prototype.requestPointerLock;
    HTMLElement.prototype.requestPointerLock = requestPointerLockMock;

    render(<InfiniteModulatorPad />);

    const pad = screen.getByRole('button', { name: /Infinite Pointer Modulator Pad/i });
    fireEvent.click(pad);

    expect(requestPointerLockMock).toHaveBeenCalled();

    // Restore original prototype
    HTMLElement.prototype.requestPointerLock = originalRequestPointerLock;
  });

  it('updates state based on pointer movement when locked', () => {
    render(<InfiniteModulatorPad />);

    const pad = screen.getByRole('button', { name: /Infinite Pointer Modulator Pad/i });

    // Simulate pointer lock state change
    Object.defineProperty(document, 'pointerLockElement', {
      value: pad,
      writable: true
    });

    fireEvent(document, new Event('pointerlockchange'));

    // Initial values are detune 64, vibrato 40
    // Moving right (X) increases detune. Moving up (Y) decreases Y, which means we invert, so we increase depth
    fireEvent.mouseMove(pad, { movementX: 10, movementY: -10 });

    // Sensitivity is divided by 2: 64 + 5 = 69, 40 - (-5) = 45
    expect(mockSetDetune).toHaveBeenCalledWith('69');
    expect(mockSetVibratoDepth).toHaveBeenCalledWith(45);

    Object.defineProperty(document, 'pointerLockElement', {
      value: null,
      writable: true
    });
  });
});
