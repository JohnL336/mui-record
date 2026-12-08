import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import type { SxProps, Theme } from '@mui/material/styles';

// A rounded dashboard card with a heading and, if wanted, something on the right.
function Panel({ title, action, sx, children }: { title: string; action?: ReactNode; sx?: SxProps<Theme>; children: ReactNode }) {
  return (
    <Card sx={[{ p: 2 }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, minHeight: 40, mb: 1.5 }}>
        <Typography variant="h2">{title}</Typography>
        {action}
      </Box>
      {children}
    </Card>
  );
}

export default Panel;
