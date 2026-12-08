import CloseIcon from '@mui/icons-material/Close';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { UNKNOWN } from './data';
import type { InviteStatus } from './data';

type Props = {
  open: boolean;
  status: InviteStatus;
  asked: boolean;
  onClose: () => void;
  onStatus: (status: InviteStatus) => void;
  onAsk: () => void;
};

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ mb: 1.25 }}>
      <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>{label}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 500, overflowWrap: 'anywhere' }}>{value}</Typography>
    </Box>
  );
}

// The details of the invitation Chris does not recognise.
function InviteDrawer({ open, status, asked, onClose, onStatus, onAsk }: Props) {
  const revoked = status === 'revoked';
  return (
    <Drawer anchor="right" open={open} onClose={onClose} slotProps={{ paper: { role: 'dialog', 'aria-label': 'Workspace invitation', sx: { width: { xs: '100%', sm: 460 }, borderRadius: { sm: '28px 0 0 28px' } } } }}>
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h2">Workspace invitation</Typography>
          <IconButton aria-label="Close" onClick={onClose}><CloseIcon /></IconButton>
        </Box>

        <Alert severity={revoked ? 'success' : 'warning'} sx={{ mb: 2 }}>
          {revoked
            ? 'Revoked. The link no longer works. This person never got in.'
            : 'Not accepted yet. This person cannot see anything right now.'}
        </Alert>

        <Fact label="Invited email" value={UNKNOWN.email} />
        <Fact label="Invited by" value={`${UNKNOWN.invitedBy}, ${UNKNOWN.sent}`} />
        <Fact label="Invited as" value={UNKNOWN.invitedAs} />
        {!revoked && <Fact label="Link works until" value={UNKNOWN.linkEnds} />}

        <Typography variant="h3" sx={{ mt: 2 }}>
          {revoked ? 'What they would have reached' : 'What they could reach if they accept'}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
          The whole workspace, not only this project.
        </Typography>
        {UNKNOWN.reach.map((r) => (
          <Box key={r.name} sx={{ borderTop: 1, borderColor: 'divider', py: 0.75 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{r.name}</Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>{r.detail}</Typography>
          </Box>
        ))}
        <Typography variant="body2" sx={{ borderTop: 1, borderColor: 'divider', pt: 1 }}>
          <b>Not included:</b> {UNKNOWN.noReach}
        </Typography>

        {!revoked && (
          <>
            <Typography variant="body2" sx={{ mt: 3, mb: 1.5 }}>
              There may be a good reason for this invitation. Revoking it stops the link and changes nothing about{' '}
              {UNKNOWN.invitedBy}’s access. It can be sent again later.
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              <Button variant="contained" color="error" onClick={() => onStatus('revoked')}>Revoke invitation</Button>
              <Button variant="outlined" onClick={onAsk} disabled={asked}>{asked ? 'Morgan asked' : 'Ask Morgan'}</Button>
              {status === 'pending' && <Button onClick={() => onStatus('expected')}>I recognise this</Button>}
            </Box>
          </>
        )}
        {asked && (
          <Alert severity="info" sx={{ mt: 2 }}>
            Sent to Morgan: “Did you invite {UNKNOWN.email}? Who is it for?”
            {!revoked && ' The link still works while you wait.'}
          </Alert>
        )}
        {revoked && !asked && (
          <Button variant="outlined" onClick={onAsk} sx={{ mt: 3 }}>Ask Morgan</Button>
        )}
      </Box>
    </Drawer>
  );
}

export default InviteDrawer;
