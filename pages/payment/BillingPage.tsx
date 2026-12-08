import { useState, type ReactNode } from 'react';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CheckIcon from '@mui/icons-material/Check';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import LinearProgress from '@mui/material/LinearProgress';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import {
  DEADLINE, DEADLINE_SHORT, MOMENTS, NEXT_BILLING, OWNER_BACK, PEOPLE, PRICE, SEATS, TEST_CARDS, TIME_LEFT,
  type Moment, type Role,
} from './data';
import { CardTitle, RoundIcon } from './parts';

export type Payment = { by: Role; at: Moment };

// What each role may do. "yes" shows a tick, "no" a dash.
const RIGHTS: { what: string; admin: boolean; finance: boolean; owner: boolean; employee: boolean }[] = [
  { what: 'Edit and export projects*', admin: true, finance: true, owner: true, employee: true },
  { what: 'See billing and invoices', admin: true, finance: true, owner: true, employee: false },
  { what: 'Update card and pay', admin: true, finance: true, owner: true, employee: false },
  { what: 'Change plan or seats', admin: false, finance: false, owner: true, employee: false },
];

const COLUMNS: { role: Role; label: string }[] = [
  { role: 'admin', label: 'Admin' },
  { role: 'finance', label: 'Finance' },
  { role: 'owner', label: 'Owner' },
  { role: 'employee', label: 'Employee' },
];

// How much of the 7-day grace period remains on the prototype's "today" (3 days 23 hours).
const SHARE_LEFT = 57;

// One step of "what happens next", drawn as a labelled bar.
function Stage({ label, when, value, color, active }: {
  label: string;
  when: string;
  value: number;
  color: 'error' | 'secondary' | 'success';
  active?: boolean;
}) {
  return (
    <Box component="li" aria-current={active ? 'step' : undefined} sx={{ mb: 1.75, opacity: active || value ? 1 : 0.75 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mb: 0.5 }}>
        <Typography variant="body2" sx={{ fontWeight: active ? 700 : 500 }}>{label}</Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>{when}</Typography>
      </Box>
      {/* The words above carry the meaning; the bar only repeats it. */}
      <LinearProgress aria-hidden variant="determinate" value={value} color={color} />
    </Box>
  );
}

// One row of the payments list.
function Row({ icon, title, note, amount, flagged, noteColor = 'text.secondary' }: {
  icon: ReactNode;
  title: string;
  note: string;
  amount?: string;
  flagged?: boolean;
  noteColor?: string;
}) {
  return (
    <Box component="li" sx={{ display: 'flex', alignItems: 'center', gap: 1.25, p: 1.25, borderRadius: 4, border: 1, borderColor: flagged ? 'warning.light' : 'transparent' }}>
      <RoundIcon size={40}>{icon}</RoundIcon>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>{title}</Typography>
        <Typography variant="caption" component="p" sx={{ color: noteColor }}>{note}</Typography>
      </Box>
      {amount && <Typography variant="body2" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{amount}</Typography>}
    </Box>
  );
}

