import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { changeHour, COURSE_IDS, COURSES, dayLabel, hoursOn, whyNot, type State } from './data';
import { courseStrong, rowSx } from './learningTheme';
import { Stepper, type Update } from './parts';

// Everything on one day. Each course is changed on its own, one hour at a time.
export default function DayEditor({ state, day, update }: { state: State; day: number; update: Update }) {
  const past = day < state.today;
  const records = state.sessions.filter((s) => s.day === day && s.status !== 'planned');

  return (
    <Card sx={{ p: 2 }} aria-live="polite">
      <Typography variant="h2" sx={{ mb: 1 }}>{dayLabel(day)}{day === state.today ? ' · today' : ''}</Typography>

      {past ? (
        <Box sx={{ display: 'grid', gap: 1 }}>
          {records.length === 0 && <Typography variant="body2">This day has passed. Nothing was planned.</Typography>}
          {records.map((record) => (
            <Box key={record.course} sx={{ ...rowSx, justifyContent: 'space-between' }}>
              <Typography variant="body2">
                <b>{COURSES[record.course].name}</b> · {record.hours} h · {record.status === 'done' ? 'studied' : 'missed'}
              </Typography>
              <Button
                size="small"
                variant="outlined"
                onClick={() => update({
                  ...state,
                  sessions: state.sessions.map((s) => (s === record ? { ...s, status: s.status === 'done' ? 'missed' : 'done' } : s)),
                })}
              >
                {record.status === 'done' ? 'Mark as missed' : 'I did study it'}
              </Button>
            </Box>
          ))}
        </Box>
      ) : (
        <Box sx={{ display: 'grid', gap: 1.5 }}>
          {COURSE_IDS.map((course) => {
            const hours = hoursOn(state, day, course);
            const reason = whyNot(state, day, course);
            const name = COURSES[course].name;
            return (
              <Box key={course}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: courseStrong[course], flexShrink: 0 }} />
                    <Typography variant="h3" component="p">{name}</Typography>
                  </Box>
                  <Stepper
                    label={name}
                    value={`${hours} h`}
                    minusOff={hours === 0}
                    plusOff={reason !== null}
                    onMinus={() => update(changeHour(state, day, course, -1))}
                    onPlus={() => update(changeHour(state, day, course, 1))}
                  />
                </Box>
                {reason && <Typography variant="caption" component="p" sx={{ color: 'text.secondary', pl: 2.5 }}>{reason}</Typography>}
              </Box>
            );
          })}
        </Box>
      )}
    </Card>
  );
}
