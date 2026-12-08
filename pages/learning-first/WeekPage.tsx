import { useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {
  allocate,
  COURSES,
  dayLabel,
  judge,
  lastDay,
  openDays,
  partsText,
  REMINDER_TIMES,
  sum,
  timeOf,
  weekLoad,
  weekOf,
  weekRange,
  weeksNeeded,
  type State,
} from './data';
import { courseTint, rowSx, tint } from './learningTheme';
import { HoursBar, Legend, type Propose } from './parts';

export type Reminders = { on: boolean; when: string };

export default function WeekPage({ state, propose, week, setWeek, reminders, setReminders, onAdjust }: {
  state: State;
  propose: Propose;
  week: number;
  setWeek: (week: number) => void;
  reminders: Reminders;
  setReminders: (value: Reminders) => void;
  onAdjust: () => void;
}) {
  const [adding, setAdding] = useState(false);
  const [day, setDay] = useState(0);
  const [length, setLength] = useState(1);

  const { plan } = state;
  const verdict = judge(state);
  const parts = allocate(state.past, plan);
  const current = weekOf(state.today);
  const count = Math.max(plan.weeks, weeksNeeded(plan.planned));
  const weeks = Array.from({ length: count }, (_, i) => i);
  const loads = weeks.map((w) => weekLoad(state, plan, w));
  const scale = Math.max(...loads.map((l) => Math.max(l.goal, l.done + l.missed + l.booked)));
  const load = loads[week] ?? weekLoad(state, plan, week);
  const used = load.done + load.booked;
  const over = used + load.missed - load.goal;

  const sessions = [
    ...state.past.map((s) => ({ ...s, parts: s.parts })),
    ...plan.planned.map((s) => ({ ...s, status: 'booked' as const, parts: parts.get(s.day)! })),
  ].filter((s) => weekOf(s.day) === week);
  const days = Array.from({ length: 7 }, (_, i) => week * 7 + i);
  const free = openDays(state, plan.planned, week).sort((a, b) => a - b);

  function openAdd() {
    setDay(free[0]);
    setLength(1);
    setAdding(true);
  }

  function add() {
    setAdding(false);
    const planned = [...plan.planned, { day, hours: length }].sort((a, b) => a.day - b.day);
    propose({ title: `Add a session on ${dayLabel(day)}`, next: { ...plan, planned } });
  }

  return (
    <Box sx={{ display: 'grid', gap: 2.5 }}>
      <Box>
        <Typography variant="h1">Weekly planner</Typography>
        <Typography sx={{ color: 'text.secondary' }}>Today is {dayLabel(state.today)}. Your limit is {plan.hours} h a week.</Typography>
      </Box>

      {/* All weeks side by side, so the workload can be compared. */}
      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' } }}>
        {weeks.map((w) => {
          const l = loads[w];
          const late = w >= plan.weeks;
          return (
            <Card key={w} sx={{ border: '2px solid', borderColor: w === week ? 'primary.main' : 'transparent' }}>
              <CardActionArea onClick={() => setWeek(w)} aria-pressed={w === week} sx={{ p: 1.5, height: '100%' }}>
                <Typography variant="h3" component="p">Week {w + 1}{w === current ? ' · now' : ''}</Typography>
                <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mb: 1 }}>{weekRange(w)}</Typography>
                <HoursBar
                  scale={scale}
                  label={`Week ${w + 1}: ${l.done} hours studied, ${l.booked} booked, ${l.missed} missed, limit ${l.goal}`}
                  segments={[
                    { kind: 'done', hours: l.done },
                    { kind: 'missed', hours: l.missed },
                    { kind: 'booked', hours: l.booked },
                    { kind: 'free', hours: l.goal - l.done - l.missed - l.booked },
                  ]}
                />
                <Typography variant="body2" sx={{ mt: 0.75 }}>
                  {w < current ? `${l.done} of ${l.goal} h studied` : `${l.done + l.booked} of ${l.goal} h`}
                </Typography>
                {late && <Typography variant="caption" component="p" sx={{ color: 'error.main', fontWeight: 600 }}>After your goal date</Typography>}
              </CardActionArea>
            </Card>
          );
        })}
      </Box>
      <Box sx={{ mt: -1 }}>
        <Legend items={[['done', 'Studied'], ['booked', 'Booked session'], ['missed', 'Missed'], ['free', 'Free time within limit']]} />
      </Box>

      <Box sx={{ display: 'grid', gap: 2.5, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 290px' } }}>
        <Card component="section" sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Box sx={{ ...rowSx, justifyContent: 'space-between', mb: 1.5 }}>
            <Box>
              <Typography variant="h2">Week {week + 1}: {weekRange(week)}</Typography>
              <Typography variant="body2" sx={{ color: over > 0 ? 'warning.main' : 'text.secondary' }}>
                {load.done} h studied · {load.booked} h booked{load.missed ? ` · ${load.missed} h missed` : ''}
                {over > 0 ? ` · ${over} h more than the ${load.goal} h you set aside${load.missed ? ' (missed time counts)' : ''}` : ''}
              </Typography>
            </Box>
            {free.length > 0 && (
              <Button variant="outlined" startIcon={<AddIcon />} onClick={openAdd}>Add session</Button>
            )}
          </Box>

          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1 }}>
            {days.map((d) => {
              const s = sessions.find((item) => item.day === d);
              const color = !s ? undefined : s.status === 'done' ? tint.green : s.status === 'missed' ? tint.red : courseTint[s.parts[0]?.course ?? 'viz'];
              return (
                <Box component="li" key={d} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '96px minmax(0, 1fr)' }, gap: { xs: 0.25, sm: 1.5 }, alignItems: 'center' }}>
                  <Typography variant="body2" sx={{ fontWeight: d === state.today ? 700 : 400 }}>
                    {dayLabel(d)}{d === state.today ? ' · today' : ''}
                  </Typography>
                  {s ? (
                    <Box sx={{ ...rowSx, justifyContent: 'space-between', p: 1.5, borderRadius: 3, bgcolor: color }}>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="h3" component="p">{timeOf(d)} · {s.hours} h</Typography>
                        <Typography variant="body2">{partsText(s.parts)}</Typography>
                        {s.status === 'booked' && reminders.on && (
                          <Typography variant="caption" component="p" sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <NotificationsNoneIcon sx={{ fontSize: 14 }} /> Reminder: {reminders.when.toLowerCase()}
                          </Typography>
                        )}
                      </Box>
                      {s.status === 'booked' ? (
                        <Button
                          size="small"
                          aria-label={`Remove session on ${dayLabel(d)}`}
                          onClick={() => propose({ title: `Remove the session on ${dayLabel(d)}`, next: { ...plan, planned: plan.planned.filter((p) => p.day !== d) } })}
                        >
                          Remove
                        </Button>
                      ) : (
                        <Chip size="small" label={s.status === 'done' ? 'Studied' : 'Missed'} color={s.status === 'done' ? 'success' : 'error'} />
                      )}
                    </Box>
                  ) : (
                    <Typography variant="caption" sx={{ color: 'text.secondary', px: 1.5, py: 0.5, borderRadius: 3, border: '1px dashed', borderColor: 'divider' }}>
                      {d === lastDay(plan.weeks) ? 'No session · your goal date' : 'No session'}
                    </Typography>
                  )}
                </Box>
              );
            })}
          </Box>
        </Card>

        <Box sx={{ display: 'grid', gap: 2 }}>
          <Card sx={{ p: 2, border: '2px dashed #bdbdb8', bgcolor: 'transparent' }}>
            <Typography variant="h2">Not scheduled yet</Typography>
            <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mb: 1 }}>
              Estimated study time with no day or time. It does not count until it has a session.
            </Typography>
            {verdict.unbooked === 0 ? (
              <Typography variant="body2">Every remaining course hour has a session.</Typography>
            ) : (
              <>
                <Typography variant="h1" component="p">{verdict.unbooked} h</Typography>
                {plan.order.map((course) => {
                  const done = sum(state.past.filter((s) => s.status === 'done').flatMap((s) => s.parts.filter((p) => p.course === course)));
                  const booked = sum([...parts].filter(([d]) => d <= lastDay(plan.weeks)).flatMap(([, list]) => list.filter((p) => p.course === course)));
                  const left = COURSES[course].hours - done - booked;
                  return left > 0 ? <Typography key={course} variant="body2">{COURSES[course].name}: {left} h</Typography> : null;
                })}
                <Button variant="contained" size="small" sx={{ mt: 1.5 }} onClick={onAdjust}>See ways to fit it</Button>
              </>
            )}
          </Card>

          <Card sx={{ p: 2 }}>
            <Typography variant="h2">Reminders</Typography>
            <FormControlLabel
              control={<Switch checked={reminders.on} onChange={(e) => setReminders({ ...reminders, on: e.target.checked })} />}
              label="Remind me about sessions"
              sx={{ mb: 1 }}
            />
            <TextField
              select
              fullWidth
              size="small"
              label="When"
              value={reminders.when}
              disabled={!reminders.on}
              onChange={(e) => setReminders({ ...reminders, when: e.target.value })}
            >
              {REMINDER_TIMES.map((time) => <MenuItem key={time} value={time}>{time}</MenuItem>)}
            </TextField>
            <Typography variant="caption" component="p" sx={{ mt: 1, color: 'text.secondary' }}>
              If a session is not logged by the next morning, we ask what happened. Nothing is moved for you.
            </Typography>
          </Card>
        </Box>
      </Box>

      <Dialog open={adding} onClose={() => setAdding(false)} fullWidth maxWidth="xs" aria-labelledby="add-title">
        <DialogTitle id="add-title">Add a study session</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'grid', gap: 2, pt: 1 }}>
            <TextField select label="Day" value={day} onChange={(e) => setDay(Number(e.target.value))}>
              {free.map((d) => <MenuItem key={d} value={d}>{dayLabel(d)} at {timeOf(d)}</MenuItem>)}
            </TextField>
            <TextField select label="Length" value={length} onChange={(e) => setLength(Number(e.target.value))}>
              <MenuItem value={1}>1 hour</MenuItem>
              <MenuItem value={2}>2 hours</MenuItem>
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setAdding(false)}>Cancel</Button>
          <Button variant="contained" onClick={add}>Preview</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
