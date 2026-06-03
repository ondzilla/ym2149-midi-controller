import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { InfiniteModulatorPad } from './InfiniteModulatorPad';

// Mock the MIDI service and usePatchState
vi.mock('../services/midiService', () => ({
  midiService: {
    sendCC: vi.fn(),
  },
}));

vi.mock('../hooks/usePatchState', () => ({
  usePatchState: vi.fn((_key, initialValue) => [initialValue, vi.fn()]),
}));

describe('InfiniteModulatorPad', () => {
  let requestPointerLockMock: ReturnType<typeof vi.fn>;
  let exitPointerLockMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();

    // Setup Pointer Lock API mocks on DOM elements
    requestPointerLockMock = vi.fn().mockResolvedValue(undefined);
    exitPointerLockMock = vi.fn();

    window.HTMLElement.prototype.requestPointerLock = requestPointerLockMock as unknown as (options?: PointerLockOptions) => Promise<void>;
    document.exitPointerLock = exitPointerLockMock as unknown as () => void;

    // Reset document.pointerLockElement
    Object.defineProperty(document, 'pointerLockElement', {
      writable: true,
      value: null,
    });
  });

  it('renders correctly initially in unlocked state', () => {
    render(<InfiniteModulatorPad />);

    expect(screen.getByText(/INFINITE_MODULATOR/i)).toBeInTheDocument();
    expect(screen.getByText(/UNLOCKED/i)).toBeInTheDocument();
    expect(screen.getByText(/CLICK TO LOCK/i)).toBeInTheDocument();
  });

  it('initiates pointer lock when clicked', async () => {
    render(<InfiniteModulatorPad />);

    const pad = screen.getByRole('button', { name: /Infinite Modulator Pad/i });
    await fireEvent.click(pad);

    expect(requestPointerLockMock).toHaveBeenCalled();
  });

  it('updates UI to locked state on pointerlockchange event', async () => {
    render(<InfiniteModulatorPad />);
    const pad = screen.getByRole('button', { name: /Infinite Modulator Pad/i });

    // Simulate lock
    Object.defineProperty(document, 'pointerLockElement', {
      writable: true,
      value: pad,
    });

    fireEvent(document, new Event('pointerlockchange'));

    expect(screen.getByText(/LOCKED/i)).toBeInTheDocument();
    expect(screen.queryByText(/CLICK TO LOCK/i)).not.toBeInTheDocument();
  });
});
