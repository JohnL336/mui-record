// Facts from the task, invented details, and all the planning arithmetic.

export type CourseId = 'excel' | 'sql' | 'viz';

export const COURSES: Record<CourseId, { name: string; short: string; hours: number; needs: CourseId[] }> = {
  excel: { name: 'Excel Fundamentals', short: 'Excel', hours: 4, needs: [] },
  sql: { name: 'SQL for Beginners', short: 'SQL', hours: 8, needs: [] },
  viz: { name: 'Data Visualization', short: 'Data Viz', hours: 6, needs: ['excel', 'sql'] },
};

export const TOTAL_HOURS = 18;
export const START_HOURS = 5; // hours Daniel can study each week
export const START_WEEKS = 4; // his goal
export const HOUR_CHOICES = [2, 3, 4, 5, 6, 7, 8];
export const REMINDER_TIMES = ['1 hour before', 'The morning of the session', 'The evening before'];

export type Part = { course: CourseId; hours: number };
export type Session = { day: number; hours: number };
// A session that is already behind us.
export type Past = Session & { status: 'done' | 'missed'; parts: Part[] };
// What Daniel has agreed to. It only changes when he confirms.
export type Plan = { hours: number; weeks: number; order: CourseId[]; planned: Session[] };
export type State = { today: number; past: Past[]; plan: Plan };

// Days are counted from Monday 30 November 2026, the first day of the plan.
const date = (day: number) => new Date(2026, 10, 30 + day);
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const shortDate = (day: number) => `${date(day).getDate()} ${MONTHS[date(day).getMonth()]}`;
export const dayLabel = (day: number) => `${WEEKDAYS[date(day).getDay()]} ${shortDate(day)}`;
export const weekOf = (day: number) => Math.floor(day / 7);
export const weekRange = (week: number) => `${shortDate(week * 7)} – ${shortDate(week * 7 + 6)}`;
export const lastDay = (weeks: number) => weeks * 7 - 1;
export const timeOf = (day: number) => (day % 7 >= 5 ? '10:00' : '19:00');

// Days offered for study, in the order they are filled: Mon, Wed, Sat, Sun, Thu, Tue, Fri.
const SLOT_ORDER = [0, 2, 5, 6, 3, 1, 4];
const MAX_SESSION = 2;

export const sum = (list: { hours: number }[]) => list.reduce((total, item) => total + item.hours, 0);

export const initialState = (): State => ({
  today: 8, // Tuesday 8 December 2026
  past: [
    { day: 0, hours: 2, status: 'done', parts: [{ course: 'excel', hours: 2 }] },
    { day: 2, hours: 2, status: 'done', parts: [{ course: 'sql', hours: 2 }] },
    { day: 5, hours: 1, status: 'done', parts: [{ course: 'excel', hours: 1 }] },
    { day: 7, hours: 2, status: 'missed', parts: [{ course: 'sql', hours: 2 }] },
  ],
  plan: {
    hours: START_HOURS,
    weeks: START_WEEKS,
    order: ['excel', 'sql', 'viz'],
    planned: [
      { day: 9, hours: 2 },
      { day: 12, hours: 1 },
      { day: 14, hours: 2 },
      { day: 16, hours: 2 },
      { day: 19, hours: 1 },
      { day: 21, hours: 2 },
      { day: 23, hours: 1 },
    ],
  },
});

export function studied(past: Past[]): Record<CourseId, number> {
  const total = { excel: 0, sql: 0, viz: 0 };
  for (const session of past) {
    if (session.status !== 'done') continue;
    for (const part of session.parts) total[part.course] += part.hours;
  }
  return total;
}

export const neededHours = (past: Past[]) => {
  const done = studied(past);
  return TOTAL_HOURS - done.excel - done.sql - done.viz;
};

