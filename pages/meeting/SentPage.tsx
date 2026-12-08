import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import ConsultantPreview from './ConsultantPreview';
import type { SharedCopy, ShareSettings } from './shareModel';

export type Sent = { copy: SharedCopy; settings: ShareSettings };

type Props = { sent: Sent; onBack: () => void; onStop: () => void };

function SentPage({ sent, onBack, onStop }: Props) {
  const { copy, settings } = sent;
  return (
    <Box sx={{ maxWidth: 760, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <Card sx={{ display: 'flex', gap: 2 }}>
        <CheckCircleIcon color="success" sx={{ fontSize: 40 }} />
        <Box>
          <Typography variant="h1">Shared with {settings.name.trim() || settings.email}</Typography>
          <Typography>
            {settings.email} · view only · ends after {settings.expiryDays} days
          </Typography>
          <Typography sx={{ color: 'text.secondary' }}>The recording and transcript were not shared.</Typography>
          <Typography variant="body2" sx={{ color: 'warning.main', mt: 1 }}>
            Prototype only: nothing was actually sent to anyone.
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
            <Button variant="contained" onClick={onBack}>
              Back to meeting
            </Button>
            <Button variant="outlined" color="error" onClick={onStop}>
              Stop sharing
            </Button>
          </Box>
        </Box>
      </Card>
      <Box>
        <Typography variant="h2">Their copy</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
          A fixed copy from the moment you shared. Later edits do not reach it unless you share again.
        </Typography>
        <ConsultantPreview copy={copy} />
      </Box>
    </Box>
  );
}

export default SentPage;
