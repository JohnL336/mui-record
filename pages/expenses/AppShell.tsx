import type { ReactNode } from 'react';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import SummarizeOutlinedIcon from '@mui/icons-material/SummarizeOutlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { ASSUMPTIONS, MANAGER, RULES, TRIP } from './data';

export type Screen = 'overview' | 'review' | 'summary';

const menu = [
  { screen: 'overview', label: 'Overview', icon: <ReceiptLongOutlinedIcon /> },
  { screen: 'review', label: 'Review', icon: <FactCheckOutlinedIcon /> },
  { screen: 'summary', label: 'Summary', icon: <SummarizeOutlinedIcon /> },
] as const;

type Props = { screen: Screen; title: string; onGo: (screen: Screen) => void; children: ReactNode };

function Notes({ title, items }: { title: string; items: string[] }) {
  return (
    <Box>
      <Typography variant="h3" component="h2">
        {title}
      </Typography>
      <Box component="ul" sx={{ pl: 2.25, my: 0.75, color: 'text.secondary' }}>
        {items.map((item) => (
          <Typography key={item} component="li" variant="caption" sx={{ display: 'list-item', mb: 0.5 }}>
            {item}
          </Typography>
        ))}
      </Box>
    </Box>
  );
}

const pillBox = { display: 'flex', alignItems: 'center', gap: 1, bgcolor: 'background.paper', borderRadius: '999px', p: 0.75 } as const;

// The frame around every page: top menu, page title, and the rules below the page.
function AppShell({ screen, title, onGo, children }: Props) {
  return (
    <Box sx={{ minHeight: '100vh', p: { xs: 0, md: 3 } }}>
      <Box sx={{ maxWidth: 1320, mx: 'auto', bgcolor: 'grey.50', borderRadius: { xs: 0, md: '28px' }, p: { xs: 1.5, sm: 2.5, md: 3 }, minHeight: { xs: '100vh', md: 'calc(100vh - 48px)' } }}>
        <Box component="header" sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}>
          <Box sx={{ ...pillBox, pr: 2 }}>
            <Avatar sx={{ width: 34, height: 34, bgcolor: 'secondary.main' }}>
              <AccountBalanceWalletOutlinedIcon sx={{ fontSize: 19 }} />
            </Avatar>
            <Typography variant="h3" component="p">
              Team expenses
            </Typography>
          </Box>

          <Box component="nav" aria-label="Main menu" sx={{ ...pillBox, gap: 0.5, order: { xs: 3, md: 0 }, width: { xs: '100%', md: 'auto' } }}>
            {menu.map((item) => (
              <Button
                key={item.screen}
                variant={screen === item.screen ? 'contained' : 'text'}
                aria-current={screen === item.screen ? 'page' : undefined}
                onClick={() => onGo(item.screen)}
                startIcon={item.icon}
                sx={{ flex: { xs: 1, md: 'none' }, minWidth: 0, color: screen === item.screen ? undefined : 'text.secondary', '& .MuiButton-startIcon': { display: { xs: 'none', sm: 'inherit' } } }}
              >
                {item.label}
              </Button>
            ))}
          </Box>

          <Box sx={{ ...pillBox, pr: { xs: 0.75, sm: 2 } }}>
            <Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.main', fontSize: 15 }}>J</Avatar>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.3 }}>
                {MANAGER}
              </Typography>
              <Typography variant="caption" component="p" sx={{ color: 'text.secondary', lineHeight: 1.3 }}>
                Design team manager
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box component="main">
          <Box sx={{ my: { xs: 2.5, md: 3.5 } }}>
            <Typography variant="h1">{title}</Typography>
            <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>{TRIP} · 1–3 December 2026</Typography>
          </Box>
          {children}
          <Box component="footer" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 3, mt: 4, pt: 2, borderTop: 1, borderColor: 'divider' }}>
            <Notes title="Reimbursement rules" items={RULES} />
            <Notes title="Assumptions in this prototype" items={ASSUMPTIONS} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default AppShell;
