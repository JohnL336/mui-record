// Frame 2: one transaction, and moving it to the right category.
import { useState } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Typography from '@mui/material/Typography';
import { euro, isWaiting, leftText, LIMIT, nameOf, totals, type CategoryId, type Person, type State, type Tx } from './data';
import { Bar, Left, Money, StatusChips } from './parts';

type Props = {
  state: State;
  viewer: Person;
  t: Tx;
  onBack: () => void;
  onMove: (to: CategoryId) => void;
  onDispute: () => void;
  onResolve: () => void;
};

function Effect({ state, id, change }: { state: State; id: CategoryId; change: number }) {
  const now = totals(state, id);
  const after = { spent: now.spent + change, left: now.left - change };
  return (
    <Box sx={{ border: 1, borderColor: after.left < 0 ? 'error.main' : 'divider', borderRadius: 2, p: 1.5 }}>
      <Typography sx={{ fontWeight: 700 }}>{nameOf(state, id)}</Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        Now: {euro(now.spent)} of {euro(now.budget)} · {leftText(now.left)}
      </Typography>
      <Typography variant="body2" sx={{ mb: 0.75 }}>After saving: <b>{euro(after.spent)} of {euro(now.budget)}</b></Typography>
      <Bar spent={after.spent} budget={now.budget} label={`${nameOf(state, id)} after saving`} />
      <Box sx={{ mt: 0.75 }}><Left left={after.left} /></Box>
      {now.waiting > 0 && (
        <Typography variant="caption" component="p" sx={{ mt: 0.5 }}>
          ⏳ {euro(now.waiting)} here is still waiting. If confirmed: <b>{leftText(after.left - now.waiting)}</b>.
        </Typography>
      )}
    </Box>
  );
}

export default function TransactionPage({ state, viewer, t, onBack, onMove, onDispute, onResolve }: Props) {
  const [to, setTo] = useState<CategoryId | null>(null);
  const [saved, setSaved] = useState<{ from: string; to: string } | null>(null);
  const waiting = isWaiting(t);
  const counted = waiting ? 0 : t.amount;
  const target = to ? totals(state, to) : null;
  const worse = target && counted > 0 && target.left - counted < 0;

  const facts = [
    ['Date', `${t.date} 2026`],
    ['Added by', t.addedBy],
    ['Category', nameOf(state, t.category)],
    ['Counts in totals', waiting ? 'No, not until you both confirm' : 'Yes'],
    ...(t.amount > LIMIT ? [['Confirmed by', t.confirmedBy.join(' and ') || 'Nobody yet']] : []),
  ];

  return (
    <>
      <Button startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ mb: 1, ml: -1 }}>Back to overview</Button>
      <Typography variant="h1" sx={{ mb: 1 }}>{t.title}</Typography>
      <Box sx={{ mb: 2 }}><StatusChips t={t} viewer={viewer} /></Box>

      {saved && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Moved from {saved.from} to {saved.to}. The monthly total has not changed.
        </Alert>
      )}
      {t.hint && <Alert severity="warning" sx={{ mb: 2 }}>{t.hint} There is no dining category, so choose the closest one.</Alert>}

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '300px 1fr' }, alignItems: 'start' }}>
        <Card sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h2" sx={{ mb: 1 }}>Details</Typography>
          <Box sx={{ mb: 1.5 }}><Money cents={t.amount} size={32} /></Box>
          {facts.map(([label, value]) => (
            <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 0.75, borderBottom: 1, borderColor: 'divider' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>{label}</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right' }}>{value}</Typography>
            </Box>
          ))}
          <Box sx={{ mt: 2 }}>
            {t.dispute ? (
              <>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  <b>{t.dispute.by}</b> disputed this: {t.dispute.reason.toLowerCase()}.
                </Typography>
                <Button variant="outlined" color="warning" onClick={onResolve}>Open the dispute</Button>
              </>
            ) : (
              <>
                <Button variant="outlined" color="warning" startIcon={<FlagOutlinedIcon />} onClick={onDispute}>Mark as disputed</Button>
                <Typography variant="caption" component="p" sx={{ mt: 0.75, color: 'text.secondary' }}>Either of you can do this.</Typography>
              </>
            )}
            {waiting && !t.dispute && (
              <Button onClick={onResolve} sx={{ mt: 1 }}>Go to confirmation</Button>
            )}
          </Box>
        </Card>

        <Card sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h2" id="move-title">Correct the category</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
            Now in <b>{nameOf(state, t.category)}</b>. Choose where it belongs to see the effect before saving. Either of you can do this.
          </Typography>
          <RadioGroup
            aria-labelledby="move-title"
            value={to ?? ''}
            onChange={(e) => {
              setTo(e.target.value as CategoryId);
              setSaved(null);
            }}
            sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, columnGap: 2 }}
          >
            {state.categories.filter((c) => c.id !== t.category).map((c) => (
              <FormControlLabel
                key={c.id}
                value={c.id}
                control={<Radio />}
                label={<Typography variant="body2"><b>{c.name}</b> · {leftText(totals(state, c.id).left)}</Typography>}
              />
            ))}
          </RadioGroup>

          {to ? (
            <>
              <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, my: 1.5 }}>
                <Effect state={state} id={t.category} change={-counted} />
                <Effect state={state} id={to} change={counted} />
              </Box>
              {waiting && <Alert severity="info" sx={{ mb: 1.5 }}>This payment is still waiting, so spending totals do not change yet.</Alert>}
              {worse && target && (
                <Alert severity="warning" sx={{ mb: 1.5 }}>
                  {target.left < 0
                    ? `${nameOf(state, to)} is already over budget. This makes it ${euro(target.left - counted)} over.`
                    : `This puts ${nameOf(state, to)} ${euro(target.left - counted)} over budget.`}
                  {' '}You can still save if that is where it belongs.
                </Alert>
              )}
              <Typography variant="body2" sx={{ mb: 1.5 }}>Monthly total stays {euro(totals(state).spent)}.</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                <Button
                  variant="contained"
                  onClick={() => {
                    setSaved({ from: nameOf(state, t.category), to: nameOf(state, to) });
                    onMove(to);
                    setTo(null);
                  }}
                >
                  Move to {nameOf(state, to)}
                </Button>
                <Button onClick={() => setTo(null)}>Cancel</Button>
              </Box>
            </>
          ) : saved ? (
            <Button variant="contained" onClick={onBack} sx={{ mt: 1 }}>Back to overview</Button>
          ) : null}
        </Card>
      </Box>
    </>
  );
}
