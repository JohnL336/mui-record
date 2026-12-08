import { useState } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import Typography from '@mui/material/Typography';
import { CARD, CURRENT_RETURN, euro, REFERENCE, totalFor, type Option } from './data';
import { FlightList, FlightRow, Included, LockedOutbound, PriceBreakdown } from './parts';

// Frame 3: old and new side by side, the price, and the confirm button.
// After confirming, the same screen turns into the success state ("done").
export default function ReviewPage({ option, done, onConfirm, onBack, onCancel, onBooking }: {
  option: Option;
  done: boolean;
  onBooking: () => void;
  onConfirm: () => void;
  onBack: () => void;
  onCancel: () => void;
}) {
  const [agreed, setAgreed] = useState(false);
  const [missed, setMissed] = useState(false);
  const error = missed && !agreed;

  function confirm() {
    if (agreed) onConfirm();
    else setMissed(true);
  }

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      {done ? (
        <Alert severity="success">
          <AlertTitle>Your return flight is changed</AlertTitle>
          You now fly Berlin to Lisbon on {option.date} at {option.departs}. {euro(totalFor(option))} was charged to {CARD}. Your booking reference is still {REFERENCE}.
        </Alert>
      ) : (
        <Box>
          <Button startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ ml: -1.5 }}>Other options</Button>
          <Typography variant="h1">Review your change</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Nothing has changed yet. Your current return stays booked until you press “Confirm and pay”.
          </Typography>
        </Box>
      )}

      <FlightList>
        <FlightRow heading={done ? 'Previous return (replaced)' : 'Current return (to be replaced)'} flight={CURRENT_RETURN} muted />
        <FlightRow heading={done ? 'New return (confirmed)' : 'New return (proposed)'} flight={option} highlight />
        <LockedOutbound />
      </FlightList>

      <Card sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Typography variant="h2" sx={{ mb: 1 }}>Stays the same</Typography>
        <Included />
      </Card>

      <Card sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Typography variant="h2" sx={{ mb: 1 }}>{done ? 'Receipt' : 'Price of this change'}</Typography>
        <PriceBreakdown option={option} totalLabel={done ? 'Total paid' : 'Total to pay now'} />
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1, mb: 1.5 }}>{done ? 'Charged to' : 'Paid with'} {CARD}.</Typography>

        {done ? (
          <Button variant="contained" color="secondary" onClick={onBooking} sx={{ width: { xs: '100%', sm: 'auto' } }}>View my booking</Button>
        ) : (
          <>
            <FormControl error={error}>
              <FormControlLabel
                control={<Checkbox checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />}
                label={`Replace my 18 March ${CURRENT_RETURN.departs} flight with the 17 March ${option.departs} flight.`}
              />
              {error && <FormHelperText>Tick this box to confirm the change.</FormHelperText>}
            </FormControl>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 2, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
              <Button onClick={onCancel}>Keep my current flight</Button>
              <Button variant="contained" color="secondary" size="large" onClick={confirm}>Confirm and pay {euro(totalFor(option))}</Button>
            </Box>
          </>
        )}
      </Card>
    </Box>
  );
}
