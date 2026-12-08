import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { CHANGE_FEE, CURRENT_RETURN, euro, REFERENCE, type Option } from './data';
import { FlightList, FlightRow, LockedOutbound } from './parts';

// Frame 1: the booking as it is now.
export default function BookingPage({ changedTo, onChange }: { changedTo: Option | null; onChange: () => void }) {
  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 1, flexWrap: 'wrap' }}>
        <Typography variant="h1">Your trip to Berlin</Typography>
        <Typography variant="overline" sx={{ color: 'text.secondary' }}>Booking {REFERENCE}</Typography>
      </Box>

      <FlightList>
        <LockedOutbound />
        <FlightRow
          heading="Return"
          flight={changedTo ?? CURRENT_RETURN}
          badge={<Chip size="small" color="success" variant="outlined" label={changedTo ? 'Changed · confirmed' : 'Confirmed'} />}
          side={!changedTo && <Button variant="contained" color="secondary" onClick={onChange}>Change return flight</Button>}
        >
          {changedTo ? (
            <Alert severity="success" sx={{ mt: 2 }}>
              This replaces your earlier return on {CURRENT_RETURN.date} at {CURRENT_RETURN.departs}.
            </Alert>
          ) : (
            <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary' }}>
              Date change allowed: {euro(CHANGE_FEE)} fee, plus any fare difference.
            </Typography>
          )}
        </FlightRow>
      </FlightList>
    </Box>
  );
}
