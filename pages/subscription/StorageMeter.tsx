import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { FREE_LIMIT, OVER, PRO_LIMIT, USED } from './data';

// plan="pro": how full the paid plan is. plan="free": how far over the Free limit the files are.
function StorageMeter({ plan }: { plan: 'pro' | 'free' }) {
  const free = plan === 'free';
  const label = free
    ? `${USED} GB used. Free plan limit ${FREE_LIMIT} GB. ${OVER} GB over the limit.`
    : `${USED} GB of ${PRO_LIMIT} GB used`;

  return (
    <Box>
      {/* On the Free meter the bar is the part that fits; the red rest is over the limit. */}
      <LinearProgress
        variant="determinate"
        aria-label={label}
        value={(free ? FREE_LIMIT / USED : USED / PRO_LIMIT) * 100}
        sx={{ bgcolor: free ? 'error.main' : 'grey.100' }}
      />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 1, mt: 0.75 }}>
        <Typography variant="body2">{free ? `${USED} GB used · limit ${FREE_LIMIT} GB` : label}</Typography>
        <Typography variant="body2" sx={{ color: free ? 'error.main' : 'text.secondary', fontWeight: free ? 600 : 400 }}>
          {free ? `${OVER} GB over` : `${PRO_LIMIT - USED} GB free`}
        </Typography>
      </Box>
    </Box>
  );
}

export default StorageMeter;
