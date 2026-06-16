import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { DrumSequencer } from '../DrumSequencer';

// Mock transport and midi services
vi.mock('../../services/transportService', () => ({
  transportService: {
    isPlaying: false,
    bpm: 120,
    currentStep: 0,
    subscribe: vi.fn(() => vi.fn()),
    play: vi.fn(),
    pause: vi.fn(),
    stop: vi.fn(),
    setBpm: vi.fn()
  }
}));

vi.mock('../../services/midiService', () => ({
  midiService: {
    sendNoteOn: vi.fn(),
    sendNoteOff: vi.fn()
  }
}));

describe('DrumSequencer', () => {
  it('should render the sequencer with correct initial state and aria attributes', () => {
    render(<DrumSequencer />);

    // Check heading
    expect(screen.getByRole('heading', { name: /sequencer_core/i })).toBeInTheDocument();

    // Check step toggles for aria-pressed
    const firstStep = screen.getByRole('button', { name: /^toggle dog yap step 1$/i });
    expect(firstStep).toBeInTheDocument();
    expect(firstStep).toHaveAttribute('aria-pressed', 'false');
  });

  it('should update aria-pressed attribute when a step is toggled', async () => {
    render(<DrumSequencer />);

    const firstStep = screen.getByRole('button', { name: /^toggle kick step 1$/i });
    expect(firstStep).toHaveAttribute('aria-pressed', 'false');

    // Toggle on
    await userEvent.click(firstStep);
    expect(firstStep).toHaveAttribute('aria-pressed', 'true');

    // Toggle off
    await userEvent.click(firstStep);
    expect(firstStep).toHaveAttribute('aria-pressed', 'false');
  });
});
