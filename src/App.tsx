import { useMemo, useState } from 'react';
import {
  rooms as sampleRooms,
  bookings as sampleBookings,
  checkAvailability,
  CheckResult,
  fmt,
  parseTime,
  MAX_BOOKING_MINUTES,
} from '@/lib/availability';
import RoomSelector from '@/components/RoomSelector';
import Timeline from '@/components/Timeline';
import ResultBanner from '@/components/ResultBanner';
import { Clock, Search, CalendarDays, Timer } from 'lucide-react';

function App() {
  const [roomId, setRoomId] = useState(sampleRooms[0].id);
  const [startTime, setStartTime] = useState('10:00');
  const [durationStr, setDurationStr] = useState('60');
  const [currentTimeStr, setCurrentTimeStr] = useState('08:00');
  const [result, setResult] = useState<CheckResult | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const selectedRoom = useMemo(
    () => sampleRooms.find((r) => r.id === roomId)!,
    [roomId],
  );
  const roomBookings = useMemo(
    () => sampleBookings.filter((b) => b.roomId === roomId),
    [roomId],
  );

  const current = parseTime(currentTimeStr) ?? 0;

  const handleCheck = () => {
    setFormError(null);

    const start = parseTime(startTime);
    const duration = parseDuration(durationStr);

    if (start === null || duration === null) {
      setFormError('Please enter a valid start time (HH:MM) and duration in minutes.');
      setResult(null);
      return;
    }

    const res = checkAvailability(
      selectedRoom,
      { start, duration },
      sampleBookings,
      current,
    );
    setResult(res);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-slate-100">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-white shadow-sm">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">Smart Campus Room Checker</h1>
            <p className="text-xs text-gray-500">
              Campus time: <span className="font-medium text-gray-700">{fmt(current)}</span> —
              adjust below; bookings must start after this time.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-5 px-4 py-6">
        {/* Room selection */}
        <section>
          <h2 className="mb-2 text-sm font-semibold text-gray-700">1. Select a room</h2>
          <RoomSelector rooms={sampleRooms} selectedId={roomId} onSelect={setRoomId} />
        </section>

        {/* Schedule timeline */}
        <section>
          <h2 className="mb-2 text-sm font-semibold text-gray-700">
            2. Review schedule for {selectedRoom.name}
          </h2>
          <Timeline bookings={roomBookings} blocked={selectedRoom.blocked} />
        </section>

        {/* Time interval form */}
        <section>
          <h2 className="mb-2 text-sm font-semibold text-gray-700">3. Choose a start time & duration</h2>
          <div className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="mb-4">
              <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-gray-600">
                <Clock className="h-3.5 w-3.5" /> Current campus time
              </label>
              <input
                type="time"
                value={currentTimeStr}
                onChange={(e) => {
                  setCurrentTimeStr(e.target.value);
                  setResult(null);
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-200 focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-gray-600">
                  <Clock className="h-3.5 w-3.5" /> Start time
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => {
                    setStartTime(e.target.value);
                    setResult(null);
                  }}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-200 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-gray-600">
                  <Timer className="h-3.5 w-3.5" /> Duration (minutes)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={MAX_BOOKING_MINUTES}
                  step={5}
                  value={durationStr}
                  onChange={(e) => {
                    setDurationStr(e.target.value);
                    setResult(null);
                  }}
                  placeholder="1–120"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-200 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-1 text-xs text-gray-400">
              <span>Allowed duration: 1–{MAX_BOOKING_MINUTES} min</span>
              <span>Touching endpoints are allowed</span>
            </div>

            {formError && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {formError}
              </p>
            )}

            <button
              onClick={handleCheck}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 focus:ring-2 focus:ring-sky-300 focus:outline-none"
            >
              <Search className="h-4 w-4" /> Check Availability
            </button>
          </div>
        </section>

        {/* Result */}
        <ResultBanner result={result} />
      </main>

      <footer className="mx-auto max-w-3xl px-4 pb-8 text-center text-xs text-gray-400">
        Fictional sample data — no real bookings are created or modified.
      </footer>
    </div>
  );
}

/** Parse a numeric duration string into minutes (null if blank/invalid). */
function parseDuration(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === '') return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n)) return null;
  return Math.trunc(n);
}

export default App;
