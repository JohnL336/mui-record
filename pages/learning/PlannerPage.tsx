import { useRef, useState } from 'react';
import UndoIcon from '@mui/icons-material/Undo';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import Calendar from './Calendar';
import {
  COURSE_IDS,
  COURSES,
  headline,
  lastDay,
  MAX_WEEKLY,
  REMINDER_TIMES,
  shortDate,
  toPlace,
  weekOf,
  type State,
} from './data';
import DayEditor from './DayEditor';
import { courseTint, rowSx } from './learningTheme';
import { Status, Stepper, TermBar, type Update } from './parts';
import { changedDays, reorder, solutions } from './solutions';

export type Reminders = { on: boolean; when: string };

export default function PlannerPage({ state, update, undo, choice, onChoose, selected, onSelect, reminders, setReminders }: {
  state: State;
  update: Update;
  undo?: () => void;
  choice: string | null;
  onChoose: (id: string | null) => void;
  selected: number;
  onSelect: (day: number) => void;
  reminders: Reminders;
  setReminders: (value: Reminders) => void;
}) {
  const editor = useRef<HTMLDivElement>(null);
  // The chosen banner option is only previewed. It follows any change to the limits.
  const chosen = solutions(state).find((option) => option.id === choice);
  const shown = chosen ? chosen.next : state;
  // Days moved by the last order switch stay outlined until something else changes.
  const [switched, setSwitched] = useState<{ state: State; days: number[] } | null>(null);
  const moved = switched?.state === state ? switched.days : [];
  const marked = chosen ? changedDays(state, shown) : moved;
  const matches = (first: 'excel' | 'sql') => changedDays(state, reorder(state, first)).length === 0;
  const excelFirst = matches('excel');
  const sqlFirst = matches('sql');
  const nothingToSwap = excelFirst && sqlFirst;
  const order = nothingToSwap ? null : excelFirst ? 'excel' : sqlFirst ? 'sql' : null;
  const after = headline(shown);

  function switchOrder(first: 'excel' | 'sql' | null) {
    if (!first) return;
    const next = reorder(state, first);
    setSwitched({ state: next, days: changedDays(state, next) });
    update(next);
  }

  function select(day: number) {
    onSelect(day);
    // On a narrow screen the editor sits under the calendar, so bring it into view.
    setTimeout(() => editor.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  }

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Typography sx={{ color: 'text.secondary', mt: -1.5 }}>Select a day that is still ahead, then add or remove hours.</Typography>

      <TermBar state={shown} />

      <Status state={state} chosen={chosen?.id} onChoose={onChoose} />

      {chosen && (
        <Card component="section" aria-live="polite" sx={{ p: 2, display: 'grid', gap: 1, border: '2px solid #1565c0' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>Preview · not saved yet</Typography>
          <Typography variant="h2">{chosen.title}</Typography>
          <Typography variant="body2">
            After this: <b>{after.title}</b>. {after.text} Changed days have a blue dashed outline on the calendar.
          </Typography>
          <Box sx={rowSx}>
            <Button
              variant="contained"
              onClick={() => {
                update(chosen.next);
                onChoose(null);
              }}
            >
              Confirm change
            </Button>
            <Button onClick={() => onChoose(null)}>Keep current plan</Button>
          </Box>
        </Card>
      )}

      <Box sx={{ ...rowSx }}>
        <Typography variant="body2">Still to place:</Typography>
        {COURSE_IDS.map((course) => (
          <Chip
            key={course}
            size="small"
            label={`${COURSES[course].short} ${toPlace(shown, course)} h`}
            sx={{ bgcolor: toPlace(shown, course) ? courseTint[course] : 'background.paper', border: 1, borderColor: 'divider' }}
          />
        ))}
        <Button size="small" startIcon={<UndoIcon />} disabled={!undo || !!chosen} onClick={undo} sx={{ ml: 'auto' }}>Undo</Button>
      </Box>

      <Card component="section" aria-label="Course order" sx={{ p: 2, display: 'grid', gap: 1 }}>
        <Box sx={rowSx}>
          <Typography variant="h2">Which comes first?</Typography>
          <ToggleButtonGroup exclusive size="small" value={order} disabled={nothingToSwap || !!chosen} onChange={(_, first) => switchOrder(first)} aria-label="Which course comes first">
            <ToggleButton value="excel" sx={{ whiteSpace: 'nowrap', px: 2 }}>Excel first</ToggleButton>
            <ToggleButton value="sql" sx={{ whiteSpace: 'nowrap', px: 2 }}>SQL first</ToggleButton>
          </ToggleButtonGroup>
        </Box>
        <Typography variant="body2" aria-live="polite" sx={{ color: 'text.secondary' }}>
          {nothingToSwap
            ? 'Nothing to swap: the days ahead do not hold both courses.'
            : moved.length
              ? `Order changed on ${moved.length} ${moved.length === 1 ? 'day' : 'days'}, outlined in blue. Use Undo to go back.`
              : 'Your study days and hours stay the same. Only the course on them changes, at once.'}
        </Typography>
      </Card>

      <Box sx={{ display: 'grid', gap: 2, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) 320px' }, gridTemplateAreas: { xs: '"calendar" "day" "limits"', lg: '"calendar day" "limits day"' }, gridTemplateRows: { lg: 'auto 1fr' } }}>
        <Card sx={{ gridArea: 'calendar', p: { xs: 1, sm: 2 } }}>
          <Calendar state={shown} selected={chosen ? -1 : selected} onSelect={select} marked={marked} />
        </Card>
        <Box ref={editor} sx={{ gridArea: 'day', display: 'grid', gap: 2, position: { lg: 'sticky' }, top: { lg: 16 } }}>
          {chosen ? (
            <Card sx={{ p: 2 }}>
              <Typography variant="body2">Confirm or drop the preview to edit single days.</Typography>
            </Card>
          ) : (
            <DayEditor state={state} day={selected} update={update} />
          )}
          <Box>
            <FormControlLabel
              control={<Switch checked={reminders.on} onChange={(e) => setReminders({ ...reminders, on: e.target.checked })} />}
              label="Remind me"
            />
            {reminders.on && (
              <TextField select fullWidth size="small" label="When" value={reminders.when} sx={{ mt: 1 }} onChange={(e) => setReminders({ ...reminders, when: e.target.value })}>
                {REMINDER_TIMES.map((time) => <MenuItem key={time} value={time}>{time}</MenuItem>)}
              </TextField>
            )}
          </Box>
        </Box>

        <Card component="section" sx={{ gridArea: 'limits', p: 2, display: 'grid', gap: 1.5 }}>
          <Typography variant="h2">Has something changed?</Typography>
          <Box sx={{ ...rowSx, justifyContent: 'space-between' }}>
            <Typography>Hours I can study each week</Typography>
            <Stepper
              label="weekly hours"
              value={`${state.hours} h`}
              minusOff={state.hours <= 1}
              plusOff={state.hours >= MAX_WEEKLY}
              onMinus={() => update({ ...state, hours: state.hours - 1 })}
              onPlus={() => update({ ...state, hours: state.hours + 1 })}
            />
          </Box>
          <Box sx={{ ...rowSx, justifyContent: 'space-between' }}>
            <Typography>Term ends {shortDate(lastDay(state.weeks))}</Typography>
            <Stepper
              label="weeks in the term"
              value={`${state.weeks} wk`}
              minusOff={state.weeks <= weekOf(state.today) + 1}
              plusOff={state.weeks >= 12}
              onMinus={() => update({ ...state, weeks: state.weeks - 1 })}
              onPlus={() => update({ ...state, weeks: state.weeks + 1 })}
            />
          </Box>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            The calendar and its message update at once. Your planned days stay where you put them.
          </Typography>
        </Card>
      </Box>
    </Box>
  );
}
