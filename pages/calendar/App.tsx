import { useEffect, useState } from 'react';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined';
import RuleRoundedIcon from '@mui/icons-material/RuleRounded';
import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import CalendarPage from './CalendarPage';
import { EXAMPLE, loadSent, saveSent } from './data';
import type { Choices } from './data';
import DonePage from './DonePage';
import ResolvePage from './ResolvePage';
import SideRail from './SideRail';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/calendar/';
const here = () => window.location.search;

// The plain address always starts the demo again. The other frames pick up what was sent.
function restore() {
  if (here()) return loadSent();
  saveSent(null);
  return null;
}

// Assumed date: the scenario does not give one.
const dayName = (offset: number) =>
  new Date(2026, 11, 8 + offset).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });

const TITLES = { calendar: 'Calendar Invitations', resolve: 'Resolve Conflicts', done: 'Your Updated Day' };

function App() {
  const [search, setSearch] = useState(here);
  const [sent, setSent] = useState<Choices | null>(restore);
  const [choices, setChoices] = useState<Choices>(() => sent ?? {});
  const [offset, setOffset] = useState(0);

  const step = new URLSearchParams(search).get('step');
  const view = step === 'resolve' ? 'resolve' : step === 'done' || sent ? 'done' : 'calendar';

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => setSearch(here());
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  function go(query: string) {
    window.history.pushState(null, '', HOME + query);
    setSearch(query);
    setOffset(0);
  }

  const otherDay = view !== 'resolve' && offset !== 0;

  const nav = [
    // Once replies are sent, the calendar is the updated one.
    { label: 'Calendar', icon: <DashboardRoundedIcon />, selected: view === 'calendar', to: sent ? '?step=done' : '' },
    { label: 'Resolve', icon: <RuleRoundedIcon />, selected: view === 'resolve', to: '?step=resolve' },
    { label: 'Responses', icon: <MarkEmailReadOutlinedIcon />, selected: view === 'done', to: '?step=done' },
  ];

  return (
    <Box sx={{ minHeight: '100vh', p: { xs: 0, md: 3 } }}>
      <Paper
        elevation={0}
        sx={{
          maxWidth: 1360,
          mx: 'auto',
          borderRadius: { xs: 0, md: 4 },
          p: { xs: 1.5, sm: 2.5 },
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '152px minmax(0, 1fr)', lg: '152px minmax(0, 1fr) 216px' },
          gap: { xs: 1.5, md: 2.5 },
          alignItems: 'start',
        }}
      >
        <Box component="nav" aria-label="Pages" sx={{ pt: { md: 9 } }}>
          <List sx={{ display: 'flex', flexDirection: { xs: 'row', md: 'column' }, gap: 0.5, p: 0 }}>
            {nav.map((item) => (
              <ListItemButton
                key={item.label}
                selected={item.selected}
                aria-current={item.selected ? 'page' : undefined}
                onClick={() => go(item.to)}
                sx={{ flex: { xs: 1, md: 'none' }, flexDirection: { xs: 'column', sm: 'row' }, justifyContent: { xs: 'center', md: 'flex-start' }, px: 1, py: 1.25 }}
              >
                <ListItemIcon sx={{ minWidth: 0, mr: { sm: 1.25 }, color: item.selected ? 'primary.main' : 'text.secondary' }}>{item.icon}</ListItemIcon>
                <ListItemText
                  primary={item.label}
                  slotProps={{ primary: { sx: { fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase' } } }}
                  sx={{ flex: 'none', m: 0 }}
                />
              </ListItemButton>
            ))}
          </List>
        </Box>

        <Box component="main" sx={{ minWidth: 0 }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 2 }}>
            <Breadcrumbs separator=">" sx={{ fontSize: 12 }}>
              <Typography variant="body2">Calendar</Typography>
              <Typography variant="body2" color="text.primary">{offset === 0 ? 'Today' : 'Another day'}</Typography>
            </Breadcrumbs>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {view !== 'resolve' && (
                <IconButton size="small" aria-label="Previous day" onClick={() => setOffset(offset - 1)}><ChevronLeftIcon /></IconButton>
              )}
              <Typography variant="body2" sx={{ fontWeight: 700, mx: 0.5 }}>{dayName(offset)}</Typography>
              {view !== 'resolve' && (
                <IconButton size="small" aria-label="Next day" onClick={() => setOffset(offset + 1)}><ChevronRightIcon /></IconButton>
              )}
            </Box>
          </Box>

          <Typography variant="h1">{TITLES[view]}</Typography>
          <Breadcrumbs separator="/" sx={{ mb: 2, mt: 0.5 }}>
            {['Daniel', 'Project manager', 'Dayplan'].map((text) => (
              <Typography key={text} variant="caption" color="text.primary">{text}</Typography>
            ))}
          </Breadcrumbs>

        {otherDay ? (
          <Card sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="body1" sx={{ mb: 2 }}>This prototype has no sample events for {dayName(offset)}.</Typography>
            <Button variant="contained" onClick={() => setOffset(0)}>Back to {dayName(0)}</Button>
          </Card>
        ) : view === 'resolve' ? (
          <ResolvePage
            choices={choices}
            sentBefore={!!sent}
            onChoices={setChoices}
            onSend={() => {
              setSent(choices);
              saveSent(choices);
              go('?step=done');
            }}
            onBack={() => go('')}
          />
        ) : view === 'done' ? (
          <DonePage
            sent={sent ?? EXAMPLE}
            example={!sent}
            onChange={() => go('?step=resolve')}
            onRestart={() => {
              setSent(null);
              setChoices({});
              saveSent(null);
              go('');
            }}
          />
        ) : (
          <CalendarPage onResolve={() => go('?step=resolve')} />
        )}

          <Typography variant="caption" component="p" sx={{ mt: 2, color: 'text.secondary' }}>
            Prototype assumptions: the date, organisers, colleagues, everyone’s availability and a free afternoon are invented.
            Attendee numbers are taken to include Daniel; none was given for Design feedback. Opening the page without “?step=…” starts over.
          </Typography>
        </Box>

        <Box component="aside" aria-label="Your day" sx={{ gridColumn: { md: '2', lg: 'auto' } }}>
          <SideRail />
        </Box>
      </Paper>
    </Box>
  );
}

export default App;
