import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { formatDate } from './meetingData';
import type { SharedCopy } from './shareModel';

function Unchecked() {
  return <Chip size="small" variant="outlined" color="secondary" label="AI draft · not verified" sx={{ borderStyle: 'dashed', ml: 1 }} />;
}

function Nothing({ what }: { what: string }) {
  return (
    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
      None included: no {what} has been checked yet.
    </Typography>
  );
}

// The page as the consultant sees it.
function ConsultantPreview({ copy }: { copy: SharedCopy }) {
  return (
    <Box sx={{ bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: 3, p: 3 }}>
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        Shared by Morgan Lee · view only
      </Typography>
      <Typography variant="h2" component="h3">
        {copy.title}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
        {copy.date}
      </Typography>

      <Typography variant="h3" component="h4">
        Summary
      </Typography>
      <Box component="ul" sx={{ mt: 0.5, mb: 0, pl: 2.5 }}>
        {copy.summary.map((text, index) => (
          <Typography component="li" variant="body2" key={index}>
            {text}
          </Typography>
        ))}
      </Box>

      {copy.actions && (
        <>
          <Divider sx={{ my: 2 }} />
          <Typography variant="h3" component="h4">
            Action items ({copy.actions.length})
          </Typography>
          {copy.actions.length === 0 && <Nothing what="action item" />}
          <Box component="ul" sx={{ mt: 0.5, mb: 0, pl: 2.5 }}>
            {copy.actions.map((a) => (
              <Typography component="li" variant="body2" key={a.id} sx={{ mb: 0.5 }}>
                {a.task} · <strong>{a.owner}</strong> · due {formatDate(a.due)}
                {!a.checked && <Unchecked />}
              </Typography>
            ))}
          </Box>
        </>
      )}

      {copy.questions && (
        <>
          <Divider sx={{ my: 2 }} />
          <Typography variant="h3" component="h4">
            Open questions ({copy.questions.length})
          </Typography>
          {copy.questions.length === 0 && <Nothing what="question" />}
          <Box component="ul" sx={{ mt: 0.5, mb: 0, pl: 2.5 }}>
            {copy.questions.map((q) => (
              <Typography component="li" variant="body2" key={q.id} sx={{ mb: 0.5 }}>
                {q.text}
                {!q.checked && <Unchecked />}
              </Typography>
            ))}
          </Box>
        </>
      )}
    </Box>
  );
}

export default ConsultantPreview;
