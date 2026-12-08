import type { ReactNode } from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { BASE } from './showcase';
import { INK, LIME } from './theme';

// The top bar and footer shared by the start page and the brief pages.
export default function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <>
      <AppBar
        position="sticky"
        color="transparent"
        elevation={0}
        sx={{ bgcolor: 'rgba(243,241,234,0.85)', backdropFilter: 'blur(12px)', borderBottom: 1, borderColor: 'divider' }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 1 }}>
            <Link
              href={BASE}
              underline="none"
              color="text.primary"
              sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 'auto', whiteSpace: 'nowrap' }}
            >
              <Box sx={{ width: 18, height: 18, borderRadius: '50%', bgcolor: LIME, border: `2px solid ${INK}` }} />
              <Typography variant="h6" component="span">UX Showcase</Typography>
            </Link>
            <Button href={`${BASE}#work`} color="inherit" sx={{ minWidth: 0 }}>Work</Button>
            <Button href={`${BASE}#index`} variant="contained" sx={{ minWidth: 0 }}>Index</Button>
          </Toolbar>
        </Container>
      </AppBar>
      <main>{children}</main>
      <Box component="footer" sx={{ borderTop: 1, borderColor: 'divider', py: 4 }}>
        <Container maxWidth="lg">
          <Typography variant="body2" color="text.secondary">
            Concept prototypes built with MUI. People, companies and data in them are invented, and nothing is really
            booked, paid or sent.
          </Typography>
        </Container>
      </Box>
    </>
  );
}
