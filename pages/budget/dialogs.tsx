// The pop-up windows: add, dispute, remove, change budgets, rename.
import { useState, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {
  euro, isWaiting, JOINT_BUDGET, leftText, LIMIT, nameOf, other, REASONS, totals,
  type Category, type CategoryId, type Person, type Reason, type State, type Tx,
} from './data';

function Frame({ title, action, disabled, color, onSave, onClose, children }: {
  title: string; action: string; disabled?: boolean; color?: 'warning'; onSave: () => void; onClose: () => void; children: ReactNode;
}) {
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <Box
        component="form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!disabled) onSave();
        }}
        sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}
      >
        <DialogTitle>{title}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, '&&': { pt: 1 } }}>{children}</DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, flexWrap: 'wrap' }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" color={color} disabled={disabled}>{action}</Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

const money = { input: { startAdornment: <InputAdornment position="start">€</InputAdornment> }, htmlInput: { inputMode: 'decimal' as const } };

export function AddDialog({ state, viewer, onSave, onClose }: {
  state: State; viewer: Person; onSave: (title: string, amount: number, category: CategoryId) => void; onClose: () => void;
}) {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [category, setCategory] = useState<CategoryId | ''>('');
  const value = text.trim().replace(',', '.');
  const amount = /^\d+(\.\d{1,2})?$/.test(value) ? Math.round(Number(value) * 100) : 0;
  const ready = title.trim() && amount > 0 && category;
  return (
    <Frame title="Add transaction" action="Add" disabled={!ready} onClose={onClose} onSave={() => category && onSave(title.trim(), amount, category)}>
      <TextField label="What was it?" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
      <TextField label="Amount" value={text} onChange={(e) => setText(e.target.value)} slotProps={money} error={text !== '' && !amount} helperText={text !== '' && !amount ? 'Enter an amount, for example 24.50' : ' '} />
      <TextField select label="Category" value={category} onChange={(e) => setCategory(e.target.value as CategoryId)}>
        {state.categories.map((c) => (
          <MenuItem key={c.id} value={c.id}>{c.name} · {leftText(totals(state, c.id).left)}</MenuItem>
        ))}
      </TextField>
      {amount > LIMIT && (
        <Alert severity="info">Above €150: adding it counts as your confirmation. It is not counted until {other(viewer)} confirms too.</Alert>
      )}
    </Frame>
  );
}

export function DisputeDialog({ t, viewer, onSave, onClose }: {
  t: Tx; viewer: Person; onSave: (reason: Reason, note: string) => void; onClose: () => void;
}) {
  const [reason, setReason] = useState<Reason | ''>('');
  const [note, setNote] = useState('');
  return (
    <Frame title="Mark as disputed" action="Mark as disputed" color="warning" disabled={!reason} onClose={onClose} onSave={() => reason && onSave(reason, note.trim())}>
      <Typography variant="body2">
        <b>{t.title}, {euro(t.amount)}.</b> {other(viewer)} will see that you dispute it.{' '}
        {isWaiting(t) ? 'Confirmation is put on hold.' : 'The amount stays counted until it is settled.'}
      </Typography>
      <TextField select label="What is wrong?" value={reason} onChange={(e) => setReason(e.target.value as Reason)}>
        {REASONS.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
      </TextField>
      <TextField label={`Note for ${other(viewer)} (optional)`} value={note} onChange={(e) => setNote(e.target.value)} multiline minRows={2} />
    </Frame>
  );
}

export function RemoveDialog({ state, t, onSave, onClose }: { state: State; t: Tx; onSave: () => void; onClose: () => void }) {
  const category = totals(state, t.category);
  const change = isWaiting(t) ? 0 : t.amount;
  return (
    <Frame title="Remove this transaction?" action="Remove" color="warning" onClose={onClose} onSave={onSave}>
      <Typography><b>{t.title}, {euro(t.amount)}</b> will be removed for both of you.</Typography>
      <Typography variant="body2">
        {change
          ? `${nameOf(state, t.category)}: ${euro(category.spent)} → ${euro(category.spent - change)} (${leftText(category.left + change)}). Month total: ${euro(totals(state).spent)} → ${euro(totals(state).spent - change)}.`
          : 'It was never counted, so totals do not change.'}
      </Typography>
    </Frame>
  );
}

export function BudgetDialog({ state, onSave, onClose }: { state: State; onSave: (categories: Category[]) => void; onClose: () => void }) {
  const [values, setValues] = useState(() => state.categories.map((c) => String(c.budget / 100)));
  const valid = values.every((v) => /^\d+$/.test(v));
  const total = values.reduce((sum, v) => sum + (Number(v) || 0) * 100, 0);
  const difference = JOINT_BUDGET - total;
  const changed = values.some((v, i) => Number(v) * 100 !== state.categories[i].budget);
  return (
    <Frame
      title="Change monthly budgets"
      action="Save budgets"
      disabled={!valid || difference !== 0 || !changed}
      onClose={onClose}
      onSave={() => onSave(state.categories.map((c, i) => ({ ...c, budget: Number(values[i]) * 100 })))}
    >
      <Typography variant="body2">
        Move money between categories. Together they must stay {euro(JOINT_BUDGET)}. Whole euros only.
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
        {state.categories.map((c, i) => (
          <TextField
            key={c.id}
            size="small"
            label={c.name}
            value={values[i]}
            onChange={(e) => setValues(values.map((v, j) => (j === i ? e.target.value : v)))}
            error={!/^\d+$/.test(values[i])}
            helperText={`Spent ${euro(totals(state, c.id).spent)}`}
            slotProps={money}
          />
        ))}
      </Box>
      <Alert severity={difference === 0 && valid ? 'success' : 'warning'}>
        {!valid
          ? 'Every box needs a whole number.'
          : difference === 0
            ? `Total ${euro(total)}. It adds up.`
            : `Total ${euro(total)}: ${difference > 0 ? `${euro(difference)} still to assign` : `${euro(difference)} too much`}.`}
      </Alert>
    </Frame>
  );
}

export function RenameDialog({ state, id, onSave, onClose }: { state: State; id: CategoryId; onSave: (name: string) => void; onClose: () => void }) {
  const [name, setName] = useState(() => nameOf(state, id));
  const clean = name.trim();
  const taken = state.categories.some((c) => c.id !== id && c.name.toLowerCase() === clean.toLowerCase());
  return (
    <Frame title="Rename category" action="Save name" disabled={!clean || taken || clean === nameOf(state, id)} onClose={onClose} onSave={() => onSave(clean)}>
      <TextField
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={taken}
        helperText={taken ? 'Another category already has this name.' : 'Either of you can rename a category. Its budget does not change.'}
        slotProps={{ htmlInput: { maxLength: 24 } }}
        autoFocus
      />
    </Frame>
  );
}
