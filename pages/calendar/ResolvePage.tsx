import { useState } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { INVITES, KIND_LABEL, clashes, complete, heldSlot, outcome, range } from './data';
import type { Choice, Choices, Invite, InviteId, Kind } from './data';
import ResponseCard from './ResponseCard';
import { Gantt } from './Gantt';
import { arrivalRows, columns } from './rows';

type Props = {
  choices: Choices;
  sentBefore: boolean;
  onChoices: (choices: Choices) => void;
  onSend: () => void;
  onBack: () => void;
};

const actions = { px: 3, pb: 2, flexWrap: 'wrap', gap: 1, '& > :not(style) ~ :not(style)': { ml: 0 } };

// Frame 2: decide on every invitation, then review them all before anything is sent.
function ResolvePage({ choices, sentBefore, onChoices, onSend, onBack }: Props) {
  const [warning, setWarning] = useState<{ invite: Invite; kind: 'accept' | 'tentative' } | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const missing = INVITES.filter((i) => !complete(choices[i.id]));

  const set = (id: InviteId, choice: Choice) => onChoices({ ...choices, [id]: choice });

  function pick(invite: Invite, kind: Kind) {
    // Accepting over something else always stops here first.
    if ((kind === 'accept' || kind === 'tentative') && clashes(invite.id, invite, choices).length) {
      setWarning({ invite, kind });
      return;
    }
    set(invite.id, { kind });
  }

  return (
    <>
      <Button startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ mb: 1 }}>Back to calendar</Button>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
        Choose a response for each invitation. Attendee numbers are one fact to weigh, not a ranking. Suggestions are not selected for you.
      </Typography>
      {sentBefore && (
        <Alert severity="info" sx={{ mb: 2 }}>You have already sent responses. Changes here are only sent when you review and send again.</Alert>
      )}
      <Gantt rows={arrivalRows} />
      <Box sx={{ ...columns(3), mt: 2 }}>
        {INVITES.map((i) => (
          <ResponseCard key={i.id} invite={i} choices={choices} onKind={(kind) => pick(i, kind)} onDetail={(c) => set(i.id, c)} />
        ))}
      </Box>

      <Card sx={{ position: 'sticky', bottom: 8, mt: 2, p: 1.5, border: 1, borderColor: 'divider', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1, zIndex: 2 }}>
        <Box aria-live="polite" sx={{ flex: '1 1 220px' }}>
          <Typography variant="h3" component="p">{INVITES.length - missing.length} of 3 responses ready · nothing sent yet</Typography>
          <LinearProgress variant="determinate" aria-label="Responses ready" value={((INVITES.length - missing.length) / INVITES.length) * 100} sx={{ my: 0.75, maxWidth: 360 }} />
          {missing.length > 0 && (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>Still needed: {missing.map((i) => i.title).join(', ')}</Typography>
          )}
        </Box>
        <Button variant="contained" size="large" disabled={missing.length > 0} onClick={() => setReviewing(true)}>Review responses</Button>
      </Card>

      <Dialog open={!!warning} onClose={() => setWarning(null)} maxWidth="xs" fullWidth aria-labelledby="overlap-title">
        {warning && (
          <>
            <DialogTitle id="overlap-title">This would double-book you</DialogTitle>
            <DialogContent>
              <Typography variant="body1" sx={{ mb: 1.5 }}>
                {warning.invite.title}, {range(warning.invite.start, warning.invite.end)}, overlaps:
              </Typography>
              {clashes(warning.invite.id, warning.invite, choices).map((o) => (
                <Alert key={o.title} severity="error" sx={{ mb: 1 }}>
                  <strong>{o.title}</strong>, {range(o.start, o.end)} ({o.end - o.start} min) · {o.note}
                </Alert>
              ))}
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Nothing else will be changed or declined for you.
                {warning.kind === 'tentative' && ' A tentative yes still puts both in your calendar.'}
              </Typography>
            </DialogContent>
            <DialogActions sx={actions}>
              <Button
                color="error"
                onClick={() => {
                  set(warning.invite.id, { kind: warning.kind });
                  setWarning(null);
                }}
              >
                {warning.kind === 'accept' ? 'Accept anyway' : 'Accept tentatively anyway'}
              </Button>
              <Button variant="contained" autoFocus onClick={() => setWarning(null)}>Choose something else</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      <Dialog open={reviewing} onClose={() => setReviewing(false)} maxWidth="sm" fullWidth aria-labelledby="review-title">
        <DialogTitle id="review-title">Review before sending</DialogTitle>
        <DialogContent>
          {INVITES.map((i) => {
            const c = choices[i.id];
            if (!c || !complete(c)) return null;
            const held = heldSlot(i, c);
            const doubled = held ? clashes(i.id, held, choices) : [];
            return (
              <Box key={i.id} sx={{ borderTop: 1, borderColor: 'divider', py: 1.25 }}>
                <Typography variant="h3">{i.title}: {KIND_LABEL[c.kind]}</Typography>
                <Typography variant="body2">{outcome(i, c)}</Typography>
                {c.note && <Typography variant="body2" sx={{ color: 'text.secondary' }}>Your note: “{c.note}”</Typography>}
                {doubled.length > 0 && (
                  <Alert severity="error" sx={{ mt: 0.75 }}>
                    Double-booked with {doubled.map((o) => `${o.title} (${range(o.start, o.end)})`).join(' and ')}
                  </Alert>
                )}
              </Box>
            );
          })}
        </DialogContent>
        <DialogActions sx={actions}>
          <Button onClick={() => setReviewing(false)}>Keep editing</Button>
          <Button variant="contained" onClick={onSend}>Send 3 responses</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default ResolvePage;
