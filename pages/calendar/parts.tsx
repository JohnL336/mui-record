import type { ReactNode } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import type { Invite } from './data';

// Required is a filled badge, optional an outlined one: the words and the shape both differ.
export function Attendance({ invite }: { invite: Invite }) {
  return invite.required ? (
    <Chip size="small" color="primary" label="Required" sx={{ height: 20 }} />
  ) : (
    <Chip size="small" variant="outlined" label="Optional" sx={{ height: 20, bgcolor: '#fff', borderStyle: 'dashed' }} />
  );
}

// The round letter that identifies an invitation everywhere on the page.
export function Letter({ letter, color, size = 24 }: { letter: string; color: string; size?: number }) {
  return (
    <Avatar aria-hidden sx={{ width: size, height: size, bgcolor: color, color: color === '#f2b02c' ? '#14161c' : '#fff', fontSize: size * 0.46, fontWeight: 700 }}>
      {letter}
    </Avatar>
  );
}

// A pale row with a coloured edge on the right.
export function Row({ edge, children }: { edge: string; children: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, bgcolor: '#f3f7fe', borderRight: `3px solid ${edge}`, borderRadius: 1, px: 1, py: 0.75, mt: 0.75 }}>
      {children}
    </Box>
  );
}

export function ColumnTitle({ children }: { children: ReactNode }) {
  return (
    <Typography variant="overline" component="p" sx={{ textAlign: 'center', mb: 0.5 }}>
      {children}
    </Typography>
  );
}
