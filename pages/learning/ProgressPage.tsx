import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import {
  COURSE_IDS,
  COURSES,
  hoursOf,
  toPlace,
  weekOf,
  weekSum,
  type State,
} from './data';
import { courseStrong, courseTint, rowSx } from './learningTheme';
import { Status, type Choose } from './parts';

const MISSED = { border: '2px dashed #a3204a', bgcolor: '#fdd6e7', borderRadius: '10px' };
const PLANNED = { border: '2px solid #2d675d', bgcolor: '#d3e4e1', borderRadius: '10px' };
const STUDIED = { bgcolor: '#101010', borderRadius: '10px' };

function Key({ look, text }: { look: object; text: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
      <Box sx={{ width: 14, height: 14, borderRadius: 0.5, ...look }} />
      <Typography variant="caption">{text}</Typography>
    </Box>
  );
}

// One column per week: what was studied, planned and missed, against the weekly limit.
function WeekChart({ state }: { state: State }) {
  const weeks = Array.from({ length: state.weeks }, (_, week) => ({
    week,
    done: weekSum(state, week, 'done'),
    planned: weekSum(state, week, 'planned'),
    missed: weekSum(state, week, 'missed'),
  }));
  const top = Math.max(state.hours, ...weeks.map((w) => Math.max(w.done + w.planned, w.missed))) + 1;
  const height = (hours: number) => `${(hours / top) * 100}%`;
  const current = weekOf(state.today);

  return (
    <Box>
      <Box sx={{ position: 'relative', height: 180, display: 'flex', gap: { xs: 0.5, sm: 2 } }}>
        <Box sx={{ position: 'absolute', left: 0, right: 0, bottom: height(state.hours), borderTop: '2px dashed #111', zIndex: 1 }}>
          <Typography variant="caption" sx={{ position: 'absolute', right: 0, bottom: 2, fontWeight: 700 }}>limit {state.hours} h</Typography>
        </Box>
        {weeks.map((w) => (
          <Box
            key={w.week}
            role="img"
            aria-label={`Week ${w.week + 1}: ${w.done} hours studied, ${w.planned} planned, ${w.missed} missed`}
            sx={{ flex: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '3px', borderBottom: '2px solid #111', bgcolor: w.week === current ? '#f4f4f4' : 'transparent', borderRadius: '14px 14px 0 0' }}
          >
            <Box sx={{ width: '44%', maxWidth: 48, height: '100%', display: 'flex', flexDirection: 'column-reverse', gap: '2px' }}>
              {w.done > 0 && <Box sx={{ height: height(w.done), ...STUDIED }} />}
              {w.planned > 0 && <Box sx={{ height: height(w.planned), ...PLANNED }} />}
            </Box>
            {w.missed > 0 && <Box sx={{ width: '22%', maxWidth: 22, height: height(w.missed), ...MISSED }} />}
          </Box>
        ))}
      </Box>
      <Box sx={{ display: 'flex', gap: { xs: 0.5, sm: 2 }, mt: 0.5 }}>
        {weeks.map((w) => (
          <Box key={w.week} sx={{ flex: 1, textAlign: 'center', minWidth: 0 }}>
            <Typography variant="h3" component="p">{w.week === current ? 'Now' : `Wk ${w.week + 1}`}</Typography>
            <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
              {w.week < current ? `${w.done} h done` : `${w.done + w.planned} h`}
              {w.missed > 0 && <Box component="span" sx={{ display: 'block', color: 'error.main' }}>{w.missed} h missed</Box>}
            </Typography>
          </Box>
        ))}
      </Box>
      <Box sx={{ ...rowSx, columnGap: 2, mt: 1.5 }}>
        <Key look={STUDIED} text="Studied" />
        <Key look={PLANNED} text="Planned" />
        <Key look={MISSED} text="Missed" />
      </Box>
    </Box>
  );
}

export default function ProgressPage({ state, onChoose }: { state: State; onChoose: Choose }) {
  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Status state={state} onChoose={onChoose} />

      <Card component="section" sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h2" sx={{ mb: 2 }}>Week by week</Typography>
        <WeekChart state={state} />
      </Card>

      <Card component="section" sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h2" sx={{ mb: 1.5 }}>Course by course</Typography>
        <Box sx={{ display: 'grid', gap: 1 }}>
          {COURSE_IDS.map((course) => {
            const { name, hours } = COURSES[course];
            const done = hoursOf(state, course, 'done');
            const planned = Math.min(hoursOf(state, course, 'planned'), hours - done);
            return (
              <Box key={course} sx={{ bgcolor: courseTint[course], borderRadius: '24px', p: 2 }}>
                <Typography variant="h3" component="p">{name}</Typography>
                <Box role="img" aria-label={`${done} of ${hours} hours studied, ${planned} planned`} sx={{ display: 'flex', gap: '3px', height: 18, my: 0.5, width: `${(hours / 8) * 100}%` }}>
                  {Array.from({ length: hours }, (_, i) => (
                    <Box
                      key={i}
                      sx={{
                        flex: 1,
                        borderRadius: 99,
                        ...(i < done
                          ? { bgcolor: courseStrong[course] }
                          : i < done + planned
                            ? { bgcolor: '#fff', border: `2px solid ${courseStrong[course]}` }
                            : { border: '2px dashed #6f7175' }),
                      }}
                    />
                  ))}
                </Box>
                <Typography variant="caption" component="p">
                  {done} h studied · {planned} h planned · {toPlace(state, course)} h without a day
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Card>
    </Box>
  );
}
