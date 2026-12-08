import CloudDownloadOutlinedIcon from '@mui/icons-material/CloudDownloadOutlined';
import EuroIcon from '@mui/icons-material/Euro';
import EventIcon from '@mui/icons-material/Event';
import StorageIcon from '@mui/icons-material/Storage';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import AppShell from './AppShell';
import type { Shell } from './AppShell';
import { FREE_LIMIT, PRICE, PRO_LIMIT, RENEWAL, TODAY, USED, USER, monthsLabel, resumeDate } from './data';
import type { Action, Choice } from './data';
import DownloadFiles from './DownloadFiles';
import SideCard from './SideCard';
import StorageMeter from './StorageMeter';

type Props = {
  shell: Shell;
  done: Choice | null; // what has already been confirmed, if anything
  downloadRequested: boolean;
  onDownload: () => void;
  onStart: (action: Action) => void;
  onUndo: () => void;
};

function statusOf(done: Choice | null) {
  if (!done) return { tag: 'Active', color: 'success', billing: `Renews on ${RENEWAL} for ${PRICE}.`, next: 'Renews', date: '15 Dec' } as const;
  if (done.action === 'pause')
    return {
      tag: `Pause starts ${RENEWAL}`,
      color: 'warning',
      billing: `Paused for ${monthsLabel(done.months)}. ${PRICE} a month restarts on ${resumeDate(done.months)}.`,
      next: 'Pauses',
      date: '15 Dec',
    } as const;
  if (done.timing === 'now')
    return { tag: 'Cancelled', color: 'default', billing: `Professional ended on ${TODAY}. No further charges.`, next: 'Ended', date: '7 Dec' } as const;
  return { tag: `Ends ${RENEWAL}`, color: 'warning', billing: `You keep Professional until ${RENEWAL}. No further charges.`, next: 'Ends', date: '15 Dec' } as const;
}

// Frame 1: subscription management.
function OverviewPage({ shell, done, downloadRequested, onDownload, onStart, onUndo }: Props) {
  const { endedNow, onPrototype } = shell;
  const { tag, color, billing, next, date } = statusOf(done);
  const plan = endedNow ? 'Free' : 'Professional';
  const price = endedNow ? '€0' : PRICE;
  const limit = endedNow ? FREE_LIMIT : PRO_LIMIT;

  const tiles = [
    { label: 'Plan', value: endedNow ? 'Free' : 'Pro', icon: <WorkspacePremiumIcon />, color: 'error.main' },
    { label: 'Per month', value: price, icon: <EuroIcon />, color: 'secondary.main' },
    { label: next, value: date, icon: <EventIcon />, color: 'success.main' },
    { label: 'Used', value: `${USED} GB`, icon: <StorageIcon />, color: 'info.main' },
  ];

  const aside = (
    <>
      <SideCard title="Storage">
        <Box sx={{ position: 'relative', width: 130, mx: 'auto', mb: 2 }}>
          <CircularProgress
            variant="determinate"
            enableTrackSlot
            size={130}
            thickness={4}
            color={endedNow ? 'error' : 'primary'}
            value={Math.min((USED / limit) * 100, 100)}
            aria-label={`${USED} GB used of ${limit} GB`}
          />
          <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <Typography variant="h2" component="p">
              {USED} GB
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              of {limit} GB
            </Typography>
          </Box>
        </Box>
        <StorageMeter plan={endedNow ? 'free' : 'pro'} />
      </SideCard>
      <SideCard>
        <Box sx={{ textAlign: 'center' }}>
          <CloudDownloadOutlinedIcon color="primary" sx={{ fontSize: 60 }} />
          <Typography variant="body2" sx={{ mb: 1.5 }}>
            Keep your own copy of your files
          </Typography>
          <DownloadFiles variant="contained" requested={downloadRequested} onRequest={onDownload} />
        </Box>
      </SideCard>
    </>
  );

  return (
    <AppShell shell={shell} title="My Plan" subtitle={`Hello ${USER.name}, here is your subscription.`} aside={aside}>
      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: '1fr 1fr', '@media (min-width: 1320px)': { gridTemplateColumns: 'repeat(4, 1fr)' }, mb: 3 }}>
        {tiles.map((tile) => (
          <Card key={tile.label} sx={{ display: 'flex', alignItems: 'center', gap: 1.25, p: 1.5 }}>
            <Avatar sx={{ bgcolor: tile.color }}>{tile.icon}</Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
                {tile.label}
              </Typography>
              <Typography sx={{ fontWeight: 500, whiteSpace: 'nowrap' }}>{tile.value}</Typography>
            </Box>
          </Card>
        ))}
      </Box>

      <Card component="section" aria-label="Current plan" sx={{ p: { xs: 2, md: 3 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 2 }}>
          <Typography variant="h2">{plan}</Typography>
          <Chip size="small" color={color} label={tag} />
        </Box>
        <Typography variant="h1" component="p">
          {price}
          <Typography component="span" sx={{ color: 'text.secondary' }}>
            {' / month'}
          </Typography>
        </Typography>
        <Typography sx={{ mt: 1, mb: 3 }}>{billing}</Typography>

        {endedNow && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            Uploading and syncing are suspended while you use more than {FREE_LIMIT} GB. Your files have not been deleted.
          </Alert>
        )}

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, flexWrap: 'wrap', gap: 1.5 }}>
          {!done && (
            <>
              <Button variant="contained" onClick={() => onPrototype('Comparing plans')}>
                Compare plans
              </Button>
              <Button variant="outlined" onClick={() => onStart('cancel')}>
                Cancel subscription
              </Button>
              <Button onClick={() => onStart('pause')}>Pause subscription</Button>
            </>
          )}
          {done && !endedNow && (
            <Button variant="contained" onClick={onUndo}>
              {done.action === 'pause' ? 'Call off the pause' : 'Keep Professional'}
            </Button>
          )}
          {done?.action === 'pause' && (
            <Button variant="outlined" onClick={() => onStart('cancel')}>
              Cancel subscription
            </Button>
          )}
          {endedNow && (
            <Button variant="contained" onClick={() => onPrototype('Subscribing again')}>
              Subscribe again
            </Button>
          )}
        </Box>
      </Card>
    </AppShell>
  );
}

export default OverviewPage;
