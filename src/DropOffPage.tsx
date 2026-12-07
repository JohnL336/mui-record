import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import DetailRows from './DetailRows';
import { dropOffPoint, itemLabel, items, order, refund, returnNumber } from './returnData';
import SampleCode from './SampleCode';

const steps = [
  'Pack the jacket.',
  'Take the parcel to a drop-off point.',
  'Show the QR code on your phone to the staff.',
  'Keep the receipt they give you.',
];

// Page 3: the confirmation.
function DropOffPage({ reason, onBack }: { reason: string; onBack: () => void }) {
  const [emailed, setEmailed] = useState(false);

  return (
    <>
      <Alert severity="success" icon={false} sx={{ fontWeight: 500 }}>
        Return created for your jacket. Keep your sneakers: they are not part of this return.
      </Alert>

      <Box>
        <Typography variant="h1">Next: drop off your jacket</Typography>
        <Typography sx={{ color: 'text.secondary' }}>
          Return {returnNumber} · Order #1042 · Drop off by {order.returnBy}
        </Typography>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 1fr) minmax(0, 1.175fr)' }, alignItems: 'start', gap: '20px' }}>
        <Card component="section" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
          <Typography variant="h2">Get the code on your phone</Typography>
          <SampleCode />
          <Typography>
            We can email it to <strong>taylor@example.com</strong>. Open the email on your phone.
          </Typography>
          {/* Practice only: no email is sent. */}
          <Button variant="contained" onClick={() => setEmailed(true)}>
            {emailed ? 'Email again' : 'Email me the code'}
          </Button>
          {/* Takes up no space until there is a message. */}
          <Box role="status" sx={{ mt: emailed ? 0 : -2 }}>
            {emailed && <Typography>Sent to taylor@example.com. Check your spam folder if it is missing.</Typography>}
          </Box>
        </Card>

        <Card component="section" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
          <Typography variant="h2">At drop-off</Typography>
          <Box component="ol" sx={{ m: 0, pl: '21px', display: 'flex', flexDirection: 'column', gap: '10px', '& li': { display: 'list-item' } }}>
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </Box>
          <Box sx={{ alignSelf: 'stretch' }}>
            <DetailRows
              rows={[
                { label: 'Item', value: itemLabel(items[0]) },
                { label: 'Reason', value: reason },
                { label: 'Cost', value: 'Free' },
                { label: 'Refund', value: `${refund.amount} to ${refund.to.toLowerCase()}` },
                { label: 'When', value: refund.when },
                { label: 'Nearest point', value: dropOffPoint },
              ]}
            />
          </Box>
          <Button variant="outlined" onClick={onBack}>
            Back to order
          </Button>
        </Card>
      </Box>
    </>
  );
}

export default DropOffPage;
