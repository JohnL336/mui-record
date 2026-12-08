import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {
  COURSES,
  dayLabel,
  HOUR_CHOICES,
  partsText,
  rebuild,
  shortDate,
  studied,
  sum,
  TOTAL_HOURS,
  weekOf,
  weeksNeeded,
  lastDay,
  type State,
} from './data';
import { rowSx } from './learningTheme';
import { GoalStatus, HoursBar, Legend, type Propose } from './parts';

export default function ProgressPage({ state, propose, onStudied }: {
  state: State;
  propose: Propose;
  onStudied: (day: number) => void;
}) {
  const { plan } = state;
  const [hours, setHours] = useState(plan.hours);
  const done = studied(state.past);
  const total = done.excel + done.sql + done.viz;
  const missed = state.past.filter((s) => s.status === 'missed');

  // What this weekly limit would mean, before anything is changed.
  const trial = rebuild(state, hours);
  const trialFits = weeksNeeded(trial) <= plan.weeks;
  const trialFinish = trial[trial.length - 1]?.day;

  return (
    <Box sx={{ display: 'grid', gap: 2.5 }}>
      <Box>
        <Typography variant="h1">Progress and adjustments</Typography>
        <Typography sx={{ color: 'text.secondary' }}>
          Week {weekOf(state.today) + 1} · today is {dayLabel(state.today)} · goal date {dayLabel(lastDay(plan.weeks))}
        </Typography>
      </Box>

      <GoalStatus state={state} propose={propose} />

      <Box sx={{ display: 'grid', gap: 2.5, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' } }}>
        <Box sx={{ display: 'grid', gap: 2.5 }}>
          <Card component="section" sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Typography variant="h2">Course progress</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>{total} of {TOTAL_HOURS} h studied ({Math.round((total / TOTAL_HOURS) * 100)}%)</Typography>
            <Box sx={{ display: 'grid', gap: 1.5 }}>
              {plan.order.map((course) => (
                <Box key={course}>
                  <Box sx={{ ...rowSx, justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="h3" component="p">{COURSES[course].name}</Typography>
                    <Typography variant="body2">{done[course]} of {COURSES[course].hours} h</Typography>
                  </Box>
                  <HoursBar
                    scale={COURSES[course].hours}
                    label={`${COURSES[course].name}: ${done[course]} of ${COURSES[course].hours} hours studied`}
                    segments={[{ kind: 'done', hours: done[course] }, { kind: 'free', hours: COURSES[course].hours - done[course] }]}
                  />
                </Box>
              ))}
            </Box>
            <Box sx={{ mt: 1.5 }}>
              <Legend items={[['done', 'Studied'], ['free', 'Still to study']]} />
            </Box>
          </Card>

          <Card component="section" sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Typography variant="h2">Missed sessions</Typography>
            {missed.length === 0 ? (
              <Typography variant="body2" sx={{ mt: 1 }}>None. Well done.</Typography>
            ) : (
              <>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
                  {sum(missed)} h were not studied. They stay in your course total until you study them. Booked times do not move; each one carries on from where you really are.
                </Typography>
                <Box sx={{ display: 'grid', gap: 1 }}>
                  {missed.map((session) => (
                    <Box key={session.day} sx={{ ...rowSx, justifyContent: 'space-between', p: 1.5, borderRadius: 3, bgcolor: '#ffe0e0' }}>
                      <Box>
                        <Typography variant="h3" component="p">{dayLabel(session.day)} · {session.hours} h</Typography>
                        <Typography variant="body2">{partsText(session.parts)}</Typography>
                      </Box>
                      <Button size="small" variant="outlined" onClick={() => onStudied(session.day)}>I did study this</Button>
                    </Box>
                  ))}
                </Box>
              </>
            )}
          </Card>
        </Box>

        <Card component="section" sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Typography variant="h2">Has your availability changed?</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            Your plan uses {plan.hours} h a week. Try another number to see the effect first.
          </Typography>
          <TextField select fullWidth label="Hours I can study each week" value={hours} onChange={(e) => setHours(Number(e.target.value))}>
            {HOUR_CHOICES.map((value) => (
              <MenuItem key={value} value={value}>{value} hours{value === plan.hours ? ' (current)' : ''}</MenuItem>
            ))}
          </TextField>
          {trialFinish !== undefined && (
            <Alert severity={trialFits ? 'success' : 'error'} sx={{ mt: 2 }}>
              At {hours} h a week you would finish on <b>{dayLabel(trialFinish)}</b>.{' '}
              {trialFits
                ? `That meets your ${shortDate(lastDay(plan.weeks))} goal.`
                : `That is after your ${shortDate(lastDay(plan.weeks))} goal.`}
            </Alert>
          )}
          <Box sx={{ ...rowSx, mt: 2 }}>
            <Button
              variant="contained"
              disabled={hours === plan.hours || trial.length === 0}
              onClick={() => propose({ title: `Change to ${hours} h a week`, next: { ...plan, hours, planned: trial } })}
            >
              Preview new schedule
            </Button>
            {hours === plan.hours && <Chip size="small" label="Pick a different number" />}
          </Box>
          <Typography variant="caption" component="p" sx={{ mt: 1.5, color: 'text.secondary' }}>
            Sessions are 2 h at most, on Monday and Wednesday evenings and Saturday mornings first. Studied and missed sessions are never changed.
          </Typography>
        </Card>
      </Box>
    </Box>
  );
}
