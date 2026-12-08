// Small pieces used on several screens.
import type { ReactNode } from 'react';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import PauseCircleOutlineIcon from '@mui/icons-material/PauseCircleOutlineOutlined';
import BiotechOutlinedIcon from '@mui/icons-material/BiotechOutlined';
import MonitorHeartOutlinedIcon from '@mui/icons-material/MonitorHeartOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlineOutlined';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import type { Kind } from './data';
import { kindColour, tint } from './appointmentsTheme';

export type Status = 'suggested' | 'requesting' | 'confirmed' | 'failed' | 'held' | 'done';

// Each appointment keeps one icon on every screen.
const ICONS = { blood: BiotechOutlinedIcon, ultrasound: MonitorHeartOutlinedIcon, specialist: PersonOutlineIcon };

export function KindBadge({ kind, onTint }: { kind: Kind; onTint?: boolean }) {
  const Icon = ICONS[kind];
  return (
    <Avatar aria-hidden sx={{ width: 40, height: 40, color: 'text.primary', bgcolor: onTint ? 'rgba(255,255,255,0.6)' : kindColour[kind] }}>
      <Icon fontSize="small" />
    </Avatar>
  );
}

// Status is always an icon plus words, never colour alone.
export function StatusChip({ status }: { status: Status }) {
  if (status === 'confirmed') return <Chip size="small" color="success" icon={<CheckCircleIcon />} label="Confirmed" />;
  if (status === 'done') return <Chip size="small" variant="outlined" color="success" icon={<TaskAltIcon />} label="Completed" />;
  if (status === 'failed') return <Chip size="small" color="error" icon={<ErrorOutlineIcon />} label="Not booked: time taken" />;
  if (status === 'requesting') return <Chip size="small" variant="outlined" color="primary" icon={<CircularProgress size={14} />} label="Requesting…" />;
  if (status === 'held') return <Chip size="small" variant="outlined" icon={<PauseCircleOutlineIcon />} label="Not requested yet" sx={{ borderStyle: 'dashed' }} />;
  return <Chip size="small" variant="outlined" color="primary" icon={<LightbulbOutlinedIcon />} label="Suggested · not booked" sx={{ borderStyle: 'dashed' }} />;
}

type SlotProps = { title: string; chosen: boolean; why: string; onClick: () => void; children?: ReactNode };

// One bookable time. When it cannot be used, the reason is written inside.
export function SlotButton({ title, chosen, why, onClick, children }: SlotProps) {
  return (
    <ButtonBase
      disabled={!!why}
      aria-pressed={chosen}
      onClick={onClick}
      sx={{
        display: 'block', textAlign: 'left', p: 1.75, borderRadius: '18px', border: 2,
        borderColor: chosen ? 'primary.main' : 'divider',
        borderStyle: why ? 'dashed' : 'solid',
        bgcolor: chosen ? tint.lime : why ? tint.mist : 'background.paper',
        '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' },
      }}
    >
      <Typography sx={{ fontWeight: 700, color: why ? 'text.secondary' : 'text.primary' }}>{chosen ? '✓ ' : ''}{title}</Typography>
      {children && <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>{children}</Typography>}
      {why && <Typography variant="caption" component="p" sx={{ mt: 0.5 }}>{why}</Typography>}
    </ButtonBase>
  );
}

export function Heading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <Box sx={{ mb: 2.5 }}>
      <Typography variant="h1">{title}</Typography>
      {children && <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>{children}</Typography>}
    </Box>
  );
}
