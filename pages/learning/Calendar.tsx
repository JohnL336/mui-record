import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { COURSE_IDS, COURSES, dayLabel, lastDay, shortDate, tooEarly, weekOf, weekRegular, weekUsed, type State } from './data';
import { courseStrong, courseTint } from './learningTheme';

const GRID = { display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr)) 34px', gap: { xs: '3px', sm: '5px' } };
const SMALL = { fontSize: { xs: 10.5, sm: 12 }, lineHeight: 1.35 };
// Diagonal stripes mark days that are over.
const PASSED = 'repeating-linear-gradient(135deg, #e9e9e9 0 5px, #f4f4f4 5px 10px)';

export default function Calendar({ state, selected, onSelect, marked = [] }: {
  state: State;
  selected: number;
  onSelect: (day: number) => void;
  marked?: number[]; // days a suggestion would change
}) {
  const goal = lastDay(state.weeks);
  const count = Math.max(state.weeks, ...state.sessions.map((s) => weekOf(s.day) + 1));
  const early = tooEarly(state);

  return (
    <Box>
      <Box sx={GRID}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', ''].map((name) => (
          <Typography key={name} variant="caption" sx={{ textAlign: 'center', color: 'text.secondary' }}>{name}</Typography>
        ))}
      </Box>
      {Array.from({ length: count }, (_, week) => {
        const used = weekUsed(state, week);
        const over = week >= weekOf(state.today) && weekRegular(state, week) > state.hours;
        return (
          <Box key={week} sx={{ ...GRID, mt: { xs: '3px', sm: '5px' } }}>
            {Array.from({ length: 7 }, (_, i) => {
              const day = week * 7 + i;
              const past = day < state.today;
              const today = day === state.today;
              const list = COURSE_IDS.flatMap((course) => state.sessions.filter((s) => s.day === day && s.course === course));
              const label = `${dayLabel(day)}${today ? ', today' : past ? ', passed' : ''}: ${
                list.map((s) => `${COURSES[s.course].name} ${s.hours} h ${s.status === 'done' ? 'studied' : s.status}`).join(', ') || 'nothing'
              }`;
              return (
                <ButtonBase
                  key={day}
                  onClick={() => onSelect(day)}
                  aria-label={label}
                  aria-pressed={day === selected}
                  sx={{
                    minHeight: 70,
                    fontFamily: 'inherit',
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'stretch',
                    justifyContent: 'flex-start',
                    gap: '3px',
                    p: '2px',
                    borderRadius: { xs: '12px', sm: '20px' },
                    background: past ? PASSED : day > goal ? '#fdd6e7' : '#fff',
                    border: marked.includes(day) ? '3px dashed #1565c0' : day === selected ? '3px solid #101010' : today ? '2px solid #101010' : past ? '3px solid transparent' : '1px solid #e0e0e0',
                  }}
                >
                  <Box sx={{ ...SMALL, fontWeight: today ? 700 : 400, color: today ? '#fff' : 'text.secondary', bgcolor: today ? '#101010' : 'transparent', borderRadius: 99, ...(today && { fontSize: { xs: 9, sm: 12 } }) }}>
                    {today ? 'Today' : i === 0 ? shortDate(day) : shortDate(day).split(' ')[0]}
                  </Box>
                  {list.map((s) => (
                    <Box
                      key={`${s.course}-${s.status}`}
                      sx={{
                        ...SMALL,
                        fontWeight: 500,
                        borderRadius: '10px',
                        py: 0.25,
                        ...(s.status === 'done'
                          ? { bgcolor: courseStrong[s.course], color: '#fff' }
                          : s.status === 'missed'
                            ? { bgcolor: '#fff', color: 'error.main', textDecoration: 'line-through', border: '1px dashed #a3204a' }
                            : { bgcolor: courseTint[s.course], border: s.course === 'viz' && early.includes(day) ? '2px solid #a3204a' : 'none' }),
                      }}
                    >
                      {s.status === 'done' ? '✓ ' : ''}{COURSES[s.course].short}{' '}
                      <Box component="span" sx={{ display: 'inline-block' }}>{s.hours} h{s.extra ? ' +' : ''}</Box>
                    </Box>
                  ))}
                  {day === goal && <Box sx={{ ...SMALL, fontWeight: 700, mt: 'auto' }}>🏁 End</Box>}
                  {!past && day <= goal && day !== goal && list.length === 0 && (
                    <Box aria-hidden sx={{ color: '#9a9a95', fontSize: 18, lineHeight: 1, mt: 0.5 }}>+</Box>
                  )}
                </ButtonBase>
              );
            })}
            <Box sx={{ alignSelf: 'center', textAlign: 'center', color: over ? 'error.main' : 'inherit' }}>
              <Typography variant="h3" component="p">{used}h</Typography>
              <Typography variant="caption" component="p">{week < weekOf(state.today) ? 'done' : `of ${state.hours}`}</Typography>
            </Box>
          </Box>
        );
      })}
      <Typography variant="caption" component="p" sx={{ mt: 1, color: 'text.secondary' }}>
        Striped = day has passed · ✓ = studied · crossed out = missed · white = still ahead · + = one-off extra time
      </Typography>
    </Box>
  );
}
