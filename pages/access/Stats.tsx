import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { vivid } from './accessTheme';
import { PERMISSIONS, ROLES, can } from './data';
import type { Member, PermId } from './data';
import Panel from './Panel';

const roleColour = { Admin: vivid.orange, Editor: vivid.blue, Viewer: '#c9d2dc' };

const SENSITIVE: { id: PermId; label: string; colour: string }[] = [
  { id: 'seeMoney', label: 'See money', colour: vivid.purple },
  { id: 'invite', label: 'Invite people', colour: vivid.blue },
  { id: 'delete', label: 'Delete work', colour: vivid.red },
  { id: 'members', label: 'Manage people', colour: vivid.yellow },
];

// One slice of the ring. Slices are laid on top of each other, each turned to its own start.
function Slice({ from, size, colour }: { from: number; size: number; colour: string }) {
  return (
    <Box sx={{ position: 'absolute', inset: 0, transform: `rotate(${from * 3.6}deg)` }}>
      <CircularProgress variant="determinate" value={size} size={136} thickness={7} aria-hidden sx={{ color: colour }} />
    </Box>
  );
}

// Two small charts: who has which role, and who can do the risky things.
function Stats({ members }: { members: Member[] }) {
  const joined = members.filter((m) => !m.pending);
  const total = joined.length;
  const counts = ROLES.map((role) => ({ role, n: joined.filter((m) => m.role === role).length }));
  const parts = counts.map((c, i) => ({
    ...c,
    from: (counts.slice(0, i).reduce((sum, x) => sum + x.n, 0) / total) * 100,
    size: (c.n / total) * 100,
  }));

  return (
    <Box sx={{ containerType: 'inline-size', minWidth: 0 }}>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'minmax(0, 1fr)', '@container (min-width: 520px)': { gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 3fr)' } }}>
        <Panel title="Roles overview">
          <Box role="img" aria-label={counts.map((c) => `${c.n} ${c.role}`).join(', ')} sx={{ position: 'relative', width: 136, height: 136, mx: 'auto', mb: 1.5 }}>
            {parts.filter((p) => p.n > 0).map((p) => (
              <Slice key={p.role} from={p.from} size={Math.max(p.size - 1.5, 0)} colour={roleColour[p.role]} />
            ))}
            <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeContent: 'center', textAlign: 'center' }}>
              <Typography sx={{ fontSize: 28, lineHeight: 1 }}>{total}</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>members</Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 1.5 }}>
            {parts.map((p) => (
              <Box key={p.role} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: roleColour[p.role] }} />
                <Typography variant="body2">{p.role}: {p.n}</Typography>
              </Box>
            ))}
          </Box>
        </Panel>

        <Panel title="Who can do sensitive things">
          {SENSITIVE.map((s) => {
            const permission = PERMISSIONS.find((p) => p.id === s.id)!;
            const n = joined.filter((m) => can(m, permission)).length;
            return (
              <Box key={s.id} sx={{ mb: 1.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mb: 0.5 }}>
                  <Typography variant="body2">{s.label}</Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>{n} of {total}</Typography>
                </Box>
                <LinearProgress variant="determinate" value={(n / total) * 100} aria-label={s.label} sx={{ '& .MuiLinearProgress-bar': { bgcolor: s.colour } }} />
              </Box>
            );
          })}
        </Panel>
      </Box>
    </Box>
  );
}

export default Stats;
