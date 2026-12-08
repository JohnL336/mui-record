// What the timeline shows, and the shared column layout.
import { FIXED, INVITES, allOverlaps, clock, minutes, range } from './data';

export type Bar = { key: string; start: number; end: number; color: string; text: string; short?: string; look?: 'solid' | 'tentative' | 'waiting' };
export type GanttRow = {
  key: string;
  letter: string;
  color: string;
  title: string;
  sub: string;
  bars: Bar[];
  marks?: { start: number; end: number }[];
};

// "Your calendar" as the first row.
export const calendarRow: GanttRow = {
  key: 'mine',
  letter: 'D',
  color: '#f2b02c',
  title: 'Your calendar',
  sub: 'Already booked',
  bars: FIXED.map((e) => ({ key: e.id, start: e.start, end: e.end, color: e.color, text: e.title, short: e.id === 'review' ? 'Review' : e.id === 'client' ? 'Client' : 'Lunch' })),
};

// The day as it arrived. A red line marks the minutes that overlap.
export const arrivalRows: GanttRow[] = [
  calendarRow,
  ...INVITES.map((i) => {
    const overlaps = allOverlaps(i);
    const inCalendar = FIXED.reduce((sum, e) => sum + minutes(i, e), 0);
    return {
      key: i.id,
      letter: i.letter,
      color: i.color,
      title: i.title,
      sub: inCalendar ? `Clashes ${inCalendar} min` : 'Overlaps an invitation',
      bars: [{ key: i.id, start: i.start, end: i.end, color: i.color, text: range(i.start, i.end), short: clock(i.start) }],
      marks: overlaps,
    };
  }),
];

// Columns that sit side by side on a wide screen and stack on a phone.
export const columns = (count: number) => ({
  display: 'grid',
  gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: `repeat(${Math.min(count, 2)}, minmax(0, 1fr))`, md: `repeat(${count}, minmax(0, 1fr))` },
  gap: 1.5,
  alignItems: 'start',
});
