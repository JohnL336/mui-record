import { useState } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { COPY, ORIGINAL, OWN_APPROVER, blockedBecause, byId, euro, isAuto, isDuplicate, isMeal, isOwn, listed, needsExplanation, statusOf } from './data';
import type { Expense, Id, Review } from './data';
import StatusChip from './StatusChip';
import TypeIcon from './TypeIcon';

type Props = {
  id: Id;
  review: Review;
  onChange: (review: Review) => void;
  onOpen: (id: Id) => void;
  onBack: () => void;
  onApprove: (id: Id) => void;
};

function Row({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 0.5 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 500, textAlign: 'right' }}>
        {value}
      </Typography>
    </Box>
  );
}

// A drawn stand-in for the receipt picture.
function Receipt({ e }: { e: Expense }) {
  return (
    <Box
      role="group"
      aria-label={`Sample receipt ${e.receiptNo}`}
      sx={{ border: '1px dashed', borderColor: '#c9c8c2', borderRadius: '16px', p: 2, my: 1.5, bgcolor: 'grey.50' }}
    >
      <Typography variant="h3" component="p" sx={{ textAlign: 'center' }}>
        {e.vendor}
      </Typography>
      <Typography variant="caption" component="p" sx={{ textAlign: 'center', color: 'text.secondary', mb: 1 }}>
        Sample receipt
      </Typography>
      <Row label="Receipt no." value={e.receiptNo} />
      <Row label="Date" value={e.date} />
      <Divider sx={{ borderStyle: 'dashed', my: 0.5 }} />
      <Row label="Total" value={euro(e.amount)} />
    </Box>
  );
}

// The company rules that apply to this expense, and whether each one is satisfied.
function checks(e: Expense, review: Review) {
  const list: { ok: boolean; text: string }[] = [];
  if (e.type === 'Hotel')
    list.push(
      e.amount > 350
        ? { ok: review.approved.includes(e.id), text: 'Hotel above €350: needs manager approval.' }
        : { ok: true, text: 'Hotel within €350: no extra approval rule.' },
    );
  if (isOwn(e)) list.push({ ok: false, text: 'You submitted it, so you cannot be the approver.' });
  if (e.type === 'Train' || e.type === 'Taxi')
    list.push({ ok: true, text: isAuto(e) ? 'Transport below €100: approved automatically.' : 'Transport of €100 or more: needs your review.' });
  if (isMeal(e) && e.amount > 100)
    list.push({ ok: true, text: 'Meal above €100: receipt attached.' }, { ok: !!e.note, text: `Meal above €100: explanation ${e.note ? 'attached' : 'missing'}.` });
  if (isMeal(e) && e.amount <= 100) list.push({ ok: true, text: 'Meal within €100: no explanation required.' });
  if (isDuplicate(e, review)) list.push({ ok: false, text: 'Duplicate: same receipt as another submission.' });
  else if (e.id === ORIGINAL) list.push({ ok: true, text: 'Duplicate merged: counted once.' });
  return list;
}

function steps(e: Expense, review: Review) {
  const sent = { label: 'Submitted', help: `${e.employee} · ${e.submitted}`, done: true };
  if (isAuto(e)) return [sent, { label: 'Approved automatically', help: 'Company rule', done: true }];
  if (isOwn(e)) return [sent, { label: 'Manager approval', help: `${OWN_APPROVER} · waiting`, done: false }];
  const status = statusOf(e, review);
  const decided = status === 'approved' || status === 'rejected';
  const list = [sent];
  if (e.id === ORIGINAL)
    list.push({ label: 'Duplicate check', help: review.merged ? `Merged with ${COPY} by Jordan` : 'Flagged · waiting for Jordan', done: review.merged });
  if (needsExplanation(e))
    list.push({ label: 'Explanation', help: review.asked.includes(e.id) ? `Asked ${e.employee} · waiting` : 'Missing', done: false });
  list.push({
    label: status === 'rejected' ? 'Rejected' : 'Jordan’s approval',
    help: status === 'approved' ? 'Approved' : status === 'rejected' ? 'Will not be paid' : 'Not decided',
    done: decided,
  });
  return list;
}

