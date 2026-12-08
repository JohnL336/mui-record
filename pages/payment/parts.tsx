import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

// The round icon with a thin ring used at the start of card titles and list rows.
export function RoundIcon({ children, size = 44 }: { children: ReactNode; size?: number }) {
  return (
    <Avatar aria-hidden sx={{ width: size, height: size, bgcolor: 'background.paper', color: 'text.primary', border: 1, borderColor: 'divider' }}>
      {children}
    </Avatar>
  );
}

// A card's heading: icon, name and something small on the right.
export function CardTitle({ icon, title, side }: { icon: ReactNode; title: string; side?: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
      <RoundIcon>{icon}</RoundIcon>
      <Typography variant="h2" sx={{ flex: 1 }}>{title}</Typography>
      {side}
    </Box>
  );
}

// One "label: value" line.
export function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 0.75 }}>
      <Typography variant="body2" sx={{ opacity: 0.75 }}>{label}</Typography>
      <Typography variant="body2" sx={{ fontWeight: strong ? 700 : 600, textAlign: 'right' }}>{value}</Typography>
    </Box>
  );
}
