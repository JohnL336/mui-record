import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import type { Payment } from './BillingPage';
import { MOMENTS, NEXT_BILLING, PEOPLE, PRICE, SEATS, TEST_CARDS } from './data';
import { CardTitle, Line } from './parts';

function DonePage({ payment, onBilling, onEmployee }: { payment: Payment; onBilling: () => void; onEmployee: () => void }) {
  const results = [
    payment.at === 'after'
      ? `Editing and exporting are back on for all ${SEATS} people, effective now.`
      : `Nothing was interrupted. All ${SEATS} people keep editing and exporting.`,
    'The suspension deadline is cancelled and the warnings are gone.',
    `The card ending ${TEST_CARDS.works.ending} is saved for future payments.`,
    `${PEOPLE.owner.name} (owner), ${PEOPLE.admin.first}, ${PEOPLE.finance.first} and the team are told by email. The plan did not change.`,
  ];

  return (
    <>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1.15fr' }, gap: 2, mb: 2 }}>
        <Card sx={{ p: { xs: 2.25, sm: 3 }, bgcolor: 'secondary.main', color: 'secondary.contrastText', display: 'flex', flexDirection: 'column' }}>
          <CheckCircleIcon sx={{ fontSize: 56, mb: 2 }} />
          <Typography variant="h2" sx={{ fontSize: 24 }}>Payment received. Your account is active.</Typography>
          <Typography variant="body2" sx={{ mb: 3 }}>You don’t need to do anything else.</Typography>
          <Typography variant="body2" sx={{ mt: 'auto' }}>Amount paid</Typography>
          <Typography variant="h4" component="p">{PRICE}</Typography>
        </Card>

        <Card sx={{ p: { xs: 2.25, sm: 3 } }}>
          <CardTitle icon={<ReceiptLongOutlinedIcon fontSize="small" />} title="Receipt" />
          <Line label="Paid with" value={`Test card ending ${TEST_CARDS.works.ending}`} />
          <Line label="Paid on" value={MOMENTS[payment.at].paidAt} />
          <Line label="Paid by" value={`${PEOPLE[payment.by].name}, ${PEOPLE[payment.by].title.toLowerCase()}`} />
          <Line label="Receipt number" value="DB-2026-1204" />
          <Line label="Next charge" value={`${PRICE} on ${NEXT_BILLING}`} />
          <Divider sx={{ my: 1 }} />
          <List dense disablePadding>
            {results.map((text) => (
              <ListItem key={text} disableGutters>
                <ListItemIcon sx={{ minWidth: 34 }}><CheckCircleIcon color="success" fontSize="small" /></ListItemIcon>
                <ListItemText primary={text} />
              </ListItem>
            ))}
          </List>
          <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
            Prototype: no email is really sent.
          </Typography>
        </Card>
      </Box>

      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Button variant="contained" onClick={onBilling}>Back to billing</Button>
        <Button variant="contained" color="secondary" onClick={onEmployee}>See what Tom sees now</Button>
      </Box>
    </>
  );
}

export default DonePage;
