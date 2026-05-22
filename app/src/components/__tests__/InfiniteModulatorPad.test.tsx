import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { InfiniteModulatorPad } from '../InfiniteModulatorPad';
import { midiService } from '../../services/midiService';

vi.mock('../../services/midiService', () => ({
  midiService: {
    sendCC: vi.fn(),
  },
}));

vi.mock('../../hooks/usePatchState', () => ({
  usePatchState: vi.fn((key, initialValue) => {
    return [initialValue, vi.fn()];
  }),
}));

describe('InfiniteModulatorPad', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Mock Pointer Lock API
    Element.prototype.requestPointerLock = vi.fn();
    Object.defineProperty(document, 'pointerLockElement', {
      writable: true,
      value: null,
    });
  });

  it('renders the component and mapping selectors', () => {
    render(<InfiniteModulatorPad />);
    expect(screen.getByText('MODULATOR_PAD')).toBeInTheDocument();
    expect(screen.getByLabelText('X Axis CC Mapping')).toBeInTheDocument();
    expect(screen.getByLabelText('Y Axis CC Mapping')).toBeInTheDocument();
  });

  it('requests pointer lock when the pad is clicked', () => {
    render(<InfiniteModulatorPad />);
    const pad = screen.getByRole('button');
    fireEvent.click(pad);

    expect(pad.requestPointerLock).toHaveBeenCalled();
  });

  it('accumulates and wraps X and Y movements correctly', () => {
    render(<InfiniteModulatorPad />);
    const pad = screen.getByRole('button');

    // Simulate pointer lock
    Object.defineProperty(document, 'pointerLockElement', {
      value: pad,
    });
    fireEvent(document, new Event('pointerlockchange'));

    // X Axis logic testing
    // SENSITIVITY is 0.5. movementX = 256 -> accumulator = 128. Wrapped = 0.
    fireEvent.mouseMove(document, { movementX: 256, movementY: 0 } as unknown as MouseEvent);
    // CC 1 is default for X. Active channel defaults to 1.
    expect(midiService.sendCC).toHaveBeenCalledWith(1, 1, 0);

    // movementX = -10 -> accumulator = -5. Wrapped = 123.
    fireEvent.mouseMove(document, { movementX: -10, movementY: 0 } as unknown as MouseEvent);
    expect(midiService.sendCC).toHaveBeenCalledWith(1, 1, 123);

    // Y Axis logic testing (inverted). movementY = 10 -> accumulator = -5. Wrapped = 123.
    fireEvent.mouseMove(document, { movementX: 0, movementY: 10 } as unknown as MouseEvent);
    expect(midiService.sendCC).toHaveBeenCalledWith(1, 3, 123);
  });
});
