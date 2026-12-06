import { useState } from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import BookingDialog from './BookingDialog';
import { member, studio } from './classData';
import ConfirmationScreen from './ConfirmationScreen';
import ScheduleScreen from './ScheduleScreen';

const TOP_BAR_HEIGHT = 64;

function App() {
  const [screen, setScreen] = useState<'schedule' | 'confirmation'>('schedule');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [onWaitlist, setOnWaitlist] = useState(false);
  const [yogaBooked, setYogaBooked] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(false);

  function confirmBooking() {
    setYogaBooked(true);
    setBookingOpen(false);
    setScreen('confirmation');
  }

  return (
    <>
      <AppBar
        position="sticky"
        color="transparent"
        elevation={0}
        sx={{ bgcolor: 'background.paper', boxShadow: '0 1px 0 #e0e0e0' }}
      >
        {/* On a phone the top bar wraps: the "signed in" text moves to its own line. */}
        <Toolbar sx={{ minHeight: TOP_BAR_HEIGHT, px: { xs: 2, sm: 4 }, flexWrap: { xs: 'wrap', sm: 'nowrap' }, py: { xs: 1, sm: 0 } }}>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 700 }}>
            {studio.name}
          </Typography>
          <Button color="inherit" onClick={() => setNoticeOpen(true)} sx={{ fontSize: '1rem', fontWeight: 400, minWidth: 0, mr: 0.5 }}>
            My bookings
          </Button>
          <Typography sx={{ width: { xs: '100%', sm: 'auto' }, order: { xs: 3, sm: 0 } }}>
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
              ·{' '}
            </Box>
            Signed in as <strong>{member.name}</strong> · {member.status}
          </Typography>
        </Toolbar>
      </AppBar>
      <Box
        component="main"
        sx={{ minHeight: `calc(100vh - ${TOP_BAR_HEIGHT}px)`, display: 'flex', flexDirection: 'column' }}
      >
        {screen === 'confirmation' ? (
          <ConfirmationScreen onBack={() => setScreen('schedule')} />
        ) : (
          <Box sx={{ px: { xs: 2, sm: 4 } }}>
            <ScheduleScreen
              onWaitlist={onWaitlist}
              yogaBooked={yogaBooked}
              onToggleWaitlist={() => setOnWaitlist(!onWaitlist)}
              onBookYoga={() => setBookingOpen(true)}
            />
          </Box>
        )}
      </Box>
      <BookingDialog open={bookingOpen} onClose={() => setBookingOpen(false)} onConfirm={confirmBooking} />
      <Snackbar
        open={noticeOpen}
        autoHideDuration={4000}
        onClose={() => setNoticeOpen(false)}
        message="My bookings is not working in this prototype."
      />
    </>
  );
}

export default App;
