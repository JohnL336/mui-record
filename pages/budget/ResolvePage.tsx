// Frame 3: payments waiting for both of you, and disputes.
import { useState } from 'react';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { euro, isWaiting, leftText, nameOf, other, PEOPLE, totals, type Person, type State, type Tx } from './data';
import { Money, StatusChips } from './parts';

type Props = {
  state: State;
  viewer: Person;
  onTx: (id: string) => void;
  onConfirm: (t: Tx) => void;
  onDispute: (t: Tx) => void;
  onClose: (t: Tx) => void;
  onRemove: (t: Tx) => void;
  onNote: (t: Tx, text: string) => void;
  onDone: () => void;
};

function Header({ state, viewer, t }: { state: State; viewer: Person; t: Tx }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mb: 1.5 }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h2" component="h3">{t.title}</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 0.75 }}>
          {nameOf(state, t.category)} · {t.date} · added by {t.addedBy}
        </Typography>
        <StatusChips t={t} viewer={viewer} />
      </Box>
      <Box><Money cents={t.amount} /></Box>
    </Box>
  );
}

function Waiting({ state, viewer, t, onConfirm, onDispute, onTx }: Props & { t: Tx }) {
  const category = totals(state, t.category);
  const all = totals(state);
  const mine = t.confirmedBy.includes(viewer);
  return (
    <Card sx={{ p: { xs: 2, sm: 3 }, mb: 1.5 }}>
      <Header state={state} viewer={viewer} t={t} />
      <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, mb: 1.5 }}>
        {PEOPLE.map((p) => {
          const yes = t.confirmedBy.includes(p);
          return (
            <Box key={p} sx={{ display: 'flex', gap: 1, p: 1.25, borderRadius: 2, border: 1, borderStyle: yes ? 'solid' : 'dashed', borderColor: yes ? 'success.main' : 'info.main' }}>
              {yes ? <CheckCircleIcon color="success" /> : <HourglassEmptyIcon color="info" />}
              <Box>
                <Typography sx={{ fontWeight: 700 }}>{p}{p === viewer ? ' (you)' : ''}</Typography>
                <Typography variant="body2">{yes ? (p === t.addedBy ? 'Confirmed by adding it' : 'Confirmed') : 'Not confirmed yet'}</Typography>
              </Box>
            </Box>
          );
        })}
      </Box>
      <Typography variant="body2" sx={{ mb: 1.5 }}>
        <b>Not counted yet.</b> Once you both confirm: {nameOf(state, t.category)} goes from {euro(category.spent)} to {euro(category.spent + t.amount)} of {euro(category.budget)}
        {' '}({leftText(category.left - t.amount)}), and the month has {leftText(all.left - t.amount)}.
      </Typography>
      {t.dispute ? (
        <Alert severity="warning">Confirmation is on hold until the dispute below is settled.</Alert>
      ) : (
        <>
          {mine && (
            <Alert severity="info" sx={{ mb: 1.5 }}>
              You have confirmed. Waiting for {other(viewer)}.
            </Alert>
          )}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {!mine && <Button variant="contained" onClick={() => onConfirm(t)}>Confirm {euro(t.amount)}</Button>}
            <Button variant="outlined" color="warning" onClick={() => onDispute(t)}>Dispute</Button>
            <Button onClick={() => onTx(t.id)}>View details</Button>
          </Box>
        </>
      )}
    </Card>
  );
}

function Disputed({ state, viewer, t, onTx, onClose, onRemove, onNote }: Props & { t: Tx }) {
  const [note, setNote] = useState('');
  const dispute = t.dispute!;
  const raised = dispute.by === viewer;
  return (
    <Card sx={{ p: { xs: 2, sm: 3 }, mb: 1.5, border: '1px dashed', borderColor: 'warning.main' }}>
      <Header state={state} viewer={viewer} t={t} />
      <Typography variant="body2" sx={{ mb: 1 }}>
        Reason: <b>{dispute.reason}</b>. {isWaiting(t) ? 'It is not counted.' : 'It stays counted in the totals until this is settled.'}
      </Typography>
      <Box sx={{ bgcolor: 'background.default', borderRadius: 2, p: 1.5, mb: 1.5 }}>
        {dispute.notes.map((n, i) => (
          <Typography key={i} variant="body2"><b>{n.who === viewer ? 'You' : n.who}:</b> {n.text}</Typography>
        ))}
        {!dispute.notes.length && <Typography variant="body2" sx={{ color: 'text.secondary' }}>No notes yet.</Typography>}
        <Box
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!note.trim()) return;
            onNote(t, note.trim());
            setNote('');
          }}
          sx={{ display: 'flex', gap: 1, mt: 1 }}
        >
          <TextField size="small" fullWidth label="Add a note" value={note} onChange={(e) => setNote(e.target.value)} sx={{ bgcolor: 'background.paper' }} />
          <Button type="submit" disabled={!note.trim()}>Send</Button>
        </Box>
      </Box>
      <Typography variant="body2" sx={{ mb: 1 }}>
        {raised
          ? `You raised this. Close it if it is correct after all, or wait for ${other(viewer)} to agree to remove it.`
          : `${dispute.by} raised this. If you agree it is wrong, remove it (you can add the right one afterwards). Otherwise explain in a note; only ${dispute.by} can close the dispute.`}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {raised ? (
          <Button variant="contained" onClick={() => onClose(t)}>It is correct, close dispute</Button>
        ) : (
          <Button variant="contained" color="warning" onClick={() => onRemove(t)}>Agree and remove</Button>
        )}
        <Button onClick={() => onTx(t.id)}>{dispute.reason === 'Wrong category' ? 'Fix the category' : 'View details'}</Button>
      </Box>
    </Card>
  );
}

export default function ResolvePage(props: Props) {
  const { state, viewer, onDone } = props;
  const waiting = state.txs.filter(isWaiting);
  const disputed = state.txs.filter((t) => t.dispute);
  return (
    <>
      <Typography variant="h1">Approvals and disputes</Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
        You are viewing as {viewer}. Payments above €150 need both of you.
      </Typography>

      <Typography variant="h2" sx={{ mb: 1 }}>Joint confirmation ({waiting.length})</Typography>
      {waiting.map((t) => <Waiting key={t.id} {...props} t={t} />)}
      {!waiting.length && <Alert severity="success" sx={{ mb: 1.5 }}>No payments are waiting for confirmation.</Alert>}

      <Typography variant="h2" sx={{ mt: 2.5, mb: 1 }}>Disputes ({disputed.length})</Typography>
      {disputed.map((t) => <Disputed key={t.id + viewer} {...props} t={t} />)}
      {!disputed.length && <Alert severity="success" sx={{ mb: 1.5 }}>No open disputes.</Alert>}

      <Button variant="outlined" onClick={onDone} sx={{ mt: 1 }}>See updated overview</Button>
    </>
  );
}
