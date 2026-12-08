import { useEffect, useRef, useState } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CircularProgress from '@mui/material/CircularProgress';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { COMPANY, DEADLINE, NEXT_BILLING, PEOPLE, PRICE, SEATS, TEST_CARDS, type Moment, type TestCardId } from './data';
import { Line } from './parts';

const locked = { htmlInput: { readOnly: true } };

function PayPage({ moment, onPaid, onBack }: { moment: Moment; onPaid: () => void; onBack: () => void }) {
  const [card, setCard] = useState<TestCardId>('declined');
  const [busy, setBusy] = useState(false);
  const [declined, setDeclined] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  // Leaving the page cancels a payment that is still "processing".
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function pay() {
    setBusy(true);
    setDeclined(false);
    timer.current = window.setTimeout(() => {
      setBusy(false);
      if (card === 'works') onPaid();
      else setDeclined(true);
    }, 1200);
  }

  function choose(next: TestCardId) {
    setCard(next);
    setDeclined(false);
  }

  const chosen = TEST_CARDS[card];

  return (
    <>
      <Button startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ mb: 1.5, bgcolor: 'background.paper' }}>Back to billing</Button>
      <Typography variant="h2" sx={{ mb: 0.5 }}>Update payment method</Typography>
      <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
        Replaces the expired card ending 9999 and pays the failed invoice in one step.
      </Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.4fr 1fr' }, gap: 2, alignItems: 'start' }}>
        <Card sx={{ p: { xs: 2.25, sm: 3 } }}>
          {declined && (
            <Alert severity="error" role="alert" sx={{ mb: 2 }}>
              <AlertTitle>The card was declined. Nothing was charged.</AlertTitle>
              <Typography variant="body2">
                The old card is still on file and the invoice is still unpaid.{' '}
                {moment === 'grace'
                  ? `The deadline has not changed: ${DEADLINE}.`
                  : 'Editing and exporting stay suspended until a payment goes through.'}{' '}
                Try another card, or ask the card’s bank why it was refused.
              </Typography>
              <Button color="error" variant="outlined" size="small" onClick={() => choose('works')} sx={{ mt: 1 }}>
                Use the working test card
              </Button>
            </Alert>
          )}

          <FormControl disabled={busy} sx={{ mb: 2, p: 1.5, border: '2px dashed', borderColor: 'warning.main', borderRadius: 4, width: '100%' }}>
            <FormLabel id="test-card" sx={{ fontSize: 12, fontWeight: 700, color: 'warning.main' }}>
              PROTOTYPE CONTROL: choose a made-up card
            </FormLabel>
            <RadioGroup aria-labelledby="test-card" value={card} onChange={(e) => choose(e.target.value as TestCardId)}>
              <FormControlLabel value="declined" control={<Radio size="small" />} label={TEST_CARDS.declined.label} />
              <FormControlLabel value="works" control={<Radio size="small" />} label={TEST_CARDS.works.label} />
            </RadioGroup>
          </FormControl>

          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
            <TextField label="Name on card" value={COMPANY} size="small" slotProps={locked} sx={{ gridColumn: '1 / -1' }} />
            <TextField label="Card number" value={chosen.number} size="small" slotProps={locked} sx={{ gridColumn: '1 / -1' }} />
            <TextField label="Expiry (MM/YY)" value={chosen.expiry} size="small" slotProps={locked} />
            <TextField label="Security code" value={chosen.code} size="small" slotProps={locked} />
          </Box>
          <Typography variant="caption" component="p" sx={{ mt: 1, color: 'text.secondary' }}>
            Fields are filled in and locked. Never enter a real card. Nothing is sent or stored.
          </Typography>
        </Card>

        <Card sx={{ p: { xs: 2.25, sm: 3 }, bgcolor: 'secondary.main', color: 'secondary.contrastText' }}>
          <Typography variant="body2">Charged today</Typography>
          <Typography variant="h4" component="p" sx={{ mb: 2 }}>{PRICE}</Typography>
          <Line label="Invoice" value="4 Dec 2026 – 3 Jan 2027" />
          <Line label="Plan (unchanged)" value={`Team · ${SEATS} people`} />
          <Line label="Next charge" value={`${PRICE} on ${NEXT_BILLING}`} />
          <Button
            variant="contained"
            fullWidth
            disabled={busy}
            onClick={pay}
            startIcon={busy ? <CircularProgress size={16} color="inherit" /> : undefined}
            sx={{ mt: 2 }}
          >
            {busy ? 'Processing…' : `Pay ${PRICE} and save card`}
          </Button>
          <Typography variant="caption" component="p" sx={{ mt: 1.5 }}>
            The new card is saved only if the payment succeeds. {PEOPLE.owner.first}, the account owner, does not need to approve it.
          </Typography>
        </Card>
      </Box>
    </>
  );
}

export default PayPage;
