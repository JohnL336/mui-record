import { useState } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import {
  allocate,
  COURSES,
  dayLabel,
  judge,
  lastDay,
  partsText,
  shortDate,
  studied,
  sum,
  timeOf,
  TOTAL_HOURS,
  type CourseId,
  type State,
} from './data';
import { courseTint, rowSx, tint } from './learningTheme';
import { GoalStatus, type Propose } from './parts';

function Tile({ value, label, color, dashed }: { value: string; label: string; color?: string; dashed?: boolean }) {
  return (
    <Box sx={{ p: 1.5, borderRadius: 4, textAlign: 'center', bgcolor: color, border: dashed ? '2px dashed #bdbdb8' : '2px solid transparent' }}>
      <Typography variant="h1" component="p">{value}</Typography>
      <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>{label}</Typography>
    </Box>
  );
}

// Hours studied, hours with a session, and hours that exist only as an estimate.
function useCourseHours(state: State) {
  const done = studied(state.past);
  const parts = [...allocate(state.past, state.plan)];
  return (course: CourseId) => {
    const days = parts.filter(([, list]) => list.some((p) => p.course === course)).map(([day]) => day);
    const booked = sum(parts.flatMap(([, list]) => list.filter((p) => p.course === course)));
    const left = COURSES[course].hours - done[course];
    return { done: done[course], left, booked, estimate: left - booked, first: days[0], last: days[days.length - 1] };
  };
}

function CourseCard({ course, state, position, onMove }: {
  course: CourseId;
  state: State;
  position: number;
  onMove: (course: CourseId) => void;
}) {
  const hoursOf = useCourseHours(state);
  const info = COURSES[course];
  const h = hoursOf(course);
  const locked = info.needs.some((need) => hoursOf(need).left > 0);
  const complete = h.left === 0;

  // The session in which the last prerequisite hour is planned.
  const unlock = info.needs.every((need) => hoursOf(need).estimate === 0)
    ? Math.max(...info.needs.map((need) => hoursOf(need).last ?? 0))
    : null;

  return (
    <Card sx={{ p: 2.5, height: '100%', display: 'flex', flexDirection: 'column', gap: 1.25 }}>
      <Box sx={{ ...rowSx, justifyContent: 'space-between' }}>
        <Chip size="small" label={`Step ${position} · ${info.hours} h`} sx={{ bgcolor: courseTint[course] }} />
        {complete ? (
          <Chip size="small" color="success" icon={<CheckCircleIcon />} label="Completed" />
        ) : locked ? (
          <Chip size="small" variant="outlined" icon={<LockOutlinedIcon />} label="Locked" />
        ) : (
          <Chip size="small" variant="outlined" label={h.done > 0 ? 'In progress' : 'Ready to start'} />
        )}
      </Box>
      <Typography variant="h2" component="h3">{info.name}</Typography>
      <Box>
        <LinearProgress variant="determinate" value={(h.done / info.hours) * 100} color="success" sx={{ height: 8, borderRadius: 4 }} aria-label={`${info.name}: ${h.done} of ${info.hours} hours studied`} />
        <Typography variant="body2" sx={{ mt: 0.5 }}>{h.done} of {info.hours} h studied</Typography>
      </Box>
      {!complete && (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {h.booked > 0
            ? `${h.booked} h booked, ${dayLabel(h.first)}${h.last !== h.first ? ` to ${dayLabel(h.last)}` : ''}.`
            : 'Nothing booked yet.'}
          {h.estimate > 0 && <Box component="span" sx={{ color: 'warning.main', fontWeight: 600 }}> {h.estimate} h estimated, no time yet.</Box>}
        </Typography>
      )}

      {info.needs.length > 0 && (
        <Box sx={{ bgcolor: tint.grey, borderRadius: 3, p: 1.5 }}>
          <Typography variant="h3" component="p">Needs both courses first</Typography>
          {info.needs.map((need) => {
            const left = hoursOf(need).left;
            return (
              <Box key={need} sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 0.5 }}>
                {left === 0 ? <CheckCircleIcon color="success" fontSize="small" /> : <RadioButtonUncheckedIcon fontSize="small" color="action" />}
                <Typography variant="body2">{COURSES[need].name}: {left === 0 ? 'done' : `${left} h to go`}</Typography>
              </Box>
            );
          })}
          {locked && (
            <Typography variant="caption" component="p" sx={{ mt: 0.75, color: 'text.secondary' }}>
              {unlock !== null
                ? `Expected to unlock on ${dayLabel(unlock)}, if every session before then happens.`
                : 'No unlock date yet: some prerequisite hours have no session.'}
            </Typography>
          )}
        </Box>
      )}

      <Box sx={{ ...rowSx, mt: 'auto', pt: 0.5 }}>
        {course !== 'viz' && !complete && (
          <Button size="small" variant="outlined" startIcon={position === 1 ? <ArrowForwardIcon /> : <ArrowBackIcon />} onClick={() => onMove(course)}>
            {position === 1 ? 'Study second' : 'Study first'}
          </Button>
        )}
        {course === 'viz' && !complete && (
          <Button size="small" variant="outlined" onClick={() => onMove(course)}>Move earlier</Button>
        )}
      </Box>
    </Card>
  );
}

