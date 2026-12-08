import { useState } from 'react';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { tint } from './accessTheme';
import Attention from './Attention';
import { ME, PERMISSIONS, ROLES, ROLE_HINT, UNKNOWN, can, wrapAtSign } from './data';
import type { InviteStatus, Member, Role } from './data';
import InviteDrawer from './InviteDrawer';
import Panel from './Panel';
import Stats from './Stats';

type Props = {
  members: Member[];
  search: string;
  status: InviteStatus;
  asked: boolean;
  log: string[];
  onStatus: (status: InviteStatus) => void;
  onAsk: () => void;
  onInvite: () => void;
  onRole: (id: string, role: Role) => void;
  onRemove: (id: string) => void;
};

const faces = [tint.peach, tint.blue, tint.pink, tint.green];

// One line saying whether this person's access differs from their role.
function accessNote(m: Member) {
  const off = PERMISSIONS.filter((p) => p.roles.includes(m.role) && !can(m, p)).length;
  if (off) return `${m.role} role, ${off} ${off === 1 ? 'permission' : 'permissions'} off for ${m.name}`;
  return `From the ${m.role} role`;
}

// Wide card: one line per person. Narrow card: stacked.
const row = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) 40px',
  alignItems: 'center',
  gap: 1.25,
  '@container (min-width: 540px)': { gridTemplateColumns: 'minmax(0, 1.4fr) 130px minmax(0, 1.2fr) 40px' },
};
const wide = (styles: object) => ({ '@container (min-width: 540px)': styles });

function MemberRow({ m, index, onRole, onRemove }: { m: Member; index: number } & Pick<Props, 'onRole' | 'onRemove'>) {
  const me = m.id === ME;
  return (
    <Box component="li" sx={{ ...row, bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: '18px', px: 1.5, py: 1.25, mb: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
        <Avatar sx={{ width: 36, height: 36, fontSize: 15, bgcolor: faces[index % faces.length], color: 'text.primary' }}>{m.name[0]}</Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.5 }}>
            <Typography variant="h3" component="p">{m.name}{me && ' (you)'}</Typography>
            {m.external && <Chip size="small" label="External" sx={{ bgcolor: tint.peach, color: 'warning.main' }} />}
            {m.pending && <Chip size="small" label="Not accepted yet" variant="outlined" />}
          </Box>
          <Typography variant="caption" component="p" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>{wrapAtSign(m.email)}</Typography>
        </Box>
      </Box>

      <TextField
        select
        size="small"
        fullWidth
        value={m.role}
        disabled={me}
        onChange={(e) => onRole(m.id, e.target.value as Role)}
        slotProps={{ select: { renderValue: (v) => v as string, SelectDisplayProps: { 'aria-label': `Role for ${m.name}` } } }}
        sx={{ order: 3, gridColumn: '1 / -1', ...wide({ order: 0, gridColumn: 'auto' }) }}
      >
        {ROLES.map((r) => (
          <MenuItem key={r} value={r} disabled={r === 'Admin' && m.external}>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>{r}</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {r === 'Admin' && m.external ? 'Not for external people' : ROLE_HINT[r]}
              </Typography>
            </Box>
          </MenuItem>
        ))}
      </TextField>

      <Box sx={{ order: 4, gridColumn: '1 / -1', ...wide({ order: 0, gridColumn: 'auto' }) }}>
        <Typography variant="body2">{me ? 'You can’t change your own role' : accessNote(m)}</Typography>
        <Typography variant="caption" component="p" sx={{ color: m.expires ? 'warning.main' : 'text.secondary', fontWeight: m.expires ? 700 : 400 }}>
          {m.expires ? `Ends ${m.expires}` : 'No end date'}
        </Typography>
      </Box>

      <Box sx={{ order: 2, ...wide({ order: 0 }) }}>
        {!me && (
          <Tooltip title={m.pending ? 'Cancel invitation' : 'Remove from project'}>
            <IconButton aria-label={`Remove ${m.name}`} onClick={() => onRemove(m.id)}><DeleteOutlineIcon fontSize="small" /></IconButton>
          </Tooltip>
        )}
      </Box>
    </Box>
  );
}

