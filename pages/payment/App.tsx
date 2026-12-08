import { useEffect, useState } from 'react';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import SearchIcon from '@mui/icons-material/Search';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import visuallyHidden from '@mui/utils/visuallyHidden';
import BillingPage, { type Payment } from './BillingPage';
import { COMPANY, MOMENTS, PEOPLE, type Moment, type Role } from './data';
import DonePage from './DonePage';
import PayPage from './PayPage';
import ProjectPage from './ProjectPage';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/payment/';
const here = () => window.location.search;

const SETTINGS_TABS = ['Plans & billing', 'Profile', 'Members', 'Preferences'];
const NAV = ['Dashboard', 'Projects', 'Team', 'Settings'];

function App() {
  const [search, setSearch] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [role, setRole] = useState<Role>('admin');
  const [moment, setMoment] = useState<Moment>('grace');
  const [payment, setPayment] = useState<Payment | null>(null);
  const [notified, setNotified] = useState(false);
  const [run, setRun] = useState(0);

  const step = new URLSearchParams(search).get('step');
  const employee = role === 'employee';
  // An employee never reaches the billing screens, whatever the web address says.
  const view = employee ? 'project' : step === 'pay' && !payment ? 'pay' : step === 'done' && payment ? 'done' : 'billing';
  const person = PEOPLE[role];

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
  }

  function switchRole(next: Role) {
    setRole(next);
    go('');
  }

  function startOver() {
    setRole('admin');
    setMoment('grace');
    setPayment(null);
    setNotified(false);
    setRun(run + 1);
    go('');
  }

  return (
    <Box sx={{ minHeight: '100vh', p: { xs: 1, sm: 2.5 } }}>
      <Box
        component="aside"
        aria-label="Prototype controls"
        sx={{ maxWidth: 1140, mx: 'auto', mb: 2, display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap', px: 2, py: 1.25, bgcolor: '#fff7df', border: '2px dashed', borderColor: 'warning.main', borderRadius: 4 }}
      >
        <Typography variant="caption" sx={{ fontWeight: 700, color: 'warning.main' }}>
          PROTOTYPE CONTROLS (not part of the product)
        </Typography>
        <TextField select size="small" label="View as" value={role} onChange={(e) => switchRole(e.target.value as Role)} sx={{ minWidth: 250, bgcolor: '#fff' }}>
          {(Object.keys(PEOPLE) as Role[]).map((r) => (
            <MenuItem key={r} value={r}>{PEOPLE[r].title === 'Designer' ? 'Employee' : PEOPLE[r].title} · {PEOPLE[r].first}</MenuItem>
          ))}
        </TextField>
        <TextField select size="small" label="Date and time" value={moment} onChange={(e) => setMoment(e.target.value as Moment)} sx={{ minWidth: 290, bgcolor: '#fff' }}>
          {(Object.keys(MOMENTS) as Moment[]).map((m) => (
            <MenuItem key={m} value={m}>{MOMENTS[m].label}</MenuItem>
          ))}
        </TextField>
        <Button size="small" color="warning" onClick={startOver}>Start over</Button>
      </Box>

      <Box sx={{ maxWidth: 1140, mx: 'auto', bgcolor: 'background.default', borderRadius: { xs: 5, sm: 8 }, p: { xs: 1.5, sm: 2.5 } }}>
        <Box component="header" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: { md: 1 } }}>
            <Avatar sx={{ width: 46, height: 46, bgcolor: 'secondary.main', color: 'secondary.contrastText', fontWeight: 700 }}>{person.first[0]}</Avatar>
            <Box>
              <Typography variant="h1" component="p">Hello, {person.first}</Typography>
              <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>{person.title} · {COMPANY}</Typography>
            </Box>
          </Box>
          {/* Shown for context only: the other sections are outside this exercise. */}
          <Box component="nav" aria-label="Main" sx={{ display: { xs: 'none', md: 'block' } }}>
            <Tabs value={employee ? 'Projects' : 'Settings'}>
              {NAV.map((item) => (
                <Tab key={item} value={item} label={item} disabled={item !== (employee ? 'Projects' : 'Settings')} />
              ))}
            </Tabs>
          </Box>
          <Box aria-hidden sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, flex: { md: 1 } }}>
            <Avatar sx={{ display: { xs: 'none', sm: 'flex' }, bgcolor: 'background.paper', color: 'text.primary' }}><SearchIcon fontSize="small" /></Avatar>
            <Avatar sx={{ bgcolor: 'background.paper', color: 'text.primary' }}>
              <Badge color="error" variant="dot" invisible={!!payment}><NotificationsNoneIcon fontSize="small" /></Badge>
            </Avatar>
          </Box>
        </Box>

        <Box component="main">
          {!employee && (
            <>
              <Typography component="h1" sx={visuallyHidden}>Account settings: plans and billing</Typography>
              <Tabs
                value="Plans & billing"
                variant="scrollable"
                scrollButtons={false}
                aria-label="Account settings"
                sx={{ mb: 2, p: 0.5, bgcolor: '#e9e9e9', borderRadius: 999, width: 'fit-content', maxWidth: '100%', '& .MuiTab-root.Mui-selected': { bgcolor: 'background.paper', color: 'text.primary' } }}
              >
                {/* Only the billing tab belongs to this exercise. It comes first so phones show it. */}
                {SETTINGS_TABS.map((t) => (
                  <Tab key={t} value={t} label={t} disabled={t !== 'Plans & billing'} />
                ))}
              </Tabs>
            </>
          )}

          {/* "key" clears a screen's own memory when you press Start over or switch role. */}
          {view === 'project' ? (
            <ProjectPage key={`${run}-${moment}`} moment={moment} paid={!!payment} notified={notified} onNotify={() => setNotified(true)} />
          ) : view === 'pay' ? (
            <PayPage
              key={`${run}-${role}-${moment}`}
              moment={moment}
              onPaid={() => {
                setPayment({ by: role, at: moment });
                go('?step=done');
              }}
              onBack={() => go('')}
            />
          ) : view === 'done' && payment ? (
            <DonePage payment={payment} onBilling={() => go('')} onEmployee={() => switchRole('employee')} />
          ) : (
            <BillingPage key={`${run}-${role}`} role={role} moment={moment} payment={payment} onPay={() => go('?step=pay')} />
          )}

          <Typography variant="caption" component="p" sx={{ mt: 2.5, px: 1, color: 'text.secondary' }}>
            Prototype assumptions: names and dates are invented. The payment failed on 4 December at 09:00 CET, there is no automatic
            retry, and the monthly billing date stays on the 4th. Reloading the page starts over.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

export default App;