function BillingPage({ role, moment, payment, onPay }: {
  role: Role;
  moment: Moment;
  payment: Payment | null;
  onPay: () => void;
}) {
  const [planOpen, setPlanOpen] = useState(false);
  const suspended = !payment && moment === 'after';
  const isOwner = role === 'owner';
  const list = { listStyle: 'none', m: 0, p: 0 } as const;

  return (
    <>
      {isOwner && (
        <Alert severity="info" sx={{ mb: 2, bgcolor: 'background.paper' }}>
          In this scenario you are on vacation until {OWNER_BACK}. Your administrator and finance manager can pay without you.
        </Alert>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.55fr 1fr' }, gap: 2, mb: 2 }}>
        {/* The payment problem and the one thing to do about it. */}
        <Card component="section" sx={{ p: { xs: 2.25, sm: 3 }, display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1.5, mb: 3 }}>
            <Chip
              color={payment ? 'success' : 'error'}
              label={payment ? 'Paid' : suspended ? 'Suspended: payment overdue' : 'Payment failed: card expired'}
            />
            <Box sx={{ textAlign: { sm: 'right' } }}>
              <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
                {payment ? 'Card on file' : 'Expired card (11/26)'}
              </Typography>
              <Typography variant="h2" component="p" sx={{ fontWeight: 500 }}>
                •••• {payment ? TEST_CARDS.works.ending : '9999'}
              </Typography>
            </Box>
          </Box>

          <Typography variant="body2" sx={{ color: 'text.secondary' }}>Amount due now</Typography>
          <Typography variant="h4" component="p">{payment ? '€0.00' : PRICE}</Typography>

          <Box role={payment ? 'status' : 'alert'} sx={{ mt: 1.5, mb: 2.5 }}>
            <Typography variant="h3" component="p">
              {payment
                ? 'Paid. Your account is fully active.'
                : suspended
                  ? 'Editing and exporting are suspended for everyone.'
                  : `Pay by ${DEADLINE}.`}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              {payment
                ? `${PEOPLE[payment.by].name} paid ${PRICE} on ${MOMENTS[payment.at].paidAt}.`
                : suspended
                  ? `The payment was not resolved by ${DEADLINE}. Projects can still be opened, read-only. Paying now restores access straight away.`
                  : `Everything still works for all ${SEATS} people until then. After that, editing and exporting stop and projects become read-only.`}
            </Typography>
          </Box>

          <Box sx={{ mt: 'auto' }}>
            <Button variant={payment ? 'outlined' : 'contained'} startIcon={<CreditCardIcon />} onClick={onPay}>
              {payment ? 'Manage payment method' : 'Update payment method'}
            </Button>
          </Box>
        </Card>

        {/* The plan: belongs to the owner, whoever pays. */}
        <Card component="section" sx={{ p: { xs: 2.25, sm: 3 }, bgcolor: 'secondary.main', color: 'secondary.contrastText', position: 'relative' }}>
          <AutoAwesomeIcon aria-hidden sx={{ position: 'absolute', right: -24, top: -16, fontSize: 170, opacity: 0.08 }} />
          <Chip color="primary" icon={<GroupsOutlinedIcon />} label="TEAM PLAN" sx={{ mb: 3, letterSpacing: '0.04em' }} />
          <Typography variant="body2">Monthly price, tax included</Typography>
          <Typography variant="h5" component="p">{PRICE}</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, my: 2 }}>
            {[
              { label: 'Seats in use', value: `${SEATS} of ${SEATS}` },
              { label: 'Next billing', value: NEXT_BILLING.replace('January', 'Jan') },
            ].map((tile) => (
              <Box key={tile.label} sx={{ p: 1.5, borderRadius: 4, bgcolor: 'rgba(255,255,255,0.4)' }}>
                <Typography variant="caption" component="p">{tile.label}</Typography>
                <Typography variant="h2" component="p" sx={{ fontWeight: 500 }}>{tile.value}</Typography>
              </Box>
            ))}
          </Box>
          {isOwner ? (
            <Button variant="contained" onClick={() => setPlanOpen(true)}>Change plan</Button>
          ) : (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <LockOutlinedIcon fontSize="small" />
              <Typography variant="body2">
                <strong>Plan changes: owner only.</strong> {PEOPLE.owner.name} is away until {OWNER_BACK}. Paying does not change the plan.
              </Typography>
            </Box>
          )}
        </Card>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2, mb: 2 }}>
        <Card component="section" sx={{ p: 2.25, textAlign: 'center' }}>
          <Box sx={{ textAlign: 'left' }}>
            <CardTitle icon={<HourglassEmptyIcon fontSize="small" />} title="Time left" />
          </Box>
          <Box sx={{ position: 'relative', display: 'inline-flex', mb: 1.5 }}>
            <CircularProgress aria-hidden variant="determinate" value={100} size={160} thickness={3} sx={{ color: 'divider' }} />
            <CircularProgress
              aria-hidden
              variant="determinate"
              value={payment || suspended ? 100 : SHARE_LEFT}
              size={160}
              thickness={3}
              sx={{ position: 'absolute', left: 0, color: payment ? 'secondary.main' : suspended ? 'error.main' : 'warning.light' }}
            />
            <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <Typography variant="h5" component="p" sx={{ fontSize: 30 }}>{payment ? 'Done' : suspended ? 'None' : '3d 23h'}</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>{payment ? 'no deadline' : suspended ? 'time ran out' : 'of 7 days left'}</Typography>
            </Box>
          </Box>
          <Typography variant="body2" sx={{ fontWeight: 700 }}>
            {payment ? 'Nothing to resolve' : suspended ? `Suspended since ${DEADLINE_SHORT}` : `Resolve by ${DEADLINE_SHORT}`}
          </Typography>
          {!payment && !suspended && <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>{TIME_LEFT} from now</Typography>}
        </Card>

        <Card component="section" sx={{ p: 2.25 }}>
          <CardTitle icon={<RouteOutlinedIcon fontSize="small" />} title={payment ? 'Recovered' : 'If nobody pays'} />
          <Box component="ol" sx={list}>
            {payment ? (
              <>
                <Stage label="Payment received" when="Done" value={100} color="success" />
                <Stage label="Editing and export on" when="Now" value={100} color="secondary" active />
                <Stage label="Next charge" when="4 Jan" value={0} color="secondary" />
              </>
            ) : (
              <>
                <Stage label="Payment failed" when="4 Dec" value={100} color="error" />
                <Stage
                  label="Grace period: all works"
                  when={suspended ? 'Ended' : 'Now'}
                  value={suspended ? 100 : 100 - SHARE_LEFT}
                  color="secondary"
                  active={!suspended}
                />
                <Stage label="No editing or export" when="11 Dec, 09:00" value={suspended ? 100 : 0} color="error" active={suspended} />
              </>
            )}
          </Box>
          <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
            {payment ? 'The warnings are gone.' : 'The card is not retried automatically. No project is deleted.'}
          </Typography>
        </Card>

        <Card component="section" sx={{ p: 2.25 }}>
          <CardTitle icon={<ReceiptLongOutlinedIcon fontSize="small" />} title="Invoices" />
          <Box component="ul" sx={list}>
            <Row
              icon={<ReceiptLongOutlinedIcon fontSize="small" />}
              title="4 December 2026"
              note={payment ? 'Paid' : 'Payment failed'}
              noteColor={payment ? 'success.main' : 'warning.main'}
              amount={PRICE}
              flagged={!payment}
            />
            <Row icon={<CheckIcon fontSize="small" />} title="4 November 2026" note="Paid" noteColor="success.main" amount={PRICE} />
            <Row icon={<CheckIcon fontSize="small" />} title="4 October 2026" note="Paid" noteColor="success.main" amount={PRICE} />
          </Box>
        </Card>
      </Box>

      <Accordion>
        <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ px: 2.5, py: 0.5 }}>
          <Box>
            <Typography variant="h3" component="span" sx={{ display: 'block' }}>Who can do what</Typography>
            <Typography variant="body2" component="span" sx={{ display: 'block', color: 'text.secondary' }}>
              {isOwner ? 'You can pay and change the plan.' : 'You can pay. Only the owner can change the plan.'}
            </Typography>
          </Box>
        </AccordionSummary>
        <AccordionDetails sx={{ px: { xs: 1, sm: 2.5 }, pb: 2.5 }}>
          <TableContainer>
            <Table size="small" sx={{ '& td, & th': { px: { xs: 0.5, sm: 2 } } }}>
              <TableHead>
                <TableRow>
                  <TableCell>Action</TableCell>
                  {COLUMNS.map((c) => (
                    <TableCell key={c.role} align="center" sx={{ bgcolor: c.role === role ? 'secondary.main' : undefined }}>
                      {c.label}
                      {c.role === role && <Typography variant="caption" component="p">(you)</Typography>}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {RIGHTS.map((r) => (
                  <TableRow key={r.what}>
                    <TableCell>{r.what}</TableCell>
                    {COLUMNS.map((c) => (
                      <TableCell key={c.role} align="center" sx={{ bgcolor: c.role === role ? 'secondary.main' : undefined }}>
                        {r[c.role] ? <CheckIcon fontSize="small" color="success" titleAccess="Yes" /> : <span aria-label="No">—</span>}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Typography variant="caption" component="p" sx={{ mt: 1, color: 'text.secondary' }}>
            * Unless a payment is still unresolved after the deadline. The finance manager has billing permission: payment, not ownership.
          </Typography>
        </AccordionDetails>
      </Accordion>

      <Dialog open={planOpen} onClose={() => setPlanOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Change plan</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Only you, as account owner, can open this. Choosing another plan is outside this exercise, so nothing changes here.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setPlanOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default BillingPage;
