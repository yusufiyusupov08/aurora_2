export interface Room {
  id: string;
  name: string;
  building: string;
  capacity: number;
  blocked: boolean;
  blockedReason?: string;
}

export interface Booking {
  id: string;
  roomId: string;
  start: number;
  end: number;
  bookedBy: string;
}

export interface Interval {
  start: number;
  end: number;
}

/**
 * Structured availability decision (AC5).
 * `reasonCode` and `message` describe the single decisive outcome;
 * `reasons` collects every validation/availability issue found.
 */
export type ReasonCode =
  | 'OK'
  | 'EMPTY_FIELDS'
  | 'PAST_START'
  | 'INVALID_DURATION'
  | 'BLOCKED_ROOM'
  | 'OVERLAP';

export interface CheckResult {
  available: boolean;
  reasonCode: ReasonCode;
  message: string;
  reasons: string[];
}

/**
 * Practice #12 input contract: a start time (minutes since midnight) plus a
 * booking duration in minutes. There is no end-time picker — the end is
 * derived as `start + duration`.
 */
export interface AvailabilityRequest {
  start: number | null;
  duration: number | null;
}

export const MINUTES_PER_DAY = 1440;
export const MAX_BOOKING_MINUTES = 120;

export const rooms: Room[] = [
  { id: 'r1', name: 'Aurora 101', building: 'North Wing', capacity: 40, blocked: false },
  { id: 'r2', name: 'Aurora 102', building: 'North Wing', capacity: 25, blocked: true, blockedReason: 'Maintenance until 5:00 PM' },
  { id: 'r3', name: 'Beacon 201', building: 'South Wing', capacity: 60, blocked: false },
  { id: 'r4', name: 'Beacon 202', building: 'South Wing', capacity: 30, blocked: false },
  { id: 'r5', name: 'Cascade Lab', building: 'Tech Block', capacity: 20, blocked: true, blockedReason: 'Exam setup' },
];

export const bookings: Booking[] = [
  { id: 'b1', roomId: 'r1', start: 540, end: 600, bookedBy: 'Intro to CS' },
  { id: 'b2', roomId: 'r1', start: 720, end: 780, bookedBy: 'Faculty Meeting' },
  { id: 'b3', roomId: 'r3', start: 600, end: 660, bookedBy: 'Algorithms Lecture' },
  { id: 'b4', roomId: 'r3', start: 900, end: 960, bookedBy: 'Research Seminar' },
  { id: 'b5', roomId: 'r4', start: 480, end: 540, bookedBy: 'Office Hours' },
];

/** Touching endpoints are NOT overlaps (AC3): [9:00–10:00] and [10:00–11:00] are adjacent. */
export function overlaps(a: Interval, b: Interval): boolean {
  return a.start < b.end && b.start < a.end;
}

/**
 * Pure availability check. Does not mutate `existingBookings` or `room` (AC5).
 *
 * AC1: start must be strictly after campusTime.
 * AC2: duration must satisfy 0 < duration <= 120.
 * AC3: overlapping existing bookings => Unavailable; touching endpoints allowed.
 * AC4: blocked rooms => always Unavailable.
 * AC6: invalid inputs surface as structured Unavailable decisions.
 */
export function checkAvailability(
  room: Room,
  request: AvailabilityRequest,
  existingBookings: Booking[],
  campusTime: number,
): CheckResult {
  const { start, duration } = request;
  const reasons: string[] = [];

  // AC6 — empty / missing fields.
  if (start === null || duration === null) {
    reasons.push('Please fill in both the start time and the duration.');
  }

  if (start !== null) {
    if (start < 0 || start >= MINUTES_PER_DAY) {
      reasons.push('Start time must be within 00:00–23:59.');
    }
    // AC1 — strictly after current campus time.
    if (start <= campusTime) {
      reasons.push(
        `Start time must be strictly after the current campus time (${fmt(campusTime)}).`,
      );
    }
  }

  let end: number | null = null;
  if (duration !== null) {
    // AC2 — duration bounds.
    if (duration <= 0) {
      reasons.push('Duration must be greater than 0 minutes.');
    }
    if (duration > MAX_BOOKING_MINUTES) {
      reasons.push(
        `Duration must be at most ${MAX_BOOKING_MINUTES} minutes (requested ${duration} min).`,
      );
    }
    if (start !== null && duration > 0 && duration <= MAX_BOOKING_MINUTES) {
      end = start + duration;
      if (end > MINUTES_PER_DAY) {
        reasons.push('The booking would extend past 24:00.');
      }
    }
  }

  // AC4 — blocked room always unavailable, regardless of other checks.
  if (room.blocked) {
    reasons.push(`Room is blocked: ${room.blockedReason ?? 'unavailable'}.`);
  }

  // AC3 — overlap check only when we have a well-formed interval.
  if (start !== null && end !== null && end <= MINUTES_PER_DAY) {
    const interval: Interval = { start, end };
    const conflicting = existingBookings.filter(
      (b) => b.roomId === room.id && overlaps(interval, b),
    );
    if (conflicting.length > 0) {
      const times = conflicting
        .map((b) => `${fmt(b.start)}–${fmt(b.end)}`)
        .join(', ');
      reasons.push(`Overlaps existing booking(s): ${times}.`);
    }
  }

  if (reasons.length > 0) {
    // Pick the most relevant reason code for the primary message.
    const code = primaryCode(reasons);
    return {
      available: false,
      reasonCode: code,
      message: reasons[0],
      reasons,
    };
  }

  return {
    available: true,
    reasonCode: 'OK',
    message: `Available from ${fmt(start!)} for ${duration} min (${fmt(start!)}–${fmt(end!)}).`,
    reasons: [],
  };
}

function primaryCode(reasons: string[]): ReasonCode {
  const first = reasons[0];
  if (first.includes('fill in')) return 'EMPTY_FIELDS';
  if (first.includes('strictly after')) return 'PAST_START';
  if (first.includes('Duration')) return 'INVALID_DURATION';
  if (first.includes('blocked')) return 'BLOCKED_ROOM';
  if (first.includes('Overlaps')) return 'OVERLAP';
  return 'INVALID_DURATION';
}

export function fmt(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function parseTime(value: string): number | null {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(value.trim());
  if (!match) return null;
  return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
}

export function timeToInput(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function nowMinutes(): number {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}
