// Small pieces used on several screens.
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import FlagIcon from '@mui/icons-material/Flag';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { isWaiting, leftText, LIMIT, notConfirmed, type CategoryId, type Person, type Tx } from './data';
import { LOOK } from './look';

export function Dot({ id }: { id: CategoryId }) {
  return (
    <Box component="span" aria-hidden sx={{ display: 'grid', placeItems: 'center', width: 12, height: 12, flexShrink: 0, borderRadius: '3px', bgcolor: `${LOOK[id].color}2e` }}>
      <Box component="span" sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: LOOK[id].color }} />
    </Box>
  );
}

// A large amount with a quiet euro sign and smaller cents.
export function Money({ cents, size = 26 }: { cents: number; size?: number }) {
  const [whole, decimals] = (Math.abs(cents) / 100).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split('.');
  return (
    <Box component="span" sx={{ display: 'inline-block', whiteSpace: 'nowrap', fontSize: size, fontWeight: 700, lineHeight: 1.2 }}>
      <Box component="span" sx={{ fontSize: '0.72em', fontWeight: 500, color: 'text.secondary', mr: '2px' }}>€</Box>
      {whole}
      <Box component="span" sx={{ fontSize: '0.68em', fontWeight: 500 }}>.{decimals}</Box>
    </Box>
  );
}

// Status is always an icon plus words, never colour alone.
export function StatusChips({ t, viewer }: { t: Tx; viewer: Person }) {
  const missing = notConfirmed(t);
  return (
    <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
      {t.dispute && (
        <Chip size="small" color="warning" icon={<FlagIcon />} label={`Disputed by ${t.dispute.by === viewer ? 'you' : t.dispute.by}`} />
      )}
      {isWaiting(t) && (
        <Chip
          size="small"
          color="info"
          variant="outlined"
          icon={<HourglassEmptyIcon />}
          label={t.dispute ? 'Confirmation on hold' : missing.includes(viewer) ? 'Needs your confirmation' : `Waiting for ${missing.join(' and ')}`}
          sx={{ borderStyle: 'dashed' }}
        />
      )}
      {!t.dispute && !isWaiting(t) && (
        <Chip size="small" variant="outlined" icon={<CheckCircleOutlinedIcon />} label={t.amount > LIMIT ? 'Confirmed by both' : 'Confirmed'} />
      )}
    </Box>
  );
}

// "€40 over" with a warning sign, or "€200 left".
export function Left({ left }: { left: number }) {
  return (
    <Typography
      component="span"
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, fontWeight: 700, whiteSpace: 'nowrap', color: left < 0 ? 'error.main' : 'success.main' }}
    >
      {left < 0 && <WarningAmberIcon sx={{ fontSize: 18 }} />}
      {leftText(left)}
    </Typography>
  );
}

export function Bar({ spent, budget, label }: { spent: number; budget: number; label: string }) {
  const percent = budget > 0 ? Math.min(100, (spent / budget) * 100) : spent > 0 ? 100 : 0;
  return (
    <LinearProgress
      variant="determinate"
      value={percent}
      color={spent > budget ? 'error' : 'primary'}
      aria-label={label}
      sx={{
        height: 8, borderRadius: 4,
        // Over budget is also striped, so it shows without colour.
        ...(spent > budget && {
          '& .MuiLinearProgress-bar': { backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,.45) 0 4px, transparent 4px 8px)' },
        }),
      }}
    />
  );
}
