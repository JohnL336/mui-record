import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { COPY, ORIGINAL, OWN_APPROVER, blockedBecause, byId, euro, isOwn, listed, nextStep, statusOf, sumOf, totals } from './data';
import type { Expense, Id, Review } from './data';
import StatusChip from './StatusChip';
import TypeIcon from './TypeIcon';

type Props = {
  review: Review;
  selected: Id[];
  justConfirmed: Id[];
  onSelect: (ids: Id[]) => void;
  onConfirm: () => void;
  onBack: () => void;
  onOpen: (id: Id) => void;
};

function Group({ title, items, review, empty }: { title: string; items: Expense[]; review: Review; empty?: string }) {
  if (!items.length && !empty) return null;
  return (
    <Card component="section" aria-label={title} sx={{ p: 2 }}>
      <Typography variant="h2" sx={{ mb: 0.5 }}>
        {title}
      </Typography>
      {!items.length && (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {empty}
        </Typography>
      )}
      {items.map((e, index) => (
        <Box key={e.id}>
          {index > 0 && <Divider />}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: { xs: 1.25, sm: 2 }, py: 1.25 }}>
            <TypeIcon type={e.type} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="h3" component="p">
                {e.employee} · {e.type} · {e.id}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {nextStep(e, review)}
              </Typography>
            </Box>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <StatusChip status={statusOf(e, review)} />
            </Box>
            <Typography variant="h3" component="p" sx={{ minWidth: 56, textAlign: 'right' }}>
              {euro(e.amount)}
            </Typography>
          </Box>
        </Box>
      ))}
    </Card>
  );
}

// Frame 3: what will happen, what will not, and the final confirmation.
function SummaryPage({ review, selected, justConfirmed, onSelect, onConfirm, onBack, onOpen }: Props) {
  const confirmed = justConfirmed.length > 0;
  const all = listed(review);
  const approving = all.filter((e) => selected.includes(e.id) && !blockedBecause(e, review));
  const amount = sumOf(approving);
  const ready = all.filter((e) => !blockedBecause(e, review) && !selected.includes(e.id));
  const money = totals(review);
  const own = all.filter(isOwn);

  const rest = all.filter((e) => !approving.includes(e) && !ready.includes(e));
  const withStatus = (...wanted: string[]) => rest.filter((e) => wanted.includes(statusOf(e, review)));

  const lines = [
    { label: confirmed ? 'Approved for payment' : 'Already approved', value: money.approved },
    { label: 'Still open', value: money.open - amount },
    { label: 'Rejected', value: money.rejected },
  ];

  return (
    <>
      {confirmed && (
        <Alert icon={<CheckCircleOutlineIcon />} severity="success" sx={{ mb: 2 }}>
          Confirmed. You approved {justConfirmed.length} {justConfirmed.length === 1 ? 'expense' : 'expenses'}, {euro(sumOf(justConfirmed.map(byId)))}. Your own {euro(sumOf(own))} hotel is still waiting for {OWN_APPROVER}.
        </Alert>
      )}
      {!review.merged && (
        <Alert
          severity="warning"
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" variant="outlined" size="small" onClick={() => onOpen(ORIGINAL)}>
              Merge
            </Button>
          }
        >
          The duplicate dinner is not merged yet, so it cannot be approved.
        </Alert>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 320px' }, gap: 2, alignItems: 'start' }}>
        <Box sx={{ display: 'grid', gap: 2 }}>
          {!confirmed && <Group title={`Approving now (${approving.length})`} items={approving} review={review} empty="Nothing is selected for approval." />}
          {ready.length > 0 && (
            <>
              <Group title="Ready, but not selected" items={ready} review={review} />
              <Button variant="outlined" sx={{ justifySelf: 'start' }} onClick={() => onSelect([...selected, ...ready.map((e) => e.id)])}>
                Add to approval
              </Button>
            </>
          )}
          <Group title="Approved" items={withStatus('approved')} review={review} />
          <Group title="Not approved by you: still open" items={withStatus('pending', 'flagged')} review={review} />
          <Group title="Rejected: will not be paid" items={withStatus('rejected')} review={review} />
        </Box>

        <Card component="section" aria-label="Totals" sx={{ p: 2 }}>
          <Typography variant="h2" sx={{ mb: 1 }}>
            {confirmed ? 'Result' : 'Before you confirm'}
          </Typography>
          {!confirmed && (
            <Box sx={{ color: '#fff', background: 'linear-gradient(160deg, #cc4a1c, #ad300c)', borderRadius: '16px', p: 2, mb: 1.5 }}>
              <Typography variant="body2">Selected for approval</Typography>
              <Typography variant="h4" component="p">
                {euro(amount)}
              </Typography>
            </Box>
          )}
          {lines.map((line) => (
            <Box key={line.label} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
              <Typography variant="body2">{line.label}</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {euro(line.value)}
              </Typography>
            </Box>
          ))}
          <Divider sx={{ my: 1 }} />
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="h3" component="p">
              Trip total
            </Typography>
            <Typography variant="h3" component="p">
              {euro(money.claimed)}
            </Typography>
          </Box>
          <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mt: 1 }}>
            {review.merged ? `${ORIGINAL} includes the merged copy ${COPY}. The dinner is counted once.` : 'The repeated dinner is counted once in the totals.'}
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 2 }}>
            {!confirmed && (
              <Button variant="contained" size="large" disabled={!approving.length} onClick={onConfirm}>
                {approving.length ? `Confirm ${euro(amount)} approval` : 'Nothing to confirm'}
              </Button>
            )}
            <Button variant="outlined" onClick={onBack}>
              Back to overview
            </Button>
          </Box>
        </Card>
      </Box>
    </>
  );
}

export default SummaryPage;
