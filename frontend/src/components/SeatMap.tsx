import { useState } from 'react';

export interface SeatMapProps {
  category: 'Bus' | 'Train' | 'Flight' | string;
  totalSeats: number;
  availableSeats: number;
  bookedSeats: string[];
  selectedSeats: string[];
  onToggleSeat: (seatNumber: string) => void;
}

const BUS_COLS = ['A', 'B', 'C', 'D'] as const;
const FLIGHT_COLS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const TRAIN_SEATS_PER_COACH = 24;

function getBerthLabel(seatInCoach: number): string {
  const mod = seatInCoach % 6;
  if (mod === 1 || mod === 4) return 'LB';
  if (mod === 2 || mod === 5) return 'MB';
  return 'UB';
}

export function SeatMap({
  category,
  totalSeats,
  availableSeats,
  bookedSeats,
  selectedSeats,
  onToggleSeat,
}: SeatMapProps) {
  const bookedSet = new Set(bookedSeats);
  const selectedSet = new Set(selectedSeats);
  const isSoldOut = availableSeats <= 0;

  const totalCoaches = category === 'Train' ? Math.max(1, Math.ceil(totalSeats / TRAIN_SEATS_PER_COACH)) : 1;
  const [activeCoach, setActiveCoach] = useState(1);

  function renderSeatButton(seatNumber: string, subLabel?: string) {
    const isBooked = bookedSet.has(seatNumber);
    const isSelected = selectedSet.has(seatNumber);
    const isUnavailable = !isBooked && !isSelected && isSoldOut;

    const statusText = isBooked
      ? 'Booked'
      : isSelected
        ? 'Selected'
        : isUnavailable
          ? 'Unavailable'
          : 'Available';

    let colorClasses =
      'border-emerald-500 bg-emerald-50 text-emerald-900 hover:bg-emerald-100';
    if (isBooked) {
      colorClasses = 'border-red-300 bg-red-100 text-red-700 cursor-not-allowed';
    } else if (isSelected) {
      colorClasses = 'border-blue-700 bg-blue-600 text-white shadow-sm';
    } else if (isUnavailable) {
      colorClasses = 'border-slate-300 bg-slate-200 text-slate-400 cursor-not-allowed';
    }

    return (
      <button
        key={seatNumber}
        type="button"
        disabled={isBooked || isUnavailable}
        onClick={() => onToggleSeat(seatNumber)}
        aria-label={`Seat ${seatNumber} ${statusText}`}
        aria-pressed={isSelected}
        className={`flex h-11 min-w-[2.75rem] flex-col items-center justify-center rounded-lg border px-1.5 text-xs font-semibold transition-colors ${colorClasses}`}
      >
        <span>{seatNumber}</span>
        {subLabel && <span className="text-[9px] font-normal opacity-80">{subLabel}</span>}
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
      {/* Legend */}
      <div className="mb-4 flex flex-wrap items-center gap-4 border-b border-slate-200 pb-3 text-xs font-medium text-slate-700">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-emerald-500 bg-emerald-50" />
          Available
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-red-300 bg-red-100" />
          Booked
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-blue-700 bg-blue-600" />
          Selected
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-slate-300 bg-slate-200" />
          Unavailable
        </span>
      </div>

      {/* Train Coach Tabs */}
      {category === 'Train' && (
        <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Train coaches">
          {Array.from({ length: totalCoaches }, (_, idx) => {
            const coachNum = idx + 1;
            const active = activeCoach === coachNum;
            return (
              <button
                key={coachNum}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCoach(coachNum)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                Coach S{coachNum}
              </button>
            );
          })}
        </div>
      )}

      {/* Bus 2+2 Layout */}
      {category === 'Bus' && (
        <div className="overflow-x-auto">
          <div className="inline-flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4">
            <div className="mb-1 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Front / Driver
            </div>
            {Array.from({ length: Math.ceil(totalSeats / 4) }, (_, rowIdx) => {
              const row = rowIdx + 1;
              return (
                <div key={row} className="flex items-center gap-2">
                  <div className="flex gap-2">
                    {BUS_COLS.slice(0, 2).map((col) => {
                      const idx = rowIdx * 4 + BUS_COLS.indexOf(col);
                      return idx < totalSeats ? renderSeatButton(`${row}${col}`) : <div key={col} className="w-11" />;
                    })}
                  </div>
                  <div className="w-6 text-center text-[10px] text-slate-300">|</div>
                  <div className="flex gap-2">
                    {BUS_COLS.slice(2, 4).map((col) => {
                      const idx = rowIdx * 4 + BUS_COLS.indexOf(col);
                      return idx < totalSeats ? renderSeatButton(`${row}${col}`) : <div key={col} className="w-11" />;
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Flight 3+3 Layout */}
      {category === 'Flight' && (
        <div className="overflow-x-auto">
          <div className="inline-flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4">
            <div className="mb-1 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Cabin Front
            </div>
            {Array.from({ length: Math.ceil(totalSeats / 6) }, (_, rowIdx) => {
              const row = rowIdx + 1;
              return (
                <div key={row} className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    {FLIGHT_COLS.slice(0, 3).map((col) => {
                      const idx = rowIdx * 6 + FLIGHT_COLS.indexOf(col);
                      return idx < totalSeats ? renderSeatButton(`${row}${col}`) : <div key={col} className="w-11" />;
                    })}
                  </div>
                  <div className="w-6 text-center text-[10px] text-slate-300">|</div>
                  <div className="flex gap-1.5">
                    {FLIGHT_COLS.slice(3, 6).map((col) => {
                      const idx = rowIdx * 6 + FLIGHT_COLS.indexOf(col);
                      return idx < totalSeats ? renderSeatButton(`${row}${col}`) : <div key={col} className="w-11" />;
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Train Coach-wise Layout */}
      {category === 'Train' && (
        <div className="overflow-x-auto">
          <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-6">
            {Array.from({ length: TRAIN_SEATS_PER_COACH }, (_, idx) => {
              const globalIdx = (activeCoach - 1) * TRAIN_SEATS_PER_COACH + idx;
              if (globalIdx >= totalSeats) return null;
              const seatInCoach = idx + 1;
              const seatNumber = `S${activeCoach}-${seatInCoach}`;
              return renderSeatButton(seatNumber, getBerthLabel(seatInCoach));
            })}
          </div>
        </div>
      )}
    </div>
  );
}
