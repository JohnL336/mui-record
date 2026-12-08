import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { COLLEAGUES, KIND_LABEL, PROPOSAL_STARTS, allOverlaps, attendeesText, clashes, complete, heldSlot, othersFree, outcome, range } from './data';
import type { Choice, Choices, Invite, Kind } from './data';
import { Attendance, ColumnTitle, Letter } from './parts';

type Props = {
  invite: Invite;
  choices: Choices;
  onKind: (kind: Kind) => void;
  onDetail: (choice: Choice) => void;
};

// One invitation: the facts, a suggestion with its reason, and Daniel's answer.
function ResponseCard({ invite, choices, onKind, onDetail }: Props) {
  const choice = choices[invite.id];
  const held = choice && heldSlot(invite, choice);
  const doubled = held ? clashes(invite.id, held, choices) : [];

  return (
    <Box component="section" aria-label={invite.title}>
    <ColumnTitle>{invite.required ? 'REQUIRED' : 'OPTIONAL'}</ColumnTitle>
    <Card sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <Letter letter={invite.letter} color={invite.color} />
          <Typography variant="h3" component="h2">{invite.title}</Typography>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 700 }}>{range(invite.start, invite.end)}</Typography>
          <Attendance invite={invite} />
        </Box>
        <Typography variant="body2">{attendeesText(invite)}</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>Organiser: {invite.organiser}</Typography>
      </Box>

      <Box sx={{ minHeight: { md: 112 } }}>
        {allOverlaps(invite).map((o) => (
          <Typography key={o.title} variant="body2" sx={{ color: o.note === 'invitation' ? 'warning.main' : 'error.main' }}>
            Overlaps {o.title}{o.note === 'invitation' ? ' (invitation)' : ''}, {range(o.start, o.end)}
          </Typography>
        ))}
      </Box>

      <Box sx={{ bgcolor: '#eaf1fe', borderRadius: 2, p: 1.25, minHeight: { md: 132 } }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>Suggestion: {invite.suggestion}</Typography>
        <Typography variant="body2">{invite.reason}</Typography>
      </Box>

      <RadioGroup aria-label={`Your response to ${invite.title}`} value={choice?.kind ?? ''} onChange={(e) => onKind(e.target.value as Kind)}>
        {(Object.keys(KIND_LABEL) as Kind[]).map((kind) => (
          // Each answer is a pale row; the chosen one gets the invitation's colour on its edge.
          <FormControlLabel
            key={kind}
            value={kind}
            control={<Radio size="small" />}
            label={<Typography variant="body2" sx={{ fontWeight: 600 }}>{KIND_LABEL[kind]}</Typography>}
            sx={{ mx: 0, mb: 0.5, pr: 0.5, borderRadius: 1, bgcolor: '#f3f7fe', borderRight: '3px solid', borderColor: choice?.kind === kind ? invite.color : 'transparent' }}
          />
        ))}
      </RadioGroup>

      {choice?.kind === 'propose' && (
        <TextField select size="small" label="New time (today)" value={choice.start ?? ''} onChange={(e) => onDetail({ ...choice, start: Number(e.target.value) })}>
          {PROPOSAL_STARTS.filter((s) => s !== invite.start).map((start) => {
            const busy = clashes(invite.id, { start, end: start + 60 }, choices);
            return (
              <MenuItem key={start} value={start} disabled={busy.length > 0}>
                {range(start, start + 60)} · {busy.length ? `you: ${busy[0].title}` : othersFree(invite, start)}
              </MenuItem>
            );
          })}
        </TextField>
      )}

      {choice?.kind === 'delegate' && (
        <TextField select size="small" label="Who could attend instead?" value={choice.colleague ?? ''} onChange={(e) => onDetail({ ...choice, colleague: e.target.value })}>
          {COLLEAGUES.map((c) => {
            const busy = c.busy.includes(invite.id);
            return (
              <MenuItem key={c.name} value={c.name} disabled={busy}>
                {c.name} · {busy ? 'busy then' : `free · ${c.role}`}
              </MenuItem>
            );
          })}
        </TextField>
      )}

      {choice && choice.kind !== 'accept' && (
        <TextField size="small" label="Note (optional)" multiline value={choice.note ?? ''} onChange={(e) => onDetail({ ...choice, note: e.target.value })} />
      )}

      {doubled.length > 0 && (
        <Alert severity="error">
          You would be double-booked with {doubled.map((o) => `${o.title} (${range(o.start, o.end)})`).join(' and ')}.
        </Alert>
      )}
      {choice && complete(choice) && (
        <Typography variant="body2" sx={{ color: 'text.secondary' }} aria-live="polite">{outcome(invite, choice)}</Typography>
      )}
    </Card>
    </Box>
  );
}

export default ResponseCard;
