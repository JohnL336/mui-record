import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { pilates, schedule, studio, yoga } from './classData';
import SpotsChip from './SpotsChip';

type Props = {
  onWaitlist: boolean;
  yogaBooked: boolean;
  onToggleWaitlist: () => void;
  onBookYoga: () => void;
};

function ScheduleScreen({ onWaitlist, yogaBooked, onToggleWaitlist, onBookYoga }: Props) {
  const spotsLeft = yogaBooked ? yoga.spotsLeft - 1 : yoga.spotsLeft;
  const rows = [
    {
      ...pilates,
      chip: <SpotsChip label={`Full · ${pilates.peopleOnWaitlist} on waitlist`} />,
      action: (
        <Button variant="outlined" size="large" fullWidth onClick={onToggleWaitlist}>
          {onWaitlist ? 'Leave waitlist' : 'Join waitlist'}
        </Button>
      ),
    },
    {
      ...yoga,
      chip: <SpotsChip warning label={`${spotsLeft} ${spotsLeft === 1 ? 'spot' : 'spots'} left`} />,
      action: (
        <Button variant="contained" size="large" fullWidth disableElevation disabled={yogaBooked} onClick={onBookYoga}>
          {yogaBooked ? 'Booked' : 'Book Yoga'}
        </Button>
      ),
    },
  ];

  return (
    <Box sx={{ maxWidth: 1100, mx: 'auto', px: 0, py: 4 }}>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 700, fontSize: { xs: '1.5rem', sm: '2rem' } }}>
        {schedule.date} {schedule.year}
      </Typography>
      <Typography sx={{ color: 'text.secondary' }}>Class schedule · 2 classes after work</Typography>
      <Stack direction="row" spacing={1} sx={{ mt: 2, mb: 3, flexWrap: 'wrap', rowGap: 1, '& > *': { ml: '0 !important', mr: 1 } }}>
        <Chip label={schedule.timeFilter} sx={{ bgcolor: '#e3f2fd', color: 'primary.main', fontWeight: 500 }} />
        <Chip label={`${studio.location} location, ${studio.address}`} sx={{ fontWeight: 500 }} />
      </Stack>
      <Stack spacing={2}>
        {rows.map((row) => (
          <Card
            key={row.name}
            variant="outlined"
            sx={{
              display: 'grid',
              // The same fixed columns in both cards keeps them aligned.
              // On a phone each card becomes one column: time, class, availability, button.
              gridTemplateColumns: { xs: '1fr', sm: '154px 1fr 234px 170px' },
              rowGap: { xs: 1.5, sm: 0 },
              justifyItems: { xs: 'start', sm: 'stretch' },
              alignItems: 'center',
              minHeight: 106,
              px: { xs: 2, sm: 3 },
              py: 2,
              '& > .MuiButton-root': { justifySelf: 'stretch' },
            }}
          >
            <div>
              <Typography sx={{ fontSize: '1.5rem', fontWeight: 700 }}>{row.startTime}</Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                to {row.endTime}
              </Typography>
            </div>
            <div>
              <Typography variant="h6" component="h2" sx={{ fontWeight: 700 }}>
                {row.name}
              </Typography>
              <Typography sx={{ color: 'text.secondary' }}>
                {row.duration} · {row.level} · {row.instructor} · {row.room}
              </Typography>
            </div>
            {row.chip}
            {row.action}
          </Card>
        ))}
      </Stack>
      <Typography sx={{ mt: 2.5, color: 'text.secondary' }}>{schedule.membershipNote}</Typography>
      {onWaitlist && (
        <Alert severity="info" sx={{ mt: 3 }}>
          You are number {pilates.peopleOnWaitlist + 1} on the {pilates.name} waitlist. This is not a
          booking. If a spot opens, we email you and you choose whether to take it. {pilates.name} ends
          at {pilates.endTime} and overlaps {yoga.name}, so accepting it would replace a {yoga.name}{' '}
          booking.
          <Typography variant="body2" sx={{ mt: 1 }}>
            Email is not working in this prototype. Nothing will be sent.
          </Typography>
        </Alert>
      )}
    </Box>
  );
}

export default ScheduleScreen;