// Lines joining the two prerequisite cards to Data Visualization.
function Connector() {
  const line = '2px dashed #3f9c57';
  return (
    <Box aria-hidden sx={{ height: 44, position: 'relative' }}>
      <Box sx={{ display: { xs: 'none', sm: 'block' }, position: 'absolute', left: 'calc(25% - 4px)', right: 'calc(25% - 4px)', top: 0, height: 22, borderLeft: line, borderRight: line, borderBottom: line, borderRadius: '0 0 16px 16px' }} />
      <Box sx={{ position: 'absolute', left: 'calc(50% - 1px)', top: { xs: 0, sm: 22 }, bottom: 0, borderLeft: line }} />
    </Box>
  );
}

export default function PathPage({ state, propose, reminders, onOpenWeek }: {
  state: State;
  propose: Propose;
  reminders: string | null;
  onOpenWeek: () => void;
}) {
  const [refused, setRefused] = useState(false);
  const { plan } = state;
  const verdict = judge(state);
  const parts = allocate(state.past, plan);
  const [first, second] = plan.order;

  function move(course: CourseId) {
    if (course === 'viz') {
      setRefused(true);
      return;
    }
    setRefused(false);
    const order: CourseId[] = [second, first, 'viz'];
    propose({ title: `Study ${COURSES[second].name} first`, next: { ...plan, order } });
  }

  return (
    <Box sx={{ display: 'grid', gap: 2.5 }}>
      <Box>
        <Typography variant="h1">Data analysis path</Typography>
        <Typography sx={{ color: 'text.secondary' }}>
          3 courses · {TOTAL_HOURS} h · {plan.hours} h a week · finish by {dayLabel(lastDay(plan.weeks))}
        </Typography>
      </Box>

      <GoalStatus state={state} propose={propose} />

      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' } }}>
        <Tile value={`${TOTAL_HOURS - verdict.needed} h`} label={`studied of ${TOTAL_HOURS} h`} color={tint.green} />
        <Tile value={`${verdict.booked} h`} label="booked sessions ahead" color={tint.blue} />
        <Tile value={`${verdict.unbooked} h`} label="estimated, no session yet" dashed />
        <Tile
          value={`${verdict.spare < 0 ? '−' : ''}${Math.abs(verdict.spare)} h`}
          label={verdict.spare < 0 ? 'too few before the date' : 'spare before the date'}
          color={verdict.spare < 0 ? tint.red : tint.yellow}
        />
      </Box>
      <Typography variant="caption" component="p" sx={{ mt: -1.5, color: 'text.secondary' }}>
        At the start there were 2 spare hours: 4 weeks × 5 h = 20 h, for {TOTAL_HOURS} h of courses.
      </Typography>

      <Box sx={{ display: 'grid', gap: 2.5, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 290px' } }}>
        <Box component="section" aria-label="Courses">
          {refused && (
            <Alert severity="info" onClose={() => setRefused(false)} sx={{ mb: 1.5 }}>
              <b>Data Visualization has to stay last.</b> It cannot be started until both Excel Fundamentals and SQL for Beginners are completed. You can swap those two with each other.
            </Alert>
          )}
          <Box sx={{ display: 'grid', gap: { xs: 1.5, sm: 2 }, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <CourseCard key={first} course={first} state={state} position={1} onMove={move} />
            <CourseCard key={second} course={second} state={state} position={2} onMove={move} />
          </Box>
          <Connector />
          <Box sx={{ width: { xs: '100%', sm: '66%' }, mx: 'auto' }}>
            <CourseCard course="viz" state={state} position={3} onMove={move} />
          </Box>
        </Box>

        <Card component="aside" sx={{ p: 2, bgcolor: tint.grey }}>
          <Typography variant="h2" sx={{ mb: 1.5 }}>Next sessions</Typography>
          <Box sx={{ display: 'grid', gap: 1.25 }}>
            {plan.planned.slice(0, 3).map((session) => (
              <Box key={session.day} sx={{ p: 1.5, borderRadius: 4, bgcolor: courseTint[parts.get(session.day)![0]?.course ?? 'viz'] }}>
                <Typography variant="h3" component="p">{dayLabel(session.day)} · {timeOf(session.day)}</Typography>
                <Typography variant="body2">{session.hours} h · {partsText(parts.get(session.day)!)}</Typography>
              </Box>
            ))}
            {plan.planned.length === 0 && <Typography variant="body2">No sessions booked.</Typography>}
          </Box>
          <Box sx={{ display: 'flex', gap: 1, mt: 1.5, alignItems: 'flex-start' }}>
            <NotificationsNoneIcon fontSize="small" />
            <Typography variant="body2">{reminders ? `Reminders: ${reminders.toLowerCase()}.` : 'Reminders are off.'}</Typography>
          </Box>
          <Button variant="contained" fullWidth sx={{ mt: 1.5 }} onClick={onOpenWeek}>Open weekly planner</Button>
          <Typography variant="caption" component="p" sx={{ mt: 1, color: 'text.secondary' }}>
            Goal date: {shortDate(lastDay(plan.weeks))}. Course dates assume each booked session happens.
          </Typography>
        </Card>
      </Box>
    </Box>
  );
}