// Fills the booked sessions with course content, in path order. This is why
// Data Visualization can never come before the two courses it depends on.
export function allocate(past: Past[], plan: Plan): Map<number, Part[]> {
  const done = studied(past);
  const queue = plan.order.map((course) => ({ course, hours: COURSES[course].hours - done[course] }));
  const result = new Map<number, Part[]>();
  for (const session of plan.planned) {
    let room = session.hours;
    const parts: Part[] = [];
    for (const item of queue) {
      const hours = Math.min(room, item.hours);
      if (hours > 0) {
        parts.push({ course: item.course, hours });
        item.hours -= hours;
        room -= hours;
      }
    }
    result.set(session.day, parts);
  }
  return result;
}

export const partsText = (parts: Part[]) =>
  parts.length === 0
    ? 'Practice (all course hours are already covered)'
    : parts.length === 1
      ? COURSES[parts[0].course].name
      : parts.map((p) => `${COURSES[p.course].short} ${p.hours} h`).join(' + ');

// Everything about one week, in hours.
export function weekLoad(state: State, plan: Plan, week: number) {
  const inWeek = (s: Session) => weekOf(s.day) === week;
  const done = sum(state.past.filter((s) => inWeek(s) && s.status === 'done'));
  const missed = sum(state.past.filter((s) => inWeek(s) && s.status === 'missed'));
  const booked = sum(plan.planned.filter(inWeek));
  const goal = week < weekOf(state.today) ? START_HOURS : plan.hours;
  return { done, missed, booked, goal };
}

// Days in a week that are still ahead and have nothing on them.
export function openDays(state: State, planned: Session[], week: number): number[] {
  return SLOT_ORDER.map((offset) => week * 7 + offset).filter(
    (day) => day >= state.today && !planned.some((s) => s.day === day) && !state.past.some((s) => s.day === day),
  );
}

// Hours that could still be booked before the finish date without going over the weekly limit.
// A missed session's time counts as used up: that evening is gone.
function freeHours(state: State, plan: Plan) {
  let free = 0;
  for (let week = weekOf(state.today); week < plan.weeks; week++) {
    const { done, missed, booked, goal } = weekLoad(state, plan, week);
    const room = Math.max(0, goal - done - missed - booked);
    free += Math.min(room, openDays(state, plan.planned, week).length * MAX_SESSION);
  }
  return free;
}

export type Verdict = {
  kind: 'finished' | 'ready' | 'book' | 'short';
  needed: number; // course hours still to study
  booked: number; // of those, hours with a session before the finish date
  unbooked: number;
  free: number; // room left under the weekly limit
  spare: number; // room left over after booking everything (negative = hours that do not fit)
  finish: number | null; // day of the last session, if every hour has one
};

export function judge(state: State, plan: Plan = state.plan): Verdict {
  const needed = neededHours(state.past);
  const before = sum(plan.planned.filter((s) => s.day <= lastDay(plan.weeks)));
  const booked = Math.min(needed, before);
  const unbooked = needed - booked;
  const free = freeHours(state, plan);

  let running = 0;
  const finishing = plan.planned.find((s) => (running += s.hours) >= needed);
  const kind = needed <= 0 ? 'finished' : unbooked === 0 ? 'ready' : unbooked <= free ? 'book' : 'short';

  return { kind, needed, booked, unbooked, free, spare: free - unbooked, finish: finishing?.day ?? null };
}

// The plain-language answer to "will I make it?".
export function headline(state: State, plan: Plan = state.plan) {
  const v = judge(state, plan);
  const goal = dayLabel(lastDay(plan.weeks));
  if (v.kind === 'finished') {
    return { severity: 'success' as const, title: 'Learning path complete', text: 'All 18 course hours are studied.' };
  }
  if (v.kind === 'ready') {
    return {
      severity: 'success' as const,
      title: `Achievable: finish ${dayLabel(v.finish!)}`,
      text: `All ${v.needed} h left have a session before ${goal}. ${
        v.free === 0 ? 'No spare time: one missed session puts the date at risk.' : `Spare time: ${v.free} h.`
      }`,
    };
  }
  if (v.kind === 'book') {
    return {
      severity: 'warning' as const,
      title: `Still possible, but ${v.unbooked} h have no session`,
      text: `${v.booked} of ${v.needed} h left are booked. ${goal} works only if you book the rest. Spare time after that: ${v.spare} h.`,
    };
  }
  return {
    severity: 'error' as const,
    title: `${plan.weeks} weeks is not possible at ${plan.hours} h a week`,
    text: `${v.needed} h left, but only ${v.booked + v.free} h fit before ${goal}: ${-v.spare} h too few.`,
  };
}

