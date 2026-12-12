import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SeatMap } from '../src/components/SeatMap';

describe('SeatMap Interactive Component', () => {
  it('renders Bus 2+2 layout with legend and allows multi-seat select/deselect', async () => {
    const onToggleSeat = vi.fn();
    const user = userEvent.setup();

    render(
      <SeatMap
        category="Bus"
        totalSeats={8}
        availableSeats={7}
        bookedSeats={['1B']}
        selectedSeats={['1A']}
        onToggleSeat={onToggleSeat}
      />,
    );

    expect(screen.getByText(/^Available$/i)).toBeInTheDocument();
    expect(screen.getByText(/Booked/i)).toBeInTheDocument();
    expect(screen.getByText(/Selected/i)).toBeInTheDocument();
    expect(screen.getByText(/Unavailable/i)).toBeInTheDocument();

    const bookedSeat = screen.getByRole('button', { name: /Seat 1B.*Booked/i });
    expect(bookedSeat).toBeDisabled();

    const availableSeat = screen.getByRole('button', { name: /Seat 1C.*Available/i });
    await user.click(availableSeat);
    expect(onToggleSeat).toHaveBeenCalledWith('1C');
  });

  it('renders Train coach-wise seat and berth selection', async () => {
    const onToggleSeat = vi.fn();
    const user = userEvent.setup();

    render(
      <SeatMap
        category="Train"
        totalSeats={30}
        availableSeats={30}
        bookedSeats={[]}
        selectedSeats={[]}
        onToggleSeat={onToggleSeat}
      />,
    );

    expect(screen.getByRole('tab', { name: /Coach S1/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Coach S2/i })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Coach S2/i }));
    expect(screen.getByRole('button', { name: /Seat S2-1/i })).toBeInTheDocument();
  });

  it('renders Flight 3+3 layout', () => {
    render(
      <SeatMap
        category="Flight"
        totalSeats={12}
        availableSeats={12}
        bookedSeats={[]}
        selectedSeats={[]}
        onToggleSeat={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: /Seat 1A/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Seat 1F/i })).toBeInTheDocument();
  });
});
