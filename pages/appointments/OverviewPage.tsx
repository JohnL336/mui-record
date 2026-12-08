// Frame 1: what has to happen, in which order, and the two ways to plan it.
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { FASTEST, INFO, isMorning, KINDS, MORNINGS, resultsDue, timeOf, when, type Plan } from './data';
import { kindColour } from './appointmentsTheme';
import { Heading, KindBadge, StatusChip } from './parts';

const NEEDS = {
  blood: 'Do this first. Nothing is needed before it.',
  ultrasound: 'Only after the blood test is completed.',
  specialist: 'Only after the ultrasound, and once both results can be seen.',
};

const OPTIONS = [
  {
    title: 'As soon as possible',
    plan: FASTEST,
    good: 'Finishes first: Sunday 11 April.',
    cost: '2 of the 3 appointments are in the afternoon.',
    spare: 'About 30 hours between the expected blood result and the specialist. A late result matters more.',
  },
  {
    title: 'Mornings only',
    plan: MORNINGS,
    good: 'All 3 appointments are in the morning.',
    cost: 'Finishes Thursday 15 April, 4 days later.',
    spare: 'About 5 days between the expected blood result and the specialist. More room for a late result.',
  },
];

type Props = {
  requested: boolean;
  onUse: (plan: Plan) => void;
  onChoose: () => void;
  onTimeline: () => void;
};

export default function OverviewPage({ requested, onUse, onChoose, onTimeline }: Props) {
  return (
    <>
      <Heading title="Your referral plan">
        Dr. Tom Reyes asked for three appointments. They have to happen in a set order.
      </Heading>

      <Box component="ol" aria-label="Order of appointments" sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 1, alignItems: 'stretch', listStyle: 'none', p: 0, m: 0, mb: 3 }}>
        {KINDS.map((kind, i) => (
            <Box component="li" key={kind} sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
              {i > 0 && <ArrowForwardIcon aria-label="then" sx={{ color: 'text.secondary', transform: { xs: 'rotate(90deg)', md: 'none' } }} />}
              <Card sx={{ p: 2, flex: 1, alignSelf: 'stretch', bgcolor: kindColour[kind], borderColor: 'transparent' }}>
                <KindBadge kind={kind} onTint />
                <Typography variant="h2" sx={{ mt: 1.5 }}>{i + 1}. {INFO[kind].name}</Typography>
                <Typography variant="body2">{INFO[kind].provider}</Typography>
                <Typography variant="body2" sx={{ mt: 1, fontWeight: 600 }}>{NEEDS[kind]}</Typography>
                <Typography variant="body2" sx={{ mt: 0.5 }}>{INFO[kind].result}.</Typography>
              </Card>
            </Box>
        ))}
      </Box>

      {requested ? (
        <Alert severity="info">
          You have already sent appointment requests. Follow and change them on the timeline.
          <Box sx={{ mt: 1 }}><Button variant="contained" onClick={onTimeline}>Open timeline</Button></Box>
        </Alert>
      ) : (
        <>
          <Typography variant="h2" sx={{ mb: 0.5 }}>You prefer mornings and want to finish soon. You cannot fully have both.</Typography>
          <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
            Pick what matters more. Nothing is booked until you send the requests.
          </Typography>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
            {OPTIONS.map((option) => (
              <Card key={option.title} sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5, borderStyle: 'dashed', borderColor: 'primary.main' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Typography variant="h2">{option.title}</Typography>
                  <StatusChip status="suggested" />
                </Box>
                <Box>
                  {KINDS.map((kind) => (
                    <Box key={kind} sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 2, py: 0.75, borderBottom: 1, borderColor: 'divider' }}>
                      <Typography variant="body2">{INFO[kind].name}</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {timeOf(option.plan[kind])} · {isMorning(option.plan[kind]) ? 'morning' : 'afternoon'}
                      </Typography>
                    </Box>
                  ))}
                  <Typography variant="caption" component="p" sx={{ mt: 0.75, color: 'text.secondary' }}>
                    Blood result expected from about {when(resultsDue(option.plan.blood))} (not guaranteed).
                  </Typography>
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2"><b>You gain:</b> {option.good}</Typography>
                  <Typography variant="body2"><b>You give up:</b> {option.cost}</Typography>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>{option.spare}</Typography>
                </Box>
                <Button variant="contained" onClick={() => onUse(option.plan)}>Use these times</Button>
              </Card>
            ))}
          </Box>
          <Button sx={{ mt: 2 }} onClick={onChoose}>Choose each time myself</Button>
        </>
      )}
    </>
  );
}
