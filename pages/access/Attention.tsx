import type { ReactNode } from 'react';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import ScheduleIcon from '@mui/icons-material/ScheduleOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import WarningAmberIcon from '@mui/icons-material/WarningAmberOutlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { tint, vivid } from './accessTheme';
import { UNKNOWN, wrapAtSign } from './data';
import type { InviteStatus, Member } from './data';
import Panel from './Panel';

type Props = { members: Member[]; status: InviteStatus; onReview: () => void; onInvite: () => void };

function Note({ colour, badge, icon, title, children }: { colour: string; badge: string; icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <Box sx={{ bgcolor: colour, borderRadius: '18px', p: 1.5, mb: 1.5 }}>
      <Avatar sx={{ width: 30, height: 30, bgcolor: badge, mb: 1 }}>{icon}</Avatar>
      <Typography variant="h3" sx={{ mb: 0.5 }}>{title}</Typography>
      <Typography variant="body2" component="div" sx={{ color: 'text.secondary', overflowWrap: 'anywhere' }}>{children}</Typography>
    </Box>
  );
}

// The left-hand column: what Chris should look at.
function Attention({ members, status, onReview, onInvite }: Props) {
  const temporary = members.filter((m) => m.expires);
  const admins = members.filter((m) => m.role === 'Admin').map((m) => m.name);

  return (
    <Panel
      title="Needs attention"
      action={
        <Tooltip title="Invite contractor">
          <IconButton aria-label="Invite contractor" onClick={onInvite} sx={{ border: 1, borderColor: 'divider' }}><AddIcon /></IconButton>
        </Tooltip>
      }
    >
      {status === 'pending' ? (
        <Note colour={tint.peach} badge={vivid.orange} icon={<WarningAmberIcon fontSize="small" />} title="Check a workspace invitation">
          {UNKNOWN.invitedBy} invited {wrapAtSign(UNKNOWN.email)}. It has not been accepted yet.
          <Box sx={{ mt: 1 }}>
            <Button size="small" variant="contained" onClick={onReview}>Review invitation</Button>
          </Box>
        </Note>
      ) : (
        <Note colour={tint.green} badge={vivid.green} icon={<CheckCircleOutlineIcon fontSize="small" />} title={status === 'revoked' ? 'Invitation revoked' : 'Invitation recognised'}>
          {status === 'revoked' ? 'The unknown link no longer works.' : 'You marked it as expected. It is still pending.'}
        </Note>
      )}

      <Note colour={tint.blue} badge={vivid.blue} icon={<ScheduleIcon fontSize="small" />} title="Temporary access">
        {temporary.length === 0 && 'Nobody has temporary access yet.'}
        {temporary.map((m) => (
          <Box key={m.id}>{m.name}’s access ends {m.expires}.</Box>
        ))}
      </Note>

      <Note colour={tint.pink} badge={vivid.purple} icon={<ShieldOutlinedIcon fontSize="small" />} title={`${admins.length} ${admins.length === 1 ? 'admin' : 'admins'}`}>
        {admins.join(' and ')}. {admins.length === 1 ? 'Consider naming a second one.' : 'Admins can change or remove each other.'}
      </Note>

      <Button variant="outlined" fullWidth onClick={onInvite}>Invite contractor</Button>
    </Panel>
  );
}

export default Attention;
