import { useState } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import EditIcon from '@mui/icons-material/Edit';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import StatusChip from './StatusChip';
import type { ActionItem, Status, SummaryPoint } from './meetingData';
import { stalePoint, suggestedText } from './meetingLogic';

type Props = {
  points: SummaryPoint[];
  status: Status;
  items: ActionItem[];
  onVerify: () => void;
  onSave: (points: SummaryPoint[]) => void;
  onUseSuggestion: () => void;
};

function SummaryCard({ points, status, items, onVerify, onSave, onUseSuggestion }: Props) {
  // The text being edited, or null when not editing.
  const [draft, setDraft] = useState<SummaryPoint[] | null>(null);
  const stale = stalePoint(points, items);

  function save() {
    if (!draft) return;
    // A rewritten point is the person's own wording, so it is no longer tied to an action item.
    const next = draft.map((p, i) => (p.text === points[i].text ? p : { id: p.id, text: p.text }));
    if (next.some((p, i) => p.text !== points[i].text)) onSave(next);
    setDraft(null);
  }

  return (
    <Card
      component="section"
      aria-labelledby="summary-title"
      sx={{ borderLeft: 4, borderLeftColor: status === 'ai' ? 'secondary.main' : 'success.main', borderLeftStyle: status === 'ai' ? 'dashed' : 'solid' }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
        <Typography variant="h2" id="summary-title">
          Summary
        </Typography>
        <StatusChip status={status} />
        <Box sx={{ flex: 1 }} />
        {draft === null && (
          <>
            <Button size="small" startIcon={<EditIcon />} onClick={() => setDraft(points)}>
              Edit summary
            </Button>
            {status === 'ai' && (
              <Button size="small" variant="outlined" startIcon={<CheckIcon />} onClick={onVerify} disabled={Boolean(stale)}>
                Mark as verified
              </Button>
            )}
          </>
        )}
      </Box>

      {stale && draft === null && (
        <Alert
          severity="warning"
          sx={{ mb: 1.5 }}
          action={
            <Button color="inherit" size="small" onClick={onUseSuggestion}>
              Update sentence
            </Button>
          }
        >
          The highlighted sentence no longer matches an action item you changed. Suggested: “{suggestedText(stale, items)}”
        </Alert>
      )}

      {draft === null ? (
        <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
          {points.map((point) => (
            <Typography component="li" key={point.id} sx={{ mb: 0.75, bgcolor: stale?.id === point.id ? '#fff3d6' : undefined }}>
              {point.text}
            </Typography>
          ))}
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {draft.map((point, index) => (
            <TextField
              key={point.id}
              label={`Point ${index + 1}`}
              multiline
              size="small"
              value={point.text}
              onChange={(event) => setDraft(draft.map((p) => (p.id === point.id ? { ...p, text: event.target.value } : p)))}
            />
          ))}
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
            <Button onClick={() => setDraft(null)}>Cancel</Button>
            <Button variant="contained" onClick={save} disabled={draft.some((p) => !p.text.trim())}>
              Save summary
            </Button>
          </Box>
        </Box>
      )}
    </Card>
  );
}

export default SummaryCard;
