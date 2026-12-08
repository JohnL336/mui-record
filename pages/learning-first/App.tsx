import { useEffect, useState } from 'react';
import AutoStoriesOutlinedIcon from '@mui/icons-material/AutoStoriesOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { dayLabel, initialState, passNext, REMINDER_TIMES, weekOf, type State } from './data';
import PathPage from './PathPage';
import { type Proposal } from './parts';
import ProgressPage from './ProgressPage';
import ProposalDialog from './ProposalDialog';
import WeekPage, { type Reminders } from './WeekPage';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/learning-first/';
const here = () => new URLSearchParams(window.location.search).get('step');

const FRAMES = [
  { step: 'path', label: 'Learning path' },
  { step: 'week', label: 'Weekly planner' },
  { step: 'progress', label: 'Progress' },
];

function App() {
  const [step, setStep] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [state, setState] = useState<State>(initialState);
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [week, setWeek] = useState(() => weekOf(initialState().today));
  const [reminders, setReminders] = useState<Reminders>({ on: true, when: REMINDER_TIMES[0] });
  const [message, setMessage] = useState('');

  const view = step === 'week' || step === 'progress' ? step : 'path';

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => {
      setStep(here());
      setProposal(null);
    };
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

  function pass(status: 'done' | 'missed') {
    const session = state.plan.planned[0];
    const next = passNext(state, status);
    setState(next);
    setWeek(weekOf(next.today));
    setMessage(`${dayLabel(session.day)} marked as ${status === 'done' ? 'studied' : 'missed'}. Today is now ${dayLabel(next.today)}.`);
  }

  function markStudied(day: number) {
    setState({ ...state, past: state.past.map((s) => (s.day === day ? { ...s, status: 'done' } : s)) });
    setMessage(`${dayLabel(day)} marked as studied. Your booked sessions are unchanged.`);
  }

  function startOver() {
    setState(initialState());
    setProposal(null);
    setWeek(weekOf(initialState().today));
    setReminders({ on: true, when: REMINDER_TIMES[0] });
    setMessage('');
    go('path');
  }

  const propose = (value: Proposal) => setProposal(value);

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <Box
        component="aside"
        aria-label="Prototype controls"
        sx={{ display: 'flex', columnGap: 1, rowGap: 0.5, alignItems: 'center', flexWrap: 'wrap', px: 2, py: 1, bgcolor: '#fff7df', borderBottom: '2px dashed', borderColor: 'warning.main' }}
      >
        <Typography variant="caption" sx={{ fontWeight: 700, color: 'warning.main', mr: 1 }}>
          PROTOTYPE CONTROLS (not part of the product)
        </Typography>
        <Button size="small" color="warning" disabled={!state.plan.planned.length} onClick={() => pass('missed')}>Miss next session</Button>
        <Button size="small" color="warning" disabled={!state.plan.planned.length} onClick={() => pass('done')}>Study next session</Button>
        <Button size="small" color="warning" onClick={startOver}>Start over</Button>
      </Box>

      <Box component="header" sx={{ bgcolor: '#0b0b0b', color: '#fff' }}>
        <Box sx={{ maxWidth: 1100, mx: 'auto', px: { xs: 1, sm: 3 }, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1.5, px: 1 }}>
            <AutoStoriesOutlinedIcon />
            <Typography variant="h2" component="p">Studyline</Typography>
          </Box>
          <Typography variant="body2" sx={{ order: { sm: 3 }, px: 1 }}>Daniel</Typography>
          <Tabs
            value={view}
            onChange={(_, value: string) => go(value)}
            variant="fullWidth"
            textColor="inherit"
            aria-label="Planner sections"
            sx={{ width: { xs: '100%', sm: 'auto' }, '& .MuiTabs-indicator': { bgcolor: '#d3f8d6', height: 3 } }}
          >
            {FRAMES.map((frame) => (
              <Tab key={frame.step} value={frame.step} label={frame.label} sx={{ whiteSpace: 'nowrap', textTransform: 'none', px: { xs: 0.5, sm: 2 }, minWidth: 0, py: 2 }} />
            ))}
          </Tabs>
        </Box>
      </Box>

      <Box component="main" sx={{ maxWidth: 1100, mx: 'auto', px: { xs: 2, sm: 3 }, py: 3 }}>
        {view === 'path' && (
          <PathPage state={state} propose={propose} reminders={reminders.on ? reminders.when : null} onOpenWeek={() => go('week')} />
        )}
        {view === 'week' && (
          <WeekPage state={state} propose={propose} week={week} setWeek={setWeek} reminders={reminders} setReminders={setReminders} onAdjust={() => go('progress')} />
        )}
        {view === 'progress' && (
          <ProgressPage key={state.plan.hours} state={state} propose={propose} onStudied={markStudied} />
        )}

        <Typography variant="caption" component="p" sx={{ mt: 3, color: 'text.secondary' }}>
          Prototype: the app name, start date, session days and times and progress so far are invented. Holidays are not taken into account. No reminders are really sent. Reloading the page starts over.
        </Typography>
      </Box>

      {proposal && (
        <ProposalDialog
          state={state}
          proposal={proposal}
          onCancel={() => setProposal(null)}
          onConfirm={(plan) => {
            setState({ ...state, plan });
            setProposal(null);
            setMessage('Plan updated.');
          }}
        />
      )}
      <Snackbar open={!!message} autoHideDuration={4000} onClose={(_, reason) => reason !== 'clickaway' && setMessage('')} message={message} />
    </Box>
  );
}

export default App;
