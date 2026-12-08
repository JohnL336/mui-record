import { useEffect, useState } from 'react';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MapOutlinedIcon from '@mui/icons-material/MapOutlined';
import TimelineIcon from '@mui/icons-material/Timeline';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import {
  blocked, INFO, KINDS, RECORDS, SLOTS, stepsFor, timeOf,
  type Appts, type HealthRecord, type Kind, type Picks, type Plan, type Provider, type SlotId, type Stage,
} from './data';
import { ChangeDialog, UploadDialog } from './dialogs';
import OverviewPage from './OverviewPage';
import SchedulePage from './SchedulePage';
import SharingPage from './SharingPage';
import TimelinePage from './TimelinePage';
import { tint } from './appointmentsTheme';

// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/appointments/';
const PAGES = [
  { value: 'overview', label: 'Plan', short: 'Plan', query: '', Icon: MapOutlinedIcon },
  { value: 'schedule', label: 'Choose times', short: 'Times', query: '?step=schedule', Icon: CalendarMonthOutlinedIcon },
  { value: 'sharing', label: 'Record sharing', short: 'Sharing', query: '?step=sharing', Icon: LockOutlinedIcon },
  { value: 'timeline', label: 'Timeline', short: 'Timeline', query: '?step=timeline', Icon: TimelineIcon },
];

// "mode" says what happens after a time is taken: a first booking carries on with the others,
// a change stops there.
type Queue = { mode: 'book' | 'change'; steps: { kind: Kind; slot: SlotId }[] };
type State = {
  picks: Picks;
  cleared: string;
  appts: Appts;
  queue: Queue | null;
  taken: SlotId[];
  fail: Kind | 'none';
  stage: Stage;
  shared: string[];
  uploads: HealthRecord[];
  reminders: Record<Kind, boolean>;
  askedLab: boolean;
  keptTime: boolean;
};

const START: State = {
  picks: {},
  cleared: '',
  appts: { blood: {}, ultrasound: {}, specialist: {} },
  queue: null,
  taken: [],
  fail: 'none',
  stage: 'before',
  shared: [],
  uploads: [],
  reminders: { blood: true, ultrasound: true, specialist: true },
  askedLab: false,
  keptTime: false,
};

// One provider answers.
function answer(state: State): State {
  const { queue } = state;
  if (!queue) return state;
  const [step, ...rest] = queue.steps;
  const appts = { ...state.appts };
  let { taken, fail } = state;
  let remaining = rest;
  if (fail === step.kind) {
    appts[step.kind] = { ...appts[step.kind], ask: { slot: step.slot, state: 'failed' } };
    taken = [...taken, step.slot];
    fail = 'none';
    if (queue.mode === 'change') {
      rest.forEach((s) => (appts[s.kind] = { ...appts[s.kind], ask: { slot: s.slot, state: 'held' } }));
      remaining = [];
    }
  } else {
    appts[step.kind] = { booked: step.slot };
  }
  // The specialist is only asked once both examinations are confirmed.
  const next = remaining[0];
  if (next?.kind === 'specialist' && !appts.specialist.booked && !(appts.blood.booked && appts.ultrasound.booked)) {
    appts.specialist = { ask: { slot: next.slot, state: 'held' } };
    remaining = remaining.slice(1);
  } else if (next) {
    appts[next.kind] = { ...appts[next.kind], ask: { slot: next.slot, state: 'requesting' } };
  }
  return { ...state, appts, taken, fail, queue: remaining.length ? { ...queue, steps: remaining } : null };
}

function send(state: State, plan: Plan, mode: Queue['mode']): State {
  const steps = stepsFor(plan, state.appts);
  const appts = { ...state.appts };
  KINDS.forEach((kind) => {
    const index = steps.findIndex((s) => s.kind === kind);
    // Anything not being changed forgets older, unsuccessful requests.
    appts[kind] = {
      booked: appts[kind].booked,
      ask: index < 0 ? undefined : { slot: steps[index].slot, state: index === 0 ? 'requesting' : 'held' },
    };
  });
  return { ...state, appts, queue: steps.length ? { mode, steps } : null, keptTime: false };
}

