import { Room } from '@/lib/availability';
import { Lock, Users, MapPin } from 'lucide-react';

interface Props {
  rooms: Room[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export default function RoomSelector({ rooms, selectedId, onSelect }: Props) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {rooms.map((room) => {
        const isSelected = room.id === selectedId;
        return (
          <button
            key={room.id}
            type="button"
            onClick={() => onSelect(room.id)}
            className={`rounded-xl border p-3 text-left transition-all ${
              isSelected
                ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-200'
                : 'border-gray-200 bg-white hover:border-sky-300 hover:shadow-sm'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-900">{room.name}</span>
              {room.blocked && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                  <Lock className="h-3 w-3" /> Blocked
                </span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" /> {room.building}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3 w-3" /> {room.capacity}
              </span>
            </div>
            {room.blocked && room.blockedReason && (
              <p className="mt-1 text-xs text-red-500">{room.blockedReason}</p>
            )}
          </button>
        );
      })}
    </div>
  );
}
