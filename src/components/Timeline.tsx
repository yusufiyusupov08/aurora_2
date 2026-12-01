import { Booking, fmt, MINUTES_PER_DAY } from '@/lib/availability';

interface Props {
  bookings: Booking[];
  blocked: boolean;
}

const HOURS = Array.from({ length: 25 }, (_, i) => i);

export default function Timeline({ bookings, blocked }: Props) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">Today's Schedule</h3>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm bg-sky-400" /> Booked
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm bg-red-300" /> Blocked
          </span>
        </div>
      </div>

      <div className="relative h-10 w-full overflow-hidden rounded-lg bg-gray-100">
        {blocked && (
          <div className="absolute inset-0 flex items-center justify-center bg-red-200/70 text-xs font-medium text-red-700">
            Room unavailable
          </div>
        )}
        {!blocked &&
          bookings.map((b) => (
            <div
              key={b.id}
              className="absolute top-0 flex h-full items-center justify-center overflow-hidden bg-sky-400/90 px-1 text-[10px] font-medium text-white"
              style={{
                left: `${(b.start / MINUTES_PER_DAY) * 100}%`,
                width: `${((b.end - b.start) / MINUTES_PER_DAY) * 100}%`,
              }}
              title={`${fmt(b.start)}–${fmt(b.end)}: ${b.bookedBy}`}
            >
              {b.end - b.start >= 45 ? b.bookedBy : ''}
            </div>
          ))}
      </div>

      <div className="mt-1 flex justify-between text-[10px] text-gray-400">
        {HOURS.map((h) => (
          <span key={h}>{String(h % 24).padStart(2, '0')}</span>
        ))}
      </div>
    </div>
  );
}
