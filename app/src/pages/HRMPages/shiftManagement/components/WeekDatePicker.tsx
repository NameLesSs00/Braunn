import { CalendarDays } from 'lucide-react';
import { AppDatePicker } from '../../../../shared/ui/AppDatePicker';

type Props = {
  currentWeekStart: Date;
  onDateChange: (newWeekStart: Date) => void;
};

/** Formats a Date to YYYY-MM-DD for the date picker value. */
function toInputDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Parses a YYYY-MM-DD string to a local Date. */
function fromInputDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Returns the Monday of the week containing `d` */
function getMondayOf(d: Date): Date {
  const copy = new Date(d);
  const day = copy.getDay(); // 0 = Sun, 1 = Mon …
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export function WeekDatePicker({ currentWeekStart, onDateChange }: Props) {
  const weekEnd = new Date(currentWeekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);

  const rangeLabel = `${currentWeekStart.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })} – ${weekEnd.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })}`;

  function handleDateChange(value: string) {
    if (!value) return;
    onDateChange(getMondayOf(fromInputDate(value)));
  }

  return (
    <div className="flex items-center gap-3">
      {/* Current week range badge */}
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 shadow-sm">
        <CalendarDays className="h-4 w-4 text-slate-400 shrink-0" />
        <span className="text-[13px] font-semibold text-slate-700 whitespace-nowrap">
          {rangeLabel}
        </span>
      </div>

      {/* Jump-to-date trigger */}
      <AppDatePicker
        value={toInputDate(currentWeekStart)}
        onChange={handleDateChange}
        placeholder="Jump to date"
        size="sm"
        align="left"
        className="whitespace-nowrap"
      />
    </div>
  );
}
