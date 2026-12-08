import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckIcon from '@mui/icons-material/Check';
import EventIcon from '@mui/icons-material/Event';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { COURSE_IDS, COURSES, dayLabel, hoursOf, judge, TOTAL_HOURS, type CourseId, type State } from './data';
import { courseTint, rowSx, tint } from './learningTheme';
import { ArrowButton, Status, TermBar, type Choose } from './parts';

// One course as a coloured card with its progress line.
function CourseCard({ state, course, locked, onPlan }: { state: State; course: CourseId; locked?: boolean; onPlan: () => void }) {
  const done = hoursOf(state, course, 'done');
  const { name, hours } = COURSES[course];
  const next = state.sessions.filter((s) => s.course === course && s.status === 'planned').map((s) => s.day);
  const finished = done === hours;

  return (
    <Card sx={{ bgcolor: courseTint[course], p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Avatar sx={{ bgcolor: '#fff', color: 'text.primary' }}>
          {finished ? <CheckIcon /> : locked ? <LockOutlinedIcon /> : <MenuBookOutlinedIcon />}
        </Avatar>
        <ArrowButton label={`Plan ${name}`} onClick={onPlan} />
      </Box>
      <Typography variant="body2">{done} of {hours} h studied</Typography>
      <Typography variant="h2" component="h3" sx={{ flex: 1 }}>{name}</Typography>
      <LinearProgress variant="determinate" value={(done / hours) * 100} aria-label={`${name}: ${done} of ${hours} hours studied`} />
      <Typography variant="caption" component="p">
        {finished ? 'Finished' : next.length ? `Next: ${dayLabel(Math.min(...next))}` : 'No day planned'}
      </Typography>
    </Card>
  );
}

function StageTitle({ title, current, done }: { title: string; current: boolean; done: boolean }) {
  return (
    <Box sx={{ ...rowSx, mb: 1, minHeight: 26 }}>
      <Typography variant="h3" component="p">{title}</Typography>
      {current && <Chip color="primary" size="small" label="You are here" />}
      {done && <Chip color="success" size="small" label="Done" />}
    </Box>
  );
}

function Stat({ label, value, color, onOpen }: { label: string; value: number; color: string; onOpen: () => void }) {
  return (
    <Card sx={{ bgcolor: color, p: { xs: 1.5, sm: 2 }, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <Typography variant="body2" sx={{ fontWeight: 500 }}>{label}</Typography>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', mt: 1 }}>
        <Typography sx={{ fontSize: 30, fontWeight: 500, lineHeight: 1.2 }}>{value}</Typography>
        <ArrowButton label={`See progress: ${label}`} onClick={onOpen} />
      </Box>
    </Card>
  );
}

export default function OverviewPage({ state, onChoose, onPlan, onProgress }: {
  state: State;
  onChoose: Choose;
  onPlan: () => void;
  onProgress: () => void;
}) {
  const { done } = judge(state);
  const foundations = (['excel', 'sql'] as const).every((c) => hoursOf(state, c, 'done') === COURSES[c].hours);
  const finished = done === TOTAL_HOURS;
  const planned = state.sessions.filter((s) => s.status === 'planned');
  const upcoming = [...new Set(planned.map((s) => s.day))].sort((a, b) => a - b).slice(0, 4);

  return (
    <Box sx={{ display: 'grid', gap: 3, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) 300px' } }}>
      <Box sx={{ display: 'grid', gap: 3, minWidth: 0 }}>
        <Status state={state} onChoose={onChoose} />

        <Box component="section">
          <Typography variant="h2" sx={{ mb: 1.5 }}>Your learning path</Typography>
          <Box sx={{ display: 'grid', gap: 1, alignItems: 'stretch', gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 2fr) auto minmax(0, 1fr)' } }}>
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <StageTitle title="1 · Foundations" current={!foundations} done={foundations} />
              <Box sx={{ flex: 1, display: 'grid', gap: 1, gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
                <CourseCard state={state} course="excel" onPlan={onPlan} />
                <CourseCard state={state} course="sql" onPlan={onPlan} />
              </Box>
            </Box>
            <ArrowForwardIcon titleAccess="then" sx={{ alignSelf: 'center', justifySelf: 'center', transform: { xs: 'rotate(90deg)', sm: 'none' } }} />
            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
              <StageTitle title="2 · Visualization" current={foundations && !finished} done={finished} />
              <Box sx={{ flex: 1, display: 'grid' }}>
                <CourseCard state={state} course="viz" locked={!foundations} onPlan={onPlan} />
              </Box>
            </Box>
          </Box>
          {!foundations && (
            <Typography variant="caption" component="p" sx={{ mt: 1 }}>
              {COURSES[COURSE_IDS[2]].name} opens when both foundation courses are finished.
            </Typography>
          )}
        </Box>

        <Box component="section">
          <Typography variant="h2" sx={{ mb: 1.5 }}>Learning progress</Typography>
          <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))' }}>
            <Stat label="Hours studied" value={done} color={tint.mint} onOpen={onProgress} />
            <Stat label="Hours to go" value={TOTAL_HOURS - done} color={tint.yellow} onOpen={onProgress} />
            <Stat label="Days left" value={Math.max(0, state.weeks * 7 - state.today)} color={tint.lavender} onOpen={onProgress} />
          </Box>
          <Card sx={{ p: 2, mt: 1 }}>
            <TermBar state={state} />
          </Card>
        </Box>
      </Box>

      <Box component="section" sx={{ display: 'grid', gap: 1.5 }}>
        <Typography variant="h2">Next study days</Typography>
        {upcoming.length === 0 && <Typography variant="body2">No study days planned.</Typography>}
        {upcoming.map((day) => (
          <Card key={day} sx={{ bgcolor: tint.mint, p: 1.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ bgcolor: '#fff', color: 'text.primary' }}><EventIcon /></Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h3" component="p">{dayLabel(day)}</Typography>
              <Typography variant="body2">
                {planned.filter((s) => s.day === day).map((s) => `${COURSES[s.course].short} ${s.hours} h`).join(' · ')}
              </Typography>
            </Box>
          </Card>
        ))}
        <Button variant="contained" onClick={onPlan} sx={{ justifySelf: 'start' }}>Plan study days</Button>
      </Box>
    </Box>
  );
}
