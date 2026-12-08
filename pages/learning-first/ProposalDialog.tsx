import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import Typography from '@mui/material/Typography';
import {
  changes,
  dayLabel,
  headline,
  judge,
  lastDay,
  timeOf,
  weekLoad,
  weekOf,
  weeksNeeded,
  type Plan,
  type State,
} from './data';
import { rowSx } from './learningTheme';
import { type Proposal } from './parts';

const TYPE = {
  added: { label: 'Added', color: 'success' as const },
  removed: { label: 'Removed', color: 'error' as const },
  changed: { label: 'Changed', color: 'warning' as const },
};

// Shows exactly what would change. Nothing happens until Confirm.
export default function ProposalDialog({ state, proposal, onCancel, onConfirm }: {
  state: State;
  proposal: Proposal;
  onCancel: () => void;
  onConfirm: (plan: Plan) => void;
}) {
  const [move, setMove] = useState(false);
  const needed = weeksNeeded(proposal.next.planned);
  const late = needed > proposal.next.weeks;
  const next = late && move ? { ...proposal.next, weeks: needed } : proposal.next;

  const list = changes(state, next);
  const status = headline(state, next);
  const finishBefore = judge(state).finish;
  const finishAfter = judge(state, next).finish;
  const finishText = (day: number | null) => (day === null ? 'not all hours booked' : dayLabel(day));

  const first = weekOf(state.today);
  const end = Math.max(state.plan.weeks, next.weeks, weeksNeeded(state.plan.planned), weeksNeeded(next.planned));
  const weeks = Array.from({ length: Math.max(0, end - first) }, (_, i) => first + i);
  const total = (plan: Plan, week: number) => {
    const l = weekLoad(state, plan, week);
    return l.done + l.booked;
  };

  const rows: [string, string, string][] = [
    ['Weekly limit', `${state.plan.hours} h`, `${next.hours} h`],
    ['Goal date', dayLabel(lastDay(state.plan.weeks)), dayLabel(lastDay(next.weeks))],
    ['Last session', finishText(finishBefore), finishText(finishAfter)],
    ...weeks.map((w): [string, string, string] => [`Week ${w + 1} study`, `${total(state.plan, w)} h`, `${total(next, w)} h`]),
  ];

  return (
    <Dialog open onClose={onCancel} fullWidth maxWidth="sm" aria-labelledby="preview-title">
      <DialogTitle id="preview-title">
        <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>Preview · not saved yet</Typography>
        {proposal.title}
      </DialogTitle>
      <DialogContent>
        <Box role="table" aria-label="Before and after" sx={{ mb: 2 }}>
          {[['', 'Now', 'After'], ...rows].map(([name, before, after], i) => (
            <Box role="row" key={name || 'head'} sx={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr 1fr', gap: 1, py: 0.5, borderBottom: 1, borderColor: 'divider' }}>
              <Typography role="cell" variant="body2" sx={{ color: 'text.secondary' }}>{name}</Typography>
              <Typography role="cell" variant="body2" sx={{ fontWeight: i === 0 ? 700 : 400 }}>{before}</Typography>
              <Typography role="cell" variant="body2" sx={{ fontWeight: i === 0 || before !== after ? 700 : 400 }}>{after}</Typography>
            </Box>
          ))}
        </Box>

        <Typography variant="h3" component="h3" sx={{ mb: 1 }}>
          {list.length ? `Session changes (${list.length})` : 'No session changes'}
        </Typography>
        <Box sx={{ display: 'grid', gap: 0.75, mb: 2 }}>
          {list.map((change) => (
            <Box key={change.day} sx={{ ...rowSx, flexWrap: 'nowrap', alignItems: 'flex-start' }}>
              <Chip size="small" variant="outlined" label={TYPE[change.type].label} color={TYPE[change.type].color} sx={{ width: 84, flexShrink: 0 }} />
              <Typography variant="body2">
                <b>{dayLabel(change.day)} {timeOf(change.day)}</b>: {change.text}
              </Typography>
            </Box>
          ))}
        </Box>

        <Alert severity={status.severity}>
          <b>{status.title}.</b> {status.text}
        </Alert>
        {late && (
          <FormControlLabel
            sx={{ mt: 1 }}
            control={<Checkbox checked={move} onChange={(e) => setMove(e.target.checked)} />}
            label={`Also move my goal date to ${dayLabel(lastDay(needed))}`}
          />
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, flexWrap: 'wrap', gap: 1 }}>
        <Button onClick={onCancel}>Keep current plan</Button>
        <Button variant="contained" onClick={() => onConfirm(next)}>Confirm change</Button>
      </DialogActions>
    </Dialog>
  );
}