// Frame 2: one expense in detail. An unmerged duplicate is shown side by side.
function ReviewPage({ id, review, onChange, onOpen, onBack, onApprove }: Props) {
  const duplicate = isDuplicate(byId(id), review);
  // Before the merge, both addresses show the pair and the decisions are about the first one.
  const e = byId(duplicate ? ORIGINAL : id);
  const merged = review.merged && e.id === ORIGINAL;
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');

  const status = statusOf(e, review);
  const blocked = blockedBecause(e, review);
  const decided = status === 'approved' || status === 'rejected';
  const asked = review.asked.includes(e.id);

  // The picker lists the duplicate pair once.
  const choices = listed(review).filter((x) => x.id !== COPY);
  const at = choices.findIndex((x) => x.id === e.id);

  const undoRejection = () => {
    const rejected = { ...review.rejected };
    delete rejected[e.id];
    onChange({ ...review, rejected });
  };

  const submission = (copy: Expense) => (
    <Card key={copy.id} component="section" aria-label={`Submission ${copy.id}`} sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 0.5 }}>
        <Typography variant="h2">{copy.id}</Typography>
        <StatusChip status={statusOf(copy, review)} />
      </Box>
      <Row label="Submitted" value={copy.submitted} />
      {merged && <Row label="Also submitted" value={`${byId(COPY).submitted} (merged)`} />}
      <Receipt e={copy} />
      <Row label="Explanation" value={copy.note || 'None written'} />
    </Card>
  );

  const rejectButton = (
    <Button variant="outlined" color="error" onClick={() => setRejecting(true)}>
      Reject
    </Button>
  );

  let actions;
  if (duplicate)
    actions = (
      <>
        <Typography variant="body2">Merging keeps one expense ({ORIGINAL}) with both submission times. Nothing is approved yet.</Typography>
        <Button variant="contained" onClick={() => onChange({ ...review, merged: true })}>
          Merge into one
        </Button>
      </>
    );
  else if (status === 'rejected')
    actions = (
      <>
        <Typography variant="body2">Rejected: {review.rejected[e.id]}</Typography>
        <Button onClick={undoRejection}>Undo rejection</Button>
      </>
    );
  else if (needsExplanation(e))
    actions = (
      <>
        <Typography variant="body2">{asked ? `Waiting for ${e.employee}’s explanation.` : 'It cannot be approved without an explanation.'}</Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {rejectButton}
          <Button
            variant="contained"
            onClick={() => onChange({ ...review, asked: asked ? review.asked.filter((x) => x !== e.id) : [...review.asked, e.id] })}
          >
            {asked ? 'Cancel request' : 'Ask for explanation'}
          </Button>
        </Box>
      </>
    );
  else if (!blocked)
    actions = (
      <>
        {merged ? <Button onClick={() => onChange({ ...review, merged: false })}>Undo merge</Button> : <Typography variant="body2">Ready for your decision.</Typography>}
        <Box sx={{ display: 'flex', gap: 1 }}>
          {rejectButton}
          <Button variant="contained" onClick={() => onApprove(e.id)}>
            Approve {euro(e.amount)}…
          </Button>
        </Box>
      </>
    );
  else actions = <Typography variant="body2">{blocked}</Typography>;

  return (
    <>
      <Button startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ mb: 1.5 }}>
        All expenses
      </Button>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 2 }}>
        <TextField select size="small" label="Expense" value={e.id} onChange={(event) => onOpen(event.target.value as Id)} sx={{ width: { xs: '100%', sm: 320 } }}>
          {choices.map((x) => (
            <MenuItem key={x.id} value={x.id}>
              {x.employee} · {x.type} · {euro(x.amount)}
              {isDuplicate(x, review) && ' (2 copies)'}
            </MenuItem>
          ))}
        </TextField>
        <Button startIcon={<ArrowBackIcon />} disabled={at === 0} onClick={() => onOpen(choices[at - 1].id)}>
          Previous
        </Button>
        <Button endIcon={<ArrowForwardIcon />} disabled={at === choices.length - 1} onClick={() => onOpen(choices[at + 1].id)}>
          Next
        </Button>
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <TypeIcon type={e.type} />
          <Typography variant="h2">
            {e.employee} · {e.type}
          </Typography>
        </Box>
        <Typography variant="h4" component="p">
          {euro(e.amount)}
        </Typography>
      </Box>

      {duplicate && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Possible duplicate: both have the same vendor, date, amount and receipt number ({e.receiptNo}). Only the time submitted differs. The dinner can be paid once.
        </Alert>
      )}
      {needsExplanation(e) && !decided && (
        <Alert severity={asked ? 'info' : 'warning'} sx={{ mb: 2 }}>
          {asked ? `You asked ${e.employee} for an explanation.` : 'This meal is above €100 and has no explanation.'}
        </Alert>
      )}
      {isOwn(e) && (
        <Alert severity="info" sx={{ mb: 2 }}>
          This is your own expense, so you cannot approve it. It has gone to {OWN_APPROVER}, your manager.
        </Alert>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 300px' }, gap: 2, alignItems: 'start' }}>
        <Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: duplicate ? '1fr 1fr' : '1fr' }, gap: 2 }}>
            {duplicate ? [submission(byId(ORIGINAL)), submission(byId(COPY))] : submission(e)}
          </Box>

          <Card sx={{ p: 2, mt: 2, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}>
            {actions}
          </Card>
        </Box>

        <Box sx={{ display: 'grid', gap: 2 }}>
          <Card sx={{ p: 2 }}>
            <Typography variant="h3" component="h2" sx={{ mb: 1 }}>
              Rule checks
            </Typography>
            {checks(e, review).map((check) => (
              <Box key={check.text} sx={{ display: 'flex', gap: 1, mb: 0.75 }}>
                {check.ok ? <CheckCircleIcon fontSize="small" color="success" titleAccess="Passed" /> : <ErrorOutlineIcon fontSize="small" color="warning" titleAccess="Needs attention" />}
                <Typography variant="body2">{check.text}</Typography>
              </Box>
            ))}
          </Card>
          <Card sx={{ p: 2 }}>
            <Typography variant="h3" component="h2" sx={{ mb: 1.5 }}>
              Approval steps
            </Typography>
            <Stepper orientation="vertical" activeStep={-1}>
              {steps(e, review).map((step) => (
                <Step key={step.label} completed={step.done}>
                  <StepLabel optional={<Typography variant="caption">{step.help}</Typography>}>{step.label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Card>
        </Box>
      </Box>

      <Dialog open={rejecting} onClose={() => setRejecting(false)} fullWidth maxWidth="xs">
        <DialogTitle>Reject {e.id}?</DialogTitle>
        <DialogContent>
          <TextField autoFocus fullWidth multiline minRows={2} margin="dense" label={`Reason for ${e.employee}`} value={reason} onChange={(event) => setReason(event.target.value)} helperText={`Required, so ${e.employee} knows what to fix.`} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setRejecting(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            disabled={!reason.trim()}
            onClick={() => {
              onChange({ ...review, rejected: { ...review.rejected, [e.id]: reason.trim() } });
              setRejecting(false);
              setReason('');
            }}
          >
            Reject expense
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default ReviewPage;
