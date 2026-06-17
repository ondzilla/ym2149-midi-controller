import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { InfiniteRibbon } from '../InfiniteRibbon';
import { midiService } from '../../services/midiService';
import { usePatchState } from '../../hooks/usePatchState';

// Mock the hook and midiService
vi.mock('../../hooks/usePatchState');
vi.mock('../../services/midiService', () => ({
  midiService: {
    sendCC: vi.fn(),
  },
}));

describe('InfiniteRibbon', () => {
  let mockRequestPointerLock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();

    // Default mock implementation for channel
    vi.mocked(usePatchState).mockReturnValue(['1', vi.fn()] as unknown as [string, (val: string) => void]);

    // Polyfill requestPointerLock for jsdom
    mockRequestPointerLock = vi.fn();
    HTMLDivElement.prototype.requestPointerLock = mockRequestPointerLock;
  });

  it('renders the Infinite Ribbon component', () => {
    render(<InfiniteRibbon />);
    expect(screen.getByRole('slider')).toBeInTheDocument();
    expect(screen.getByText('CLICK TO LOCK')).toBeInTheDocument();
  });

  it('requests pointer lock when clicked', () => {
    render(<InfiniteRibbon />);

    const pad = screen.getByRole('slider');
    fireEvent.pointerDown(pad);

    expect(mockRequestPointerLock).toHaveBeenCalled();
  });

  it('sends MIDI CC data on mousemove when locked', () => {
    render(<InfiniteRibbon />);

    const pad = screen.getByRole('slider');

    // Simulate lock request
    fireEvent.pointerDown(pad);

    // Manually trigger pointerlockchange to transition state
    Object.defineProperty(document, 'pointerLockElement', {
      value: pad,
      configurable: true,
    });
    fireEvent(document, new Event('pointerlockchange'));

    // Check UI updated
    expect(screen.getByText('LOCKED (ESC to exit)')).toBeInTheDocument();

    // Clear initial mock calls (if any)
    vi.mocked(midiService.sendCC).mockClear();

    // Simulate mouse move
    fireEvent.mouseMove(document, { movementX: 10, movementY: -10 });

    // Verify MIDI send CC calls
    // Note: accumulation starts at x=64, y=0. Sensitivity is 2.
    // X: 64 + 10/2 = 69 (CC 1)
    // Y: 0 - (-10)/2 = 5 (CC 3)

    expect(midiService.sendCC).toHaveBeenCalledWith(1, 1, 69);
    expect(midiService.sendCC).toHaveBeenCalledWith(1, 3, 5);
  });

  it('wraps accumulated values correctly', () => {
    render(<InfiniteRibbon />);

    const pad = screen.getByRole('slider');
    fireEvent.pointerDown(pad);
    Object.defineProperty(document, 'pointerLockElement', {
      value: pad,
      configurable: true,
    });
    fireEvent(document, new Event('pointerlockchange'));
    vi.mocked(midiService.sendCC).mockClear();

    // Move deeply into negative to test modulo wrapping
    fireEvent.mouseMove(document, { movementX: -300, movementY: 300 });

    // X started at 64. -300/2 = -150. 64 - 150 = -86.
    // -86 wrapped 0-127 is Math.floor(((-86 % 128) + 128) % 128) = 42

    // Y started at 0. -(300)/2 = -150. 0 - 150 = -150.
    // -150 wrapped 0-127 is Math.floor(((-150 % 128) + 128) % 128) = 106

    expect(midiService.sendCC).toHaveBeenCalledWith(1, 1, 42);
    expect(midiService.sendCC).toHaveBeenCalledWith(1, 3, 106);
  });
});
