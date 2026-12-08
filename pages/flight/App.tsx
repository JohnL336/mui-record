import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import BookingPage from './BookingPage';
import ChoosePage from './ChoosePage';
import { CURRENT_RETURN, euro, OPTIONS, totalFor, type OptionId } from './data';
import ReviewPage from './ReviewPage';
import RoutePanel from './RoutePanel';
import Sidebar from './Sidebar';
import TripBar from './TripBar';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/flight/';
const here = () => window.location.search;

function App() {
  const [search, setSearch] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [changedId, setChangedId] = useState<OptionId | null>(null);
  const [unavailable, setUnavailable] = useState<OptionId[]>([]);
  const [soldOut, setSoldOut] = useState<OptionId | null>(null); // opens the "no longer available" message
  const [simulate, setSimulate] = useState(false);

  const params = new URLSearchParams(search);
  const step = params.get('step');
  const picked = OPTIONS.find((o) => o.id === params.get('flight'));
  const changedTo = OPTIONS.find((o) => o.id === changedId) ?? null;

  // Only one change can be made, and a sold-out flight cannot be reviewed again.
  // (The review screen stays behind the message while the message is open.)
  const canReview = picked && (!unavailable.includes(picked.id) || soldOut === picked.id);
  const view = changedTo
    ? step === 'review' && picked?.id === changedTo.id ? 'review' : 'booking'
    : step === 'review' && canReview ? 'review'
      : step === 'choose' || step === 'review' ? 'choose'
        : 'booking';

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => {
      setSearch(here());
      setSoldOut(null);
    };
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view, changedId]);

  function go(query: string) {
    window.history.pushState(null, '', HOME + query);
    setSearch(query);
    setSoldOut(null);
  }

  function confirm(id: OptionId) {
    if (simulate) {
      // The booking is left exactly as it was: nothing is saved or charged.
      setUnavailable([...unavailable, id]);
      setSoldOut(id);
      setSimulate(false);
    } else {
      // Same screen, now showing the confirmed state.
      setChangedId(id);
    }
  }

  function startOver() {
    setChangedId(null);
    setUnavailable([]);
    setSimulate(false);
    go('');
  }

  const lost = OPTIONS.find((o) => o.id === soldOut);
  const remaining = OPTIONS.find((o) => !unavailable.includes(o.id));
  const activeStep = changedTo ? 3 : { booking: 0, choose: 1, review: 2 }[view];

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <Box
        component="aside"
        aria-label="Prototype controls"
        sx={{ display: 'flex', columnGap: 2, alignItems: 'center', flexWrap: 'wrap', px: 2, py: 1, bgcolor: '#fff7df', borderBottom: '2px dashed', borderColor: 'warning.main' }}
      >
        <Typography variant="caption" sx={{ fontWeight: 700, color: 'warning.main' }}>
          PROTOTYPE CONTROLS (not part of the product)
        </Typography>
        <FormControlLabel
          control={<Switch size="small" color="warning" checked={simulate} onChange={(e) => setSimulate(e.target.checked)} />}
          label={<Typography variant="body2">Fare sells out when I press Confirm</Typography>}
          sx={{ mr: 0, gap: 0.5 }}
        />
        <Button size="small" color="warning" onClick={startOver}>Start over</Button>
      </Box>

      {/* Wide screens: menu on the left. Narrow screens: menu as a bar on top. */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' } }}>
        <Sidebar />
        <Box component="main" sx={{ flex: 1, minWidth: 0, p: { xs: 1.5, sm: 3 } }}>
          <Box sx={{ maxWidth: 1040, mx: 'auto', display: 'grid', gap: 3, gridTemplateColumns: 'minmax(0, 1fr)' }}>
            <TripBar activeStep={activeStep} changedTo={changedTo} />

            <Box sx={{ display: 'grid', gap: 2.5, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) 264px' } }}>
              <Box sx={{ minWidth: 0 }}>
                {view === 'booking' && <BookingPage changedTo={changedTo} onChange={() => go('?step=choose')} />}
                {view === 'choose' && (
                  <ChoosePage unavailable={unavailable} onPick={(id) => go(`?step=review&flight=${id}`)} onBack={() => go('')} />
                )}
                {view === 'review' && picked && (
                  <ReviewPage key={picked.id} option={picked} done={!!changedTo} onBooking={() => go('')} onConfirm={() => confirm(picked.id)} onBack={() => go('?step=choose')} onCancel={() => go('')} />
                )}
              </Box>
              <RoutePanel flight={view === 'review' && picked ? picked : changedTo ?? CURRENT_RETURN} changed={!!changedTo} unavailable={unavailable} />
            </Box>

            <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
              Prototype: flight numbers, arrival times, booking reference and payment card are invented. Times are local. No real booking or payment is made. Reloading the page starts over. The side menu is for looks only.
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* The message is removed the moment it is answered, so it never lingers over the next flight. */}
      {lost && (
        <Dialog open onClose={() => go('?step=choose')} aria-labelledby="sold-out-title">
          <DialogTitle id="sold-out-title">
            {remaining ? `The ${lost.departs} fare is no longer available` : 'No 17 March flight is available now'}
          </DialogTitle>
          <DialogContent>
            {!remaining && (
              <Typography sx={{ mb: 1.5 }}>The {lost.departs} fare has now sold out too, so both new options are gone.</Typography>
            )}
            <Typography sx={{ mb: 1.5 }}>
              <b>Your booking has not changed and you have not been charged.</b> Your return is still {CURRENT_RETURN.date} at {CURRENT_RETURN.departs}.
            </Typography>
            <Typography>
              {remaining
                ? `Still available: ${remaining.date} at ${remaining.departs}, ${euro(totalFor(remaining))} in total. You can review it before deciding.`
                : 'There is nothing else to choose for 17 March. You do not need to do anything to keep your current flight.'}
            </Typography>
          </DialogContent>
          <DialogActions disableSpacing sx={{ px: 3, pb: 2, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' }, alignItems: { xs: 'stretch', sm: 'center' } }}>
            {remaining ? (
              <>
                <Button onClick={() => go('')}>Keep my current flight</Button>
                <Button variant="contained" color="secondary" onClick={() => go(`?step=review&flight=${remaining.id}`)}>
                  Review {remaining.departs} flight
                </Button>
              </>
            ) : (
              <Button variant="contained" color="secondary" onClick={() => go('')}>Keep my 18 March flight</Button>
            )}
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
}

export default App;