function App() {
  const [search, setSearch] = useState(() => window.location.search);
  // Everything below is forgotten when the page is reloaded.
  const [state, setState] = useState<State>(START);
  const [provider, setProvider] = useState<Provider>('specialist');
  const [changing, setChanging] = useState<Kind | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  const wide = useMediaQuery(useTheme().breakpoints.up('md'));
  const step = new URLSearchParams(search).get('step');
  const view = PAGES.some((p) => p.value === step) ? step! : 'overview';
  const { appts, queue, stage } = state;
  const requested = KINDS.some((k) => appts[k].booked || appts[k].ask);
  const canPass = !!appts.blood.booked && !!appts.ultrasound.booked && !queue;
  const records = [...RECORDS, ...state.uploads];

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => {
      setSearch(window.location.search);
      setChanging(null);
      setUploading(false);
    };
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [search]);

  // Providers answer one after another.
  useEffect(() => {
    if (!queue) return;
    const timer = window.setTimeout(() => setState(answer), 1500);
    return () => window.clearTimeout(timer);
  }, [queue]);

  function go(query: string) {
    window.history.pushState(null, '', HOME + query);
    setSearch(query);
    setMessage('');
  }
  const set = (change: Partial<State>) => setState((s) => ({ ...s, ...change }));

  // Choosing an earlier appointment can make a later choice impossible; say so.
  function pick(id: SlotId) {
    const picks: Picks = { ...state.picks, [SLOTS[id].kind]: id };
    const removed: string[] = [];
    (['ultrasound', 'specialist'] as const).forEach((kind) => {
      const chosen = picks[kind];
      if (chosen && blocked(chosen, picks)) {
        removed.push(`${INFO[kind].short} (${timeOf(chosen)})`);
        delete picks[kind];
      }
    });
    set({ picks, cleared: removed.length ? `Your new choice removed: ${removed.join(' and ')}. Please choose again.` : '' });
  }

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <Box
        component="aside"
        aria-label="Prototype controls"
        sx={{ display: 'flex', columnGap: 3, rowGap: 1, alignItems: 'center', flexWrap: 'wrap', px: 2, py: 1, bgcolor: '#fff7df', borderBottom: '2px dashed', borderColor: 'warning.main' }}
      >
        <Typography variant="caption" sx={{ fontWeight: 700, color: 'warning.main' }}>
          PROTOTYPE CONTROLS (not part of the product)
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', columnGap: 1, rowGap: 0.5, flexWrap: 'wrap' }}>
          <Typography variant="body2">Next time that gets taken</Typography>
          <ToggleButtonGroup size="small" exclusive value={state.fail} onChange={(_, fail: State['fail'] | null) => fail && set({ fail })} aria-label="Next time that gets taken">
            {(['none', 'blood', 'ultrasound', 'specialist'] as const).map((v) => (
              <ToggleButton key={v} value={v} sx={{ py: 0.25, px: 1, textTransform: 'capitalize' }}>{v}</ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', columnGap: 1, rowGap: 0.5, flexWrap: 'wrap' }}>
          <Typography variant="body2">Skip ahead in time</Typography>
          <ToggleButtonGroup
            size="small"
            exclusive
            value={stage}
            disabled={!canPass}
            onChange={(_, next: Stage | null) => next && set({ stage: next, askedLab: false, keptTime: false })}
            aria-label="Skip ahead in time"
          >
            <ToggleButton value="before" sx={{ py: 0.25, px: 1, textTransform: 'none' }}>Before</ToggleButton>
            <ToggleButton value="late" sx={{ py: 0.25, px: 1, textTransform: 'none' }}>Result late</ToggleButton>
            <ToggleButton value="arrived" sx={{ py: 0.25, px: 1, textTransform: 'none' }}>Results in</ToggleButton>
          </ToggleButtonGroup>
          {!canPass && <Typography variant="caption">(after both tests are confirmed)</Typography>}
        </Box>
        <Button
          size="small"
          color="warning"
          onClick={() => {
            setState(START);
            setProvider('specialist');
            go('');
          }}
        >
          Start over
        </Button>
      </Box>

      <Box sx={{ p: { md: 3 } }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, alignItems: 'stretch', maxWidth: 1360, mx: 'auto', bgcolor: 'background.default', borderRadius: { md: '32px' }, minHeight: { xs: '100vh', md: 'calc(100vh - 100px)' } }}>
          <Box component="header" sx={{ width: { md: 240 }, flexShrink: 0, px: { xs: 1, md: 2.5 }, pt: { xs: 1.5, md: 3.5 }, pb: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, px: 1, mb: { xs: 1.5, md: 5 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Avatar aria-hidden sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                  <LocalHospitalIcon sx={{ fontSize: 20 }} />
                </Avatar>
                <Typography component="p" sx={{ fontSize: 22, fontWeight: 600 }}>My care plan</Typography>
              </Box>
              <Avatar sx={{ display: { md: 'none' }, width: 36, height: 36, fontSize: 16, bgcolor: tint.teal, color: 'text.primary' }} aria-label="Signed in as Sofia">S</Avatar>
            </Box>
            <Typography variant="caption" component="p" sx={{ display: { xs: 'none', md: 'block' }, px: 1, mb: 1.5, fontWeight: 700, letterSpacing: '0.06em' }}>
              MAIN MENU
            </Typography>
            <Tabs
              component="nav"
              orientation={wide ? 'vertical' : 'horizontal'}
              variant={wide ? 'standard' : 'fullWidth'}
              value={view}
              aria-label="Pages"
              sx={{ minHeight: 0, '& .MuiTabs-indicator': { display: 'none' }, '& .MuiTabs-list': { gap: { md: 0.75 } } }}
            >
              {PAGES.map((p) => (
                <Tab
                  key={p.value}
                  value={p.value}
                  label={wide ? p.label : p.short}
                  icon={wide ? (
                    <Avatar aria-hidden sx={{ width: 36, height: 36, bgcolor: p.value === view ? 'rgba(255,255,255,0.14)' : tint.mist, color: 'inherit' }}>
                      <p.Icon sx={{ fontSize: 19 }} />
                    </Avatar>
                  ) : undefined}
                  iconPosition="start"
                  onClick={() => go(p.query)}
                  sx={{
                    justifyContent: { xs: 'center', md: 'flex-start' }, gap: 0.5, whiteSpace: 'nowrap', minWidth: 0, minHeight: { xs: 40, md: 48 },
                    maxWidth: 'none', borderRadius: 999, px: { xs: 0.5, md: 0.75 }, py: 0.5, fontSize: 15.5, color: 'text.primary',
                    '&.Mui-selected': { bgcolor: 'primary.main', color: 'primary.contrastText' },
                    '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'info.main' },
                  }}
                />
              ))}
            </Tabs>
          </Box>

          <Box component="main" sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ maxWidth: 1000, mx: 'auto', px: { xs: 2, sm: 3 }, pt: { xs: 2, md: 3.5 }, pb: 3 }}>
              <Box sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: 'flex-end', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Avatar aria-hidden sx={{ width: 42, height: 42, bgcolor: tint.teal, color: 'text.primary' }}>S</Avatar>
                <Box>
                  <Typography sx={{ fontSize: 18, fontWeight: 600, lineHeight: 1.2 }}>Sofia</Typography>
                  <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>Signed in</Typography>
                </Box>
              </Box>
            {view === 'overview' && (
              <OverviewPage
                requested={requested}
                onUse={(plan) => {
                  set({ picks: plan, cleared: '' });
                  go('?step=schedule');
                }}
                onChoose={() => {
                  set({ picks: {}, cleared: '' });
                  go('?step=schedule');
                }}
                onTimeline={() => go('?step=timeline')}
              />
            )}
            {view === 'schedule' && (
              <SchedulePage
                picks={state.picks}
                cleared={state.cleared}
                requested={requested}
                onPick={pick}
                onRequest={(plan) => {
                  setState((s) => send(s, plan, 'book'));
                  go('?step=timeline');
                }}
                onTimeline={() => go('?step=timeline')}
              />
            )}
            {view === 'sharing' && (
              <SharingPage
                records={records}
                shared={state.shared}
                provider={provider}
                appts={appts}
                stage={stage}
                onProvider={setProvider}
                onShare={(keys, on) => {
                  set({ shared: on ? [...new Set([...state.shared, ...keys])] : state.shared.filter((k) => !keys.includes(k)) });
                  setMessage(on ? 'Sharing turned on.' : 'Sharing turned off.');
                }}
                onUpload={() => setUploading(true)}
              />
            )}
            {view === 'timeline' && (
              <TimelinePage
                appts={appts}
                stage={stage}
                shared={state.shared}
                uploads={state.uploads.length}
                reminders={state.reminders}
                busy={!!queue}
                askedLab={state.askedLab}
                keptTime={state.keptTime}
                onChange={setChanging}
                onReminder={(kind, on) => set({ reminders: { ...state.reminders, [kind]: on } })}
                onSharing={() => {
                  setProvider('specialist');
                  go('?step=sharing');
                }}
                onUpload={() => setUploading(true)}
                onAskLab={() => {
                  set({ askedLab: true });
                  setMessage('Message sent to Northgate Lab. No reply yet.');
                }}
                onKeep={() => set({ keptTime: true })}
                onPlan={() => go('')}
              />
            )}

            <Typography variant="caption" component="p" sx={{ mt: 3, color: 'text.secondary' }}>
              Prototype: providers, doctors and records are invented. Nothing is really booked, sent or uploaded, and this is not medical advice. Reloading starts over.
            </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {changing && (
        <ChangeDialog
          kind={changing}
          appts={appts}
          taken={state.taken}
          stage={stage}
          onClose={() => setChanging(null)}
          onSend={(plan) => {
            setState((s) => send(s, plan, 'change'));
            setChanging(null);
          }}
        />
      )}
      {uploading && (
        <UploadDialog
          onClose={() => setUploading(false)}
          onSave={(kind, from) => {
            const name = kind === 'blood' ? 'Outside blood test result' : 'Outside ultrasound report';
            set({ uploads: [...state.uploads, { id: `upload-${state.uploads.length}`, name, from, uploaded: true }] });
            setUploading(false);
            setMessage('Uploaded. Not shared with anyone yet.');
          }}
        />
      )}

      <Snackbar open={!!message} autoHideDuration={4000} onClose={() => setMessage('')} message={message} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} />
    </Box>
  );
}

export default App;
