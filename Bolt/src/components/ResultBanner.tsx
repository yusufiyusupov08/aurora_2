import { CheckResult } from '@/lib/availability';
import { CheckCircle2, XCircle } from 'lucide-react';

interface Props {
  result: CheckResult | null;
}

export default function ResultBanner({ result }: Props) {
  if (!result) {
    return (
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-center text-sm text-gray-400">
        Select a room, start time, and duration, then click Check Availability.
      </div>
    );
  }

  if (result.available) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <span className="font-semibold text-emerald-800">Available</span>
          <span className="ml-auto rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
            {result.reasonCode}
          </span>
        </div>
        <p className="mt-1 text-sm text-emerald-700">{result.message}</p>
        <p className="mt-1 text-xs text-emerald-600/80">
          No booking was created — existing data is unchanged.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4">
      <div className="flex items-center gap-2">
        <XCircle className="h-5 w-5 text-red-600" />
        <span className="font-semibold text-red-800">Unavailable</span>
        <span className="ml-auto rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
          {result.reasonCode}
        </span>
      </div>
      <ul className="mt-2 space-y-1 text-sm text-red-700">
        {result.reasons.map((r, i) => (
          <li key={i} className="flex gap-1.5">
            <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-red-500" />
            {r}
          </li>
        ))}
      </ul>
    </div>
  );
}
