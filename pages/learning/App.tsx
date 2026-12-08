import { useEffect, useState } from 'react';
import AutoStoriesOutlinedIcon from '@mui/icons-material/AutoStoriesOutlined';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { initialState, passDay, REMINDER_TIMES, skipWeek, type State } from './data';
import { tint } from './learningTheme';
import OverviewPage from './OverviewPage';
import PlannerPage, { type Reminders } from './PlannerPage';
import ProgressPage from './ProgressPage';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/learning/';
const here = () => new URLSearchParams(window.location.search).get('step');

const FRAMES = [
  { step: 'path', label: 'Overview', title: 'Welcome back, Daniel 👋', Icon: GridViewRoundedIcon },
  { step: 'week', label: 'Planner', title: 'Planner', Icon: CalendarMonthRoundedIcon },
  { step: 'progress', label: 'Progress', title: 'Progress', Icon: BarChartRoundedIcon },
];

function App() {
  const [step, setStep] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  // Earlier versions are kept so that a change can be undone.
  const [history, setHistory] = useState<State[]>(() => [initialState()]);
  const [day, setDay] = useState(() => initialState().today + 1);
  const [reminders, setReminders] = useState<Reminders>({ on: true, when: REMINDER_TIMES[0] });

  const [choice, setChoice] = useState<string | null>(null);

  const state = history[history.length - 1];
  const view = step === 'week' || step === 'progress' ? step : 'path';
  const update = (next: State) => setHistory([...history, next]);
  const undo = history.length > 1 ? () => setHistory(history.slice(0, -1)) : undefined;

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => setStep(here());
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  function go(next: string) {
    window.history.pushState(null, '', next === 'path' ? HOME : `${HOME}?step=${next}`);
    setStep(next);
  }

  // A choice made on any screen is previewed on the Planner.
  function preview(id: string) {
    setChoice(id);
    if (view !== 'week') go('week');
    else window.scrollTo(0, 0);
  }

  function passTime(next: State) {
    setChoice(null);
    // Time cannot be undone, so the history starts again here.
    setHistory([next]);
    setDay(next.today);
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        // The soft circles behind the app window.
        background: `radial-gradient(circle at 85% 160px, #f3f8f7 0 190px, transparent 191px), radial-gradient(circle at 100% 420px, ${tint.pink} 0 150px, transparent 151px), radial-gradient(circle at 25% 100%, #ecd9f8 0 200px, transparent 201px), #dfedea`,
      }}
    >
      <Box
        component="aside"
        aria-label="Prototype controls"
        sx={{ display: 'flex', columnGap: 1, rowGap: 0.5, alignItems: 'center', flexWrap: 'wrap', px: 2, py: 1, bgcolor: '#fff7df', borderBottom: '2px dashed', borderColor: 'warning.main' }}
      >
        <Typography variant="caption" sx={{ fontWeight: 700, color: 'warning.main', mr: 1 }}>
          PROTOTYPE CONTROLS (not part of the product)
        </Typography>
        <Button size="small" color="warning" onClick={() => passTime(passDay(state, 'done'))}>Study next day</Button>
        <Button size="small" color="warning" onClick={() => passTime(passDay(state, 'missed'))}>Miss next day</Button>
        <Button size="small" color="warning" onClick={() => passTime(skipWeek(state))}>Skip rest of week</Button>
        <Button
          size="small"
          color="warning"
          onClick={() => {
            passTime(initialState());
            setDay(initialState().today + 1);
            go('path');
          }}
        >
          Start over
        </Button>
      </Box>

      <Box sx={{ p: { xs: 0, md: 3 } }}>
        <Box
          sx={{ maxWidth: 1240, mx: 'auto', bgcolor: 'background.paper', borderRadius: { md: '40px' }, p: { xs: 0, md: 1.5 }, pl: { md: 0 }, display: 'flex', flexDirection: { xs: 'column', md: 'row' } }}
        >
          <Box
            component="nav"
            aria-label="Planner sections"
            sx={{ display: 'flex', flexDirection: { xs: 'row', md: 'column' }, alignItems: 'center', gap: { xs: 0.5, md: 2 }, px: { xs: 1.5, md: 0 }, py: { xs: 1, md: 3 }, width: { md: 108 }, flexShrink: 0 }}
          >
            <Avatar sx={{ bgcolor: 'primary.main', mr: { xs: 'auto', md: 0 }, mb: { md: 8 } }}>
              <AutoStoriesOutlinedIcon titleAccess="Studyline" />
            </Avatar>
            {FRAMES.map(({ step: key, label, Icon }) => (
              <ButtonBase
                key={key}
                onClick={() => go(key)}
                aria-current={view === key ? 'page' : undefined}
                sx={{ display: 'flex', flexDirection: 'column', gap: 0.25, borderRadius: 4, px: 0.75, py: 0.5, minWidth: 64 }}
              >
                <Avatar sx={{ width: { xs: 38, md: 54 }, height: { xs: 38, md: 54 }, bgcolor: view === key ? 'primary.main' : 'transparent', color: view === key ? '#fff' : 'text.primary' }}>
                  <Icon />
                </Avatar>
                <Typography variant="caption" sx={{ fontWeight: view === key ? 600 : 400, whiteSpace: 'nowrap' }}>{label}</Typography>
              </ButtonBase>
            ))}
          </Box>

          <Box component="main" sx={{ flex: 1, minWidth: 0, bgcolor: 'background.default', borderRadius: { xs: '28px 28px 0 0', md: '32px' }, px: { xs: 2, sm: 3, md: 4 }, py: { xs: 2.5, md: 3.5 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2.5 }}>
              <Typography variant="h1">{FRAMES.find((frame) => frame.step === view)!.title}</Typography>
              <Avatar aria-label="Daniel" role="img" sx={{ width: 48, height: 48, bgcolor: tint.pink, color: 'text.primary', fontWeight: 600 }}>D</Avatar>
            </Box>

            {view === 'path' && <OverviewPage state={state} onChoose={preview} onPlan={() => go('week')} onProgress={() => go('progress')} />}
            {view === 'week' && (
              <PlannerPage state={state} update={update} undo={undo} choice={choice} onChoose={setChoice} selected={day} onSelect={setDay} reminders={reminders} setReminders={setReminders} />
            )}
            {view === 'progress' && <ProgressPage state={state} onChoose={preview} />}

            <Typography variant="caption" component="p" sx={{ mt: 3, color: 'text.secondary' }}>
              Prototype: the app name, start date, planned days and progress so far are invented. The automatic choices add at most 2 h to a day. Holidays are not taken into account. No reminders are really sent. Reloading the page starts over.
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default App;
