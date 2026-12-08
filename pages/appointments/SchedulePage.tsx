// Frame 2: choose one time for each appointment, then send the requests.
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { blocked, INFO, isMorning, KINDS, resultsDue, slotsOf, timeOf, when, type Picks, type Plan, type SlotId } from './data';
import { Heading, KindBadge, SlotButton, StatusChip } from './parts';

type Props = {
  picks: Picks;
  cleared: string;
  requested: boolean;
  onPick: (id: SlotId) => void;
  onRequest: (plan: Plan) => void;
  onTimeline: () => void;
};

export default function SchedulePage({ picks, cleared, requested, onPick, onRequest, onTimeline }: Props) {
  const complete = KINDS.every((k) => picks[k]);

  if (requested) {
    return (
      <>
        <Heading title="Choose times" />
        <Alert severity="info" sx={{ mb: 2 }}>
          Your requests have been sent. To change a time, use “Change time” on the timeline: it shows what else is affected first.
        </Alert>
        <Button variant="contained" onClick={onTimeline}>Open timeline</Button>
      </>
    );
  }

  return (
    <>
      <Heading title="Choose times">One time for each. Times that would break the order are switched off, with the reason.</Heading>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 300px' }, alignItems: 'start' }}>
        <Box sx={{ display: 'grid', gap: 2 }}>
          {cleared && <Alert severity="warning">{cleared}</Alert>}
          {KINDS.map((kind, i) => (
            <Card key={kind} sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mb: 1.5 }}>
                <KindBadge kind={kind} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="h2">{i + 1}. {INFO[kind].name}</Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {INFO[kind].provider} · booked through {INFO[kind].system}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
                {slotsOf(kind).map((id) => (
                  <SlotButton key={id} title={timeOf(id)} chosen={picks[kind] === id} why={blocked(id, picks)} onClick={() => onPick(id)}>
                    {isMorning(id) ? 'Morning (you prefer this)' : 'Afternoon'}
                    {kind === 'blood' && ` · result from about ${when(resultsDue(id))}`}
                  </SlotButton>
                ))}
              </Box>
            </Card>
          ))}
        </Box>

        <Card sx={{ p: 2, position: { lg: 'sticky' }, top: { lg: 16 } }}>
          <Typography variant="h2" sx={{ mb: 1 }}>Your choice</Typography>
          {KINDS.map((kind) => (
            <Box key={kind} sx={{ py: 1, borderBottom: 1, borderColor: 'divider' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>{INFO[kind].name}</Typography>
              <Typography sx={{ fontWeight: 600, mb: 0.5 }}>{picks[kind] ? timeOf(picks[kind]) : 'Not chosen'}</Typography>
              {picks[kind] && <StatusChip status="suggested" />}
            </Box>
          ))}
          {picks.blood && picks.specialist && (
            <Alert severity="info" sx={{ mt: 1.5 }}>
              The specialist time depends on the blood result, expected from about {when(resultsDue(picks.blood))}. The lab can be late.
            </Alert>
          )}
          <Typography variant="body2" sx={{ my: 1.5 }}>
            Each provider confirms separately. The specialist is asked only after both examinations are confirmed.
          </Typography>
          <Button fullWidth variant="contained" disabled={!complete} onClick={() => onRequest(picks as Plan)}>
            Request 3 appointments
          </Button>
        </Card>
      </Box>
    </>
  );
}