// A fresh timetable from today at the given weekly hours. Past sessions are never touched.
export function rebuild(state: State, hours: number): Session[] {
  const planned: Session[] = [];
  let left = neededHours(state.past);
  const first = weekOf(state.today);
  for (let week = first; left > 0 && week < first + 60; week++) {
    const used = sum(state.past.filter((s) => weekOf(s.day) === week));
    let room = hours - used;
    for (const day of openDays(state, [], week)) {
      const length = Math.min(MAX_SESSION, room, left);
      if (length <= 0) break;
      planned.push({ day, hours: length });
      room -= length;
      left -= length;
    }
  }
  return planned.sort((a, b) => a.day - b.day);
}

// Adds one-off sessions, as early as possible, even if that week takes more than the weekly limit.
// When the hours do not all fit, the spare time is booked first so that only the rest is extra.
export function addExtra(state: State): { planned: Session[]; extra: Session[] } | null {
  const { plan } = state;
  const verdict = judge(state);
  const base = verdict.kind === 'short' ? rebuild(state, plan.hours) : plan.planned;
  const planned = base.filter((s) => s.day <= lastDay(plan.weeks));
  const extra: Session[] = [];
  let left = verdict.needed - sum(planned);
  for (let week = weekOf(state.today); left > 0 && week < plan.weeks; week++) {
    // Weekend days first: there is more time then.
    const days = openDays(state, planned, week).sort((a, b) => Number(b % 7 >= 5) - Number(a % 7 >= 5) || a - b);
    for (const day of days) {
      if (left <= 0) break;
      const length = Math.min(MAX_SESSION, left);
      planned.push({ day, hours: length });
      extra.push({ day, hours: length });
      left -= length;
    }
  }
  return left > 0 ? null : { planned: planned.sort((a, b) => a.day - b.day), extra };
}

export const weeksNeeded = (planned: Session[]) =>
  planned.length ? weekOf(planned[planned.length - 1].day) + 1 : START_WEEKS;

// The smallest weekly limit above the current one that still meets the finish date.
export function hoursThatFit(state: State): number | undefined {
  return HOUR_CHOICES.find(
    (hours) => hours > state.plan.hours && weeksNeeded(rebuild(state, hours)) <= state.plan.weeks,
  );
}

export type Change = { day: number; type: 'added' | 'removed' | 'changed'; text: string };

export function changes(state: State, next: Plan): Change[] {
  const before = allocate(state.past, state.plan);
  const after = allocate(state.past, next);
  const days = [...new Set([...state.plan.planned, ...next.planned].map((s) => s.day))].sort((a, b) => a - b);
  const list: Change[] = [];
  for (const day of days) {
    const old = state.plan.planned.find((s) => s.day === day);
    const now = next.planned.find((s) => s.day === day);
    const describe = (hours: number, parts: Part[]) => `${hours} h, ${partsText(parts)}`;
    if (!old && now) list.push({ day, type: 'added', text: describe(now.hours, after.get(day)!) });
    else if (old && !now) list.push({ day, type: 'removed', text: describe(old.hours, before.get(day)!) });
    else if (old && now) {
      const a = describe(old.hours, before.get(day)!);
      const b = describe(now.hours, after.get(day)!);
      if (a !== b) list.push({ day, type: 'changed', text: `${a} → ${b}` });
    }
  }
  return list;
}

// Prototype only: pretend the next booked session has passed.
export function passNext(state: State, status: 'done' | 'missed'): State {
  const [next, ...rest] = state.plan.planned;
  if (!next) return state;
  const parts = allocate(state.past, state.plan).get(next.day)!;
  return {
    today: next.day + 1,
    past: [...state.past, { ...next, status, parts }],
    plan: { ...state.plan, planned: rest },
  };
}
