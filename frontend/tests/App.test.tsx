import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App.tsx';

describe('Travel Booking System Application Shell', () => {
  it('renders the project title in a top-level heading', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /Travel Booking System/i, level: 1 }),
    ).toBeInTheDocument();
  });

  it('renders responsive banner, main workspace, and status notice without unverified booking flows', () => {
    render(<App />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(
      screen.getByText(/Foundation Ready — Awaiting Assessment Requirements/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });
});
