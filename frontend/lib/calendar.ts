export interface CalendarCell {
  day: number | null;
  iso: string | null;
  disabled: boolean;
}

export function buildMonthGrid(year: number, monthIndex: number, blocked: string[]): CalendarCell[][] {
  const first = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const leadingBlanks = (first.getDay() + 6) % 7; // Monday-first
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const cells: CalendarCell[] = [];
  for (let i = 0; i < leadingBlanks; i++) cells.push({ day: null, iso: null, disabled: true });
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, monthIndex, day);
    const iso = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const weekday = date.getDay();
    const isWeekend = weekday === 0 || weekday === 6;
    const isPast = date < today;
    const disabled = isWeekend || isPast || blocked.includes(iso);
    cells.push({ day, iso, disabled });
  }
  while (cells.length % 7 !== 0) cells.push({ day: null, iso: null, disabled: true });

  const weeks: CalendarCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export function formatDayHeading(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  return date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

export function isValidISODate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const d = new Date(`${iso}T00:00:00`);
  return !Number.isNaN(d.getTime());
}
