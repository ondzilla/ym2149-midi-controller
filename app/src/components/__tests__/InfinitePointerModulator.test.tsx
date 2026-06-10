import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { InfinitePointerModulator } from '../InfinitePointerModulator';
import { midiService } from '../../services/midiService';

// Mock the MIDI service
vi.mock('../../services/midiService', () => ({
  midiService: {
    sendCC: vi.fn(),
  },
}));

// Mock usePatchState to return default global channel and bypass localStorage
vi.mock('../../hooks/usePatchState', () => ({
  usePatchState: vi.fn((key, initialValue) => [initialValue, vi.fn()]),
}));

describe('InfinitePointerModulator', () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let requestPointerLockSpy: any;

  beforeEach(() => {
    vi.clearAllMocks();

    // Polyfill for requestPointerLock on the container HTMLDivElement
    if (!HTMLDivElement.prototype.requestPointerLock) {
      HTMLDivElement.prototype.requestPointerLock = vi.fn();
    }

    requestPointerLockSpy = vi.spyOn(HTMLDivElement.prototype, 'requestPointerLock').mockImplementation(() => {
        // We simulate that the lock request is instantly granted by the browser
        Object.defineProperty(document, 'pointerLockElement', {
            configurable: true,
            get: () => document.querySelector('div[role="button"]'), // the container
        });
        // Dispatch the native event
        document.dispatchEvent(new Event('pointerlockchange'));
        return Promise.resolve();
    });
  });

  afterEach(() => {
    if (requestPointerLockSpy) {
      requestPointerLockSpy.mockRestore();
    }
    // Clear the mock pointerLockElement
    Object.defineProperty(document, 'pointerLockElement', {
      configurable: true,
      get: () => null,
    });
  });

  it('renders the component in UNLOCKED state initially', () => {
    render(<InfinitePointerModulator />);
    expect(screen.getByText('UNLOCKED')).toBeInTheDocument();
    expect(screen.getByText('CLICK TO LOCK POINTER')).toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
  });

  it('activates pointer lock on click and changes state to LOCKED', () => {
    render(<InfinitePointerModulator />);
    const container = screen.getByRole('button');

    fireEvent.click(container);

    expect(requestPointerLockSpy).toHaveBeenCalled();
    expect(screen.getByText('LOCKED')).toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByText('CLICK TO LOCK POINTER')).not.toBeInTheDocument();
  });

  it('handles mousemove events when locked and dispatches MIDI CC messages with modulo wrapping', () => {
    render(<InfinitePointerModulator />);
    const container = screen.getByRole('button');

    // Activate lock
    fireEvent.click(container);

    // Simulate mouse movement (locked mode provides movementX and movementY)
    // Initial rawX is 64, rawY is 0. Sensitivity is 0.5.
    // Let's move X by +20 (rawX becomes 74) and Y by -20 (rawY becomes 10, since we subtract movementY)
    act(() => {
      const mouseMoveEvent = new MouseEvent('mousemove', { bubbles: true });
      Object.defineProperty(mouseMoveEvent, 'movementX', { value: 20 });
      Object.defineProperty(mouseMoveEvent, 'movementY', { value: -20 });
      document.dispatchEvent(mouseMoveEvent);
    });

    expect(midiService.sendCC).toHaveBeenCalledWith(1, 1, 74); // CC 1 = Detune
    expect(midiService.sendCC).toHaveBeenCalledWith(1, 3, 10); // CC 3 = Vibrato Depth

    // Verify visual labels updated
    expect(screen.getByText('CC 1: 74')).toBeInTheDocument();
    expect(screen.getByText('CC 3: 10')).toBeInTheDocument();

    // Now test continuous wrapping using modulo
    // rawX is 74. If we add +200 movementX, rawX becomes 74 + 100 = 174
    // modulo: ((174 % 128) + 128) % 128 = 46
    act(() => {
        const mouseMoveEvent = new MouseEvent('mousemove', { bubbles: true });
        Object.defineProperty(mouseMoveEvent, 'movementX', { value: 200 });
        Object.defineProperty(mouseMoveEvent, 'movementY', { value: 0 });
        document.dispatchEvent(mouseMoveEvent);
    });

    expect(midiService.sendCC).toHaveBeenCalledWith(1, 1, 46);
    expect(screen.getByText('CC 1: 46')).toBeInTheDocument();
  });

  it('does not process mousemove when unlocked', () => {
    render(<InfinitePointerModulator />);

    // We are unlocked.
    act(() => {
      const mouseMoveEvent = new MouseEvent('mousemove', { bubbles: true });
      Object.defineProperty(mouseMoveEvent, 'movementX', { value: 20 });
      Object.defineProperty(mouseMoveEvent, 'movementY', { value: -20 });
      document.dispatchEvent(mouseMoveEvent);
    });

    expect(midiService.sendCC).not.toHaveBeenCalled();
  });
});
