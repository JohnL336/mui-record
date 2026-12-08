import { useState } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import BlockIcon from '@mui/icons-material/Block';
import LockIcon from '@mui/icons-material/Lock';
import VisibilityIcon from '@mui/icons-material/Visibility';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import ConsultantPreview from './ConsultantPreview';
import { meeting } from './meetingData';
import type { ActionItem, Question, Status, SummaryPoint } from './meetingData';
import { stalePoint } from './meetingLogic';
import { buildSharedCopy } from './shareModel';
import type { SharedCopy, ShareSettings } from './shareModel';

type Props = {
  settings: ShareSettings;
  onSettings: (next: ShareSettings) => void;
  summary: SummaryPoint[];
  summaryStatus: Status;
  items: ActionItem[];
  questions: Question[];
  confirming: boolean;
  onReview: () => void;
  onCancelReview: () => void;
  onSend: (copy: SharedCopy) => void;
  onVerifySummary: () => void;
  onBack: () => void;
};

const neverShared = [`Recording (${meeting.minutes} min)`, 'Full transcript', 'Source quotes and timestamps', 'Edit history and original AI wording'];

// A switch that is shown, so people can see it exists, but can never be turned on.
function Locked({ label }: { label: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
      <FormControlLabel disabled control={<Switch checked={false} />} label={label} />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
        <LockIcon sx={{ fontSize: 16 }} />
        <Typography variant="caption">Locked: internal only</Typography>
      </Box>
    </Box>
  );
}

