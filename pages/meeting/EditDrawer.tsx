import { useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import StatusChip from './StatusChip';
import { formatDate, ME, people, personName } from './meetingData';
import type { ActionFields, ActionItem, SummaryPoint } from './meetingData';

type Props = {
  item: ActionItem;
  summary: SummaryPoint[];
  onClose: () => void;
  onSave: (fields: ActionFields) => void;
  onRestore: () => void;
};

function EditDrawer({ item, summary, onClose, onSave, onRestore }: Props) {
  const [fields, setFields] = useState<ActionFields>({ task: item.task, owner: item.owner, due: item.due });
  const changed = fields.task !== item.task || fields.owner !== item.owner || fields.due !== item.due;
  const ownerChanged = fields.owner !== item.owner;
  // Will the summary sentence about this task disagree with what is about to be saved?
  const inSummary =
    changed && summary.some((p) => p.itemId === item.id && (p.owner !== fields.owner || p.task !== fields.task.trim() || p.due !== fields.due));
  const set = (key: keyof ActionFields, value: string) => setFields({ ...fields, [key]: value });
  const { original } = item;

  return (
    <Drawer anchor="right" open onClose={onClose} slotProps={{ paper: { sx: { width: 480, maxWidth: '100%' }, role: 'dialog', 'aria-labelledby': 'edit-title' } }}>
      <Box
        component="form"
        onSubmit={(event) => {
          event.preventDefault();
          if (changed && fields.task.trim()) onSave({ ...fields, task: fields.task.trim() });
        }}
        sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', px: 3, py: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Box>
            <Typography variant="h2" id="edit-title" sx={{ mb: 0.5 }}>
              Edit action item
            </Typography>
            <StatusChip status={item.status} />
          </Box>
          <IconButton aria-label="Close" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box sx={{ p: 1.5, bgcolor: '#f7f6fb', borderRadius: 2 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              What was said · transcript {item.source.time} · internal only
            </Typography>
            <Typography>
              <strong>{personName(item.source.speaker)}:</strong> “{item.source.quote}”
            </Typography>
          </Box>

          <TextField select label="Assigned to" value={fields.owner} onChange={(e) => set('owner', e.target.value)} slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}>
            {people.map((p) => (
              <MenuItem key={p.id} value={p.id}>
                {p.name}
                {p.id === ME && ' (you)'} · {p.role}
              </MenuItem>
            ))}
            <MenuItem value="">Unassigned (not sure who)</MenuItem>
          </TextField>
          <TextField
            label="Task"
            multiline
            value={fields.task}
            onChange={(e) => set('task', e.target.value)}
            error={!fields.task.trim()}
            helperText={fields.task.trim() ? undefined : 'Describe the task.'}
          />
          <TextField type="date" label="Due date" value={fields.due} onChange={(e) => set('due', e.target.value)} slotProps={{ inputLabel: { shrink: true } }} />

          <Box sx={{ p: 1.5, border: 1, borderStyle: 'dashed', borderColor: 'secondary.main', borderRadius: 2 }}>
            <Typography variant="caption" component="p" sx={{ color: 'secondary.main', fontWeight: 600 }}>
              Original AI version (always kept)
            </Typography>
            <Typography variant="body2">{original.task}</Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {personName(original.owner)} · Due {formatDate(original.due)}
            </Typography>
            {item.status === 'edited' && (
              <Button size="small" color="secondary" variant="outlined" onClick={onRestore} sx={{ mt: 1 }}>
                Restore AI version
              </Button>
            )}
          </Box>

          <Alert severity="info" icon={false}>
            <Typography variant="h3" component="p">
              When you save
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
              <li>The item is marked “Edited by you” and counts as checked.</li>
              <li>The AI’s version is kept, and the AI will not overwrite yours.</li>
              <li>The recording and transcript do not change.</li>
              {ownerChanged && fields.owner && fields.owner !== ME && <li>{personName(fields.owner)} would be notified (prototype: nothing is sent).</li>}
              {inSummary && <li>The summary mentions this task, so you will be asked to update that sentence.</li>}
            </Box>
          </Alert>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, px: 3, py: 2, borderTop: 1, borderColor: 'divider' }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={!changed || !fields.task.trim()}>
            Save change
          </Button>
        </Box>
      </Box>
    </Drawer>
  );
}

export default EditDrawer;
