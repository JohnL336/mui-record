// How each task is shown in the portfolio: its topic and its picture.
import type { Task } from './taskList';

export const BASE = import.meta.env.BASE_URL;

export const TOPICS = ['Work', 'Money', 'Everyday & travel', 'Health & learning'];

const topicOf: Record<string, string> = {
  meeting: 'Work',
  coworking: 'Work',
  access: 'Work',
  calendar: 'Work',
  subscription: 'Money',
  expenses: 'Money',
  payment: 'Money',
  budget: 'Money',
  dinner: 'Money',
  delivery: 'Everyday & travel',
  flight: 'Everyday & travel',
  library: 'Everyday & travel',
  returns: 'Everyday & travel',
  learning: 'Health & learning',
  appointments: 'Health & learning',
  booking: 'Health & learning',
};

// A new task without a topic still appears under "All work".
export const topic = (task: Task) => topicOf[task.id] ?? 'Other';

export const label = (task: Task) =>
  task.number ? `No. ${String(task.number).padStart(2, '0')}` : 'Practice';

export const briefUrl = (task: Task) => `${BASE}?task=${task.id}`;
export const prototypeUrl = (page: string) => `${BASE}pages/${page}/`;
// Pictures are made with scripts/update-previews.ps1.
export const previewUrl = (task: Task) => `${BASE}previews/${task.solution.page}.jpg`;