// Frame 1: who has access, and anything that needs Chris's attention.
function OverviewPage({ members, search, status, asked, log, onStatus, onAsk, onInvite, onRole, onRemove }: Props) {
  const [open, setOpen] = useState(false);
  const invited = members.filter((m) => m.pending).length;
  const wanted = search.trim().toLowerCase();
  const shown = members.filter((m) => `${m.name} ${m.email}`.toLowerCase().includes(wanted));

  return (
    <>
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          alignItems: 'start',
          gridTemplateColumns: 'minmax(0, 1fr)',
          gridTemplateAreas: '"attention" "members" "stats" "side"',
          '@media (min-width: 900px)': { gridTemplateColumns: '240px minmax(0, 1fr)', gridTemplateRows: 'auto 1fr auto', gridTemplateAreas: '"attention stats" "attention members" "side side"' },
          '@media (min-width: 1360px)': {
            gridTemplateColumns: '250px minmax(0, 1fr) 270px',
            gridTemplateRows: 'auto 1fr',
            gridTemplateAreas: '"attention stats side" "attention members side"',
          },
        }}
      >
        <Box sx={{ gridArea: 'attention', minWidth: 0 }}>
          <Attention members={members} status={status} onReview={() => setOpen(true)} onInvite={onInvite} />
        </Box>

        <Box sx={{ gridArea: 'stats', minWidth: 0 }}>
          <Stats members={members} />
        </Box>

        <Panel
          title="Members"
          action={<Typography variant="body2" sx={{ color: 'text.secondary' }}>{members.length - invited} members{invited > 0 && `, ${invited} invited`}</Typography>}
          sx={{ gridArea: 'members', minWidth: 0, containerType: 'inline-size' }}
        >
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {shown.map((m) => (
              <MemberRow key={m.id} m={m} index={members.indexOf(m)} onRole={onRole} onRemove={onRemove} />
            ))}
          </Box>
          {shown.length === 0 && <Typography variant="body2" sx={{ color: 'text.secondary' }}>Nobody on this project matches “{search}”.</Typography>}
        </Panel>

        <Box sx={{ gridArea: 'side', minWidth: 0, containerType: 'inline-size' }}>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'minmax(0, 1fr)', '@container (min-width: 600px)': { gridTemplateColumns: '1fr 1fr', alignItems: 'start' } }}>
            <Panel title="Workspace invitations">
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>Wider than this project.</Typography>
              <Box sx={{ border: 1, borderColor: 'divider', borderRadius: '16px', p: 1.5 }}>
                <Typography variant="h3" component="p" sx={{ overflowWrap: 'anywhere' }}>{wrapAtSign(UNKNOWN.email)}</Typography>
                <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mb: 1 }}>Invited by {UNKNOWN.invitedBy} · {UNKNOWN.sent}</Typography>
                <Chip
                  size="small"
                  sx={{ bgcolor: status === 'revoked' ? '#e7ebf0' : status === 'expected' ? tint.blue : tint.peach, color: status === 'pending' ? 'warning.main' : 'text.primary' }}
                  label={status === 'revoked' ? 'Revoked' : status === 'expected' ? 'Pending · recognised' : 'Pending · not recognised'}
                />
              </Box>
              <Button endIcon={<ChevronRightIcon />} onClick={() => setOpen(true)} sx={{ mt: 1 }}>See details</Button>
            </Panel>

            <Panel title="Recent activity">
              {log.map((line, i) => {
                const [what, when] = line.split(' · ');
                return (
                  <Box key={log.length - i} sx={{ display: 'flex', gap: 1.25, border: 1, borderColor: 'divider', borderRadius: '16px', p: 1.5, mb: 1 }}>
                    <Avatar sx={{ width: 30, height: 30, fontSize: 13, bgcolor: what.startsWith('Chris') ? '#ffb52e' : tint.pink, color: 'text.primary' }}>{what[0]}</Avatar>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>{wrapAtSign(what)}</Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>{when}</Typography>
                    </Box>
                  </Box>
                );
              })}
            </Panel>
          </Box>
        </Box>
      </Box>

      <InviteDrawer open={open} status={status} asked={asked} onClose={() => setOpen(false)} onStatus={onStatus} onAsk={onAsk} />
    </>
  );
}

export default OverviewPage;
