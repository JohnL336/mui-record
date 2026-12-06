import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Container from '@mui/material/Container';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import NativeSelect from '@mui/material/NativeSelect';
import OutlinedInput from '@mui/material/OutlinedInput';
import Typography from '@mui/material/Typography';
import ReviewDialog from './ReviewDialog';
import { calculateSplit, money, tipOptions, type TipPayer } from './split';
import SplitTable from './SplitTable';

// A field with its label above it.
const fieldStyle = { gap: '6px' };

function App() {
  const [bill, setBill] = useState('80');
  const [tip, setTip] = useState('16');
  const [payer, setPayer] = useState<TipPayer>('Sam');
  const [reviewing, setReviewing] = useState(false);
  const [savedTotal, setSavedTotal] = useState<number | null>(null);

  const split = calculateSplit(bill, tip, payer);

  // Any change to a value hides the "saved" message.
  function change<T>(setValue: (value: T) => void, value: T) {
    setValue(value);
    setSavedTotal(null);
  }

  return (
    <Container
      component="main"
      maxWidth={false}
      sx={{ maxWidth: 1164, p: { xs: 4 }, display: 'flex', flexDirection: 'column', gap: '20px' }}
    >
      <Box component="header">
        <Typography variant="h1">Split a dinner bill</Typography>
        <Typography sx={{ color: 'text.secondary' }}>Group: Sam, Maya, Leo and Nina</Typography>
      </Box>

      {savedTotal !== null && (
        <Alert severity="success" icon={false}>
          Split saved. Total recorded: {money(savedTotal)}.
        </Alert>
      )}

      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 3 }}>
        <Card sx={{ flex: '1 1 360px', minWidth: 0 }}>
          <FormControl sx={fieldStyle}>
            <FormLabel htmlFor="bill">Dinner bill ($)</FormLabel>
            <OutlinedInput
              id="bill"
              notched={false}
              value={bill}
              onChange={(event) => change(setBill, event.target.value)}
              slotProps={{ input: { inputMode: 'decimal', 'aria-describedby': 'bill-help' } }}
            />
            <Typography id="bill-help" variant="body2" sx={{ mt: '2px', color: 'text.secondary' }}>
              Split equally between all 4 people.
            </Typography>
          </FormControl>

          <FormControl sx={fieldStyle}>
            <FormLabel htmlFor="tip">Tip ($)</FormLabel>
            <OutlinedInput
              id="tip"
              notched={false}
              value={tip}
              onChange={(event) => change(setTip, event.target.value)}
              slotProps={{ input: { inputMode: 'decimal' } }}
            />
          </FormControl>

          <FormControl sx={fieldStyle}>
            <FormLabel htmlFor="payer">Who covers the tip?</FormLabel>
            <NativeSelect
              value={payer}
              onChange={(event) => change(setPayer, event.target.value as TipPayer)}
              input={<OutlinedInput id="payer" notched={false} />}
              // Use the browser's own small arrow, as in the design.
              IconComponent={() => null}
              sx={{ '& select.MuiNativeSelect-select': { appearance: 'auto', height: '100%', pl: '14px', pr: '6px' } }}
            >
              {tipOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </NativeSelect>
          </FormControl>

          {split ? (
            <Button variant="contained" sx={{ alignSelf: 'flex-start' }} onClick={() => setReviewing(true)}>
              Review split
            </Button>
          ) : (
            <Typography role="alert" color="error">
              Enter a bill above $0 and a tip of $0 or more, using numbers only.
            </Typography>
          )}
        </Card>

        <Card sx={{ flex: '1.4 1 480px', minWidth: 0 }}>
          <Typography variant="h2">What everyone owes</Typography>
          <SplitTable split={split} payer={payer} />
        </Card>
      </Box>

      <ReviewDialog
        open={reviewing}
        split={split}
        payer={payer}
        onEdit={() => setReviewing(false)}
        onSave={() => {
          // Placeholder only: nothing is stored.
          setReviewing(false);
          setSavedTotal(split?.total ?? null);
        }}
      />
    </Container>
  );
}

export default App;
