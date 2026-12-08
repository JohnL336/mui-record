import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { FIXED, INVITES, allOverlaps, range } from './data';
import type { Invite } from './data';
import { Row } from './parts';

// A made-up badge: two tilted squares and a dot.
function Badge() {
  const square = { position: 'absolute', width: 28, height: 28, borderRadius: 2.5, transform: 'rotate(45deg)', left: 14 } as const;
  return (
    <Box aria-hidden sx={{ position: 'relative', width: 56, height: 56, mx: 'auto', mb: 1.5 }}>
      <Box sx={{ ...square, top: 3, bgcolor: '#1fc7d4' }} />
      <Box sx={{ ...square, top: 23, bgcolor: '#d4388f', opacity: 0.9 }} />
      <Box sx={{ ...square, top: 13, bgcolor: '#1565e0', opacity: 0.85 }} />
      <Box sx={{ position: 'absolute', top: 22, left: 23, width: 10, height: 10, borderRadius: '50%', bgcolor: '#f2b02c' }} />
    </Box>
  );
}

// How much of an invitation's own time overlaps something else.
function overlapShare(invite: Invite) {
  let covered = 0;
  for (let t = invite.start; t < invite.end; t += 30)
    if (allOverlaps(invite).some((o) => o.start <= t && o.end > t)) covered += 30;
  return Math.round((covered / (invite.end - invite.start)) * 100);
}

// Hours between 09:00 and 17:00, before any reply.
const DAY = [
  { label: 'Booked', hours: 3, color: '#f2b02c' },
  { label: 'Invited', hours: 3, color: '#8452dd' },
  { label: 'Free', hours: 5, color: '#1565e0' },
];

const heading = { mb: 1 };

function SideRail() {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: '1fr' }, gap: 3, alignContent: 'start' }}>
      <Box sx={{ textAlign: 'center' }}>
        <Badge />
        <Typography variant="h1" component="p" sx={{ fontSize: 17 }}>Daniel</Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>Project manager</Typography>
      </Box>

      <Box>
        <Typography variant="h2" component="h2" sx={heading}>Plan</Typography>
        {FIXED.map((e) => (
          <Row key={e.id} edge={e.color}>
            <Typography variant="caption">
              <strong>{range(e.start, e.end)}</strong>
              <br />
              {e.title}
            </Typography>
          </Row>
        ))}
      </Box>

      <Box>
        <Typography variant="h2" component="h2">Overlap</Typography>
        <Typography variant="caption" component="p" sx={{ color: 'text.secondary', ...heading }}>Share of each invitation</Typography>
        <Box sx={{ display: 'flex', justifyContent: 'space-around' }}>
          {INVITES.map((i) => (
            <Box key={i.id} sx={{ textAlign: 'center' }}>
              <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                <CircularProgress variant="determinate" enableTrackSlot value={overlapShare(i)} size={50} thickness={5} aria-label={`${i.title}: ${overlapShare(i)}% overlaps`} sx={{ color: i.color }} />
                <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography sx={{ fontSize: 10.5, fontWeight: 700 }}>{overlapShare(i)}%</Typography>
                </Box>
              </Box>
              <Typography component="p" sx={{ fontSize: 13, fontWeight: 800, color: i.color }}>{i.letter}</Typography>
            </Box>
          ))}
        </Box>
      </Box>

      <Box>
        <Typography variant="h2" component="h2">Hours today</Typography>
        <Typography variant="caption" component="p" sx={{ color: 'text.secondary', ...heading }}>09:00–17:00, before replying</Typography>
        <Box sx={{ display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end' }}>
          {DAY.map((d) => (
            <Box key={d.label} sx={{ textAlign: 'center' }}>
              <Box sx={{ width: 14, height: d.hours * 14, borderRadius: 999, bgcolor: d.color, mx: 'auto', mb: 0.75 }} />
              <Typography sx={{ fontSize: 13, fontWeight: 800 }}>{d.hours} h</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>{d.label}</Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

export default SideRail;