function BulletList({ title, entries }: { title: string; entries: string[] }) {
  return (
    <Box>
      <Typography variant="h3">{title}</Typography>
      <Box component="ul" sx={{ pl: 2.5, my: 0.5 }}>
        {entries.map((text) => (
          <Typography component="li" variant="body2" key={text}>
            {text}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}

function SharePage(props: Props) {
  const { settings, onSettings, summary, summaryStatus, items, questions } = props;
  const [acknowledged, setAcknowledged] = useState(false);
  const copy = buildSharedCopy(settings, summary, items, questions);
  const set = (change: Partial<ShareSettings>) => onSettings({ ...settings, ...change });

  const stale = Boolean(stalePoint(summary, items));
  const summaryReady = summaryStatus !== 'ai' && !stale;
  const emailOk = /^\S+@\S+\.\S+$/.test(settings.email);
  const ready = summaryReady && emailOk;
  const heldBack = settings.includeUnchecked
    ? 0
    : (settings.includeActions ? items.filter((i) => i.status === 'ai').length : 0) +
      (settings.includeQuestions ? questions.filter((q) => q.status === 'ai').length : 0);

  const included = [
    'Meeting title and date',
    'Summary',
    ...(copy.actions ? [`Action items: ${copy.actions.length} of ${items.length}, with owner names`] : []),
    ...(copy.questions ? [`Open questions: ${copy.questions.length} of ${questions.length}`] : []),
  ];
  const excluded = [...neverShared, ...(copy.actions ? [] : ['Action items']), ...(copy.questions ? [] : ['Open questions'])];

  function closeDialog() {
    setAcknowledged(false);
    props.onCancelReview();
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <Box>
        <Button startIcon={<ArrowBackIcon />} onClick={props.onBack} sx={{ ml: -1 }}>
          Back to meeting
        </Button>
        <Typography variant="h1">Share outside the company</Typography>
        <Typography sx={{ color: 'text.secondary' }}>
          Company policy: external sharing is allowed, but recordings and transcripts stay internal.
        </Typography>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: '380px minmax(0, 1fr)' }, gap: 2.5, alignItems: 'start' }}>
        <Card sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="h2">1. Who gets it</Typography>
          <TextField size="small" label="Name" value={settings.name} onChange={(e) => set({ name: e.target.value })} />
          <TextField
            size="small"
            type="email"
            label="Email"
            value={settings.email}
            onChange={(e) => set({ email: e.target.value })}
            error={!emailOk}
            helperText={emailOk ? 'External: was not part of this meeting' : 'Enter an email address.'}
          />
          <TextField select size="small" label="Access ends after" value={settings.expiryDays} onChange={(e) => set({ expiryDays: Number(e.target.value) })}>
            {[7, 14, 30].map((days) => (
              <MenuItem key={days} value={days}>
                {days} days
              </MenuItem>
            ))}
          </TextField>

          <Divider />
          <Typography variant="h2">2. What to include</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <FormControlLabel disabled control={<Switch checked />} label="Summary (always included)" />
            <FormControlLabel control={<Switch checked={settings.includeActions} onChange={(e) => set({ includeActions: e.target.checked })} />} label="Action items" />
            <FormControlLabel control={<Switch checked={settings.includeQuestions} onChange={(e) => set({ includeQuestions: e.target.checked })} />} label="Open questions" />
            <Locked label="Recording" />
            <Locked label="Transcript" />
          </Box>

          {(settings.includeActions || settings.includeQuestions) && (
            <Box>
              <Typography variant="h3" component="p" id="unchecked-label">
                Items nobody has checked yet
              </Typography>
              <RadioGroup aria-labelledby="unchecked-label" value={settings.includeUnchecked ? 'all' : 'checked'} onChange={(e) => set({ includeUnchecked: e.target.value === 'all' })}>
                <FormControlLabel value="checked" control={<Radio size="small" />} label="Leave them out" />
                <FormControlLabel value="all" control={<Radio size="small" />} label="Include, labelled “AI draft”" />
              </RadioGroup>
              {heldBack > 0 && (
                <Typography variant="caption" component="p" sx={{ color: 'warning.main' }}>
                  Unchecked items being left out: {heldBack}
                </Typography>
              )}
            </Box>
          )}
        </Card>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
          {!summaryReady && (
            <Alert
              severity="warning"
              action={
                <Button color="inherit" size="small" onClick={stale ? props.onBack : props.onVerifySummary}>
                  {stale ? 'Fix summary' : 'I checked it'}
                </Button>
              }
            >
              {stale
                ? 'The summary still names the old owner of a task. Fix it before sharing.'
                : 'The summary is still an AI draft. Read it in the preview, then confirm.'}
            </Alert>
          )}

          <Box component="section" aria-labelledby="preview-title" sx={{ bgcolor: '#f1ecfc', borderRadius: '20px', p: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <VisibilityIcon color="primary" fontSize="small" />
              <Typography variant="h2" id="preview-title">
                Exactly what {settings.name.trim() || 'they'} will see
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
              Updates as you change the options. Nothing else is linked or attached.
            </Typography>
            <ConsultantPreview copy={copy} />
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mt: 1.5 }}>
              <BlockIcon fontSize="small" sx={{ color: 'text.secondary' }} />
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                <strong>Not shared:</strong> {excluded.join(' · ')}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, position: 'sticky', bottom: 8, p: 1.5, bgcolor: '#ffffff', boxShadow: '0 -6px 20px rgba(30, 20, 60, 0.12)', border: 1, borderColor: 'divider', borderRadius: '16px', zIndex: 1 }}>
            <Button onClick={props.onBack}>Cancel</Button>
            <Button variant="contained" disabled={!ready} onClick={props.onReview}>
              Review and share
            </Button>
          </Box>
        </Box>
      </Box>

      <Dialog open={props.confirming && ready} onClose={closeDialog} maxWidth="sm" fullWidth aria-labelledby="confirm-title">
        <DialogTitle id="confirm-title">Share outside the company?</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2 }}>
            <strong>{settings.name.trim() || settings.email}</strong> ({settings.email}) gets view-only access for {settings.expiryDays} days.
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <BulletList title="They will get" entries={included} />
            <BulletList title="They will not get" entries={excluded} />
          </Box>
          <FormControlLabel
            sx={{ mt: 1 }}
            control={<Checkbox checked={acknowledged} onChange={(e) => setAcknowledged(e.target.checked)} />}
            label="I checked the preview. It is fine to send outside."
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={closeDialog}>Go back</Button>
          <Button variant="contained" disabled={!acknowledged} onClick={() => props.onSend(copy)}>
            Share now
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default SharePage;
