import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import {
  addExtra,
  dayLabel,
  headline,
  hoursThatFit,
  judge,
  lastDay,
  rebuild,
  shortDate,
  sum,
  weeksNeeded,
  type Plan,
  type State,
} from './data';
import { rowSx } from './learningTheme';

// A change waiting for Daniel's yes or no.
export type Proposal = { title: string; next: Plan };
export type Propose = (proposal: Proposal) => void;

// The ways to put things right, each of which opens a preview first.
function fixes(state: State): { label: string; detail: string; proposal: Proposal }[] {
  const { plan } = state;
  const verdict = judge(state);
  const list: { label: string; detail: string; proposal: Proposal }[] = [];
  const extra = addExtra(state);

  if (verdict.kind === 'book') {
    list.push({
      label: 'Use my spare time',
      detail: `Stays within ${plan.hours} h a week.`,
      proposal: { title: `Book the missing ${verdict.unbooked} h`, next: { ...plan, planned: rebuild(state, plan.hours) } },
    });
  }
  if (extra && extra.extra.length) {
    const added = extra.extra;
    const when = added.map((s) => `${dayLabel(s.day)} (${s.hours} h)`).join(', ');
    list.push({
      label: added.length === 1 ? 'Add an extra session' : 'Add extra sessions',
      detail: `One-off extra time: ${when}.${verdict.kind === 'short' ? ' The rest goes into your spare time.' : ''}`,
      proposal: { title: `Add ${sum(added)} h of extra time`, next: { ...plan, planned: extra.planned } },
    });
  }
  if (verdict.kind === 'short') {
    const hours = hoursThatFit(state);
    if (hours) {
      list.push({
        label: `Study ${hours} h a week`,
        detail: `Up from ${plan.hours} h. Keeps ${shortDate(lastDay(plan.weeks))}.`,
        proposal: { title: `Raise to ${hours} h a week`, next: { ...plan, hours, planned: rebuild(state, hours) } },
      });
    }
    const planned = rebuild(state, plan.hours);
    const weeks = Math.max(plan.weeks + 1, weeksNeeded(planned));
    list.push({
      label: 'Move the finish date',
      detail: `Stay at ${plan.hours} h a week and finish by ${shortDate(lastDay(weeks))}.`,
      proposal: { title: `Move the finish date to ${dayLabel(lastDay(weeks))}`, next: { ...plan, weeks, planned } },
    });
  }
  return list;
}

// The answer to "will I make it?", with the choices when the answer is "not as it stands".
export function GoalStatus({ state, propose }: { state: State; propose: Propose }) {
  const { severity, title, text } = headline(state);
  const verdict = judge(state);
  const options = verdict.kind === 'book' || verdict.kind === 'short' ? fixes(state) : [];

  return (
    <Alert severity={severity} sx={{ borderRadius: 4, '& .MuiAlert-message': { flex: 1, minWidth: 0 } }}>
      <AlertTitle sx={{ fontWeight: 700 }}>{title}</AlertTitle>
      {text}
      {options.length > 0 && (
        <Box sx={{ display: 'grid', gap: 1, mt: 1.5, gridTemplateColumns: { xs: '1fr', md: `repeat(${options.length}, 1fr)` } }}>
          {options.map((option) => (
            <Box key={option.label} sx={{ bgcolor: 'background.paper', color: 'text.primary', borderRadius: 3, p: 1.5, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1 }}>
              <Typography variant="body2" sx={{ flex: 1 }}>{option.detail}</Typography>
              <Button variant="outlined" size="small" onClick={() => propose(option.proposal)}>
                {option.label}
              </Button>
            </Box>
          ))}
        </Box>
      )}
      {options.length > 0 && (
        <Typography variant="caption" component="p" sx={{ mt: 1 }}>
          Nothing changes until you have seen the preview and confirmed it.
        </Typography>
      )}
    </Alert>
  );
}

const fills = {
  done: { bgcolor: '#3f9c57' },
  booked: { bgcolor: '#111111' },
  missed: { bgcolor: '#ffd3d3', border: '1px solid #a91d2c' },
  free: { bgcolor: 'transparent', border: '1px dashed #9a9a96' },
};

export type Segment = { kind: keyof typeof fills; hours: number };

// A bar made of one block per kind of hour; the width of a block is its hours.
export function HoursBar({ segments, scale, label }: { segments: Segment[]; scale: number; label: string }) {
  return (
    <Box role="img" aria-label={label} sx={{ display: 'flex', gap: '2px', height: 14 }}>
      {segments
        .filter((s) => s.hours > 0)
        .map((s) => (
          <Box key={s.kind} sx={{ width: `${(s.hours / scale) * 100}%`, borderRadius: 1, ...fills[s.kind] }} />
        ))}
    </Box>
  );
}

export function Legend({ items }: { items: [keyof typeof fills, string][] }) {
  return (
    <Box sx={{ ...rowSx, columnGap: 2, rowGap: 0.5 }}>
      {items.map(([kind, text]) => (
        <Box key={kind} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Box sx={{ width: 14, height: 10, borderRadius: 0.5, ...fills[kind] }} />
          <Typography variant="caption">{text}</Typography>
        </Box>
      ))}
    </Box>
  );
}
