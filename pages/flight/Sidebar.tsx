import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import LuggageOutlinedIcon from '@mui/icons-material/LuggageOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import { AIRLINE, PASSENGER, REFERENCE } from './data';
import { GOLD, GOLD_LIGHT, GREEN_DARK, MINT } from './flightTheme';

const NAV = [
  { label: 'Home', icon: <HomeOutlinedIcon /> },
  { label: 'My trips', icon: <LuggageOutlinedIcon />, current: true },
  { label: 'Wallet', icon: <AccountBalanceWalletOutlinedIcon /> },
  { label: 'Settings', icon: <SettingsOutlinedIcon /> },
];

// The curve that joins the open menu item to the page beside it.
const curve = (edge: 'top' | 'bottom') => ({
  content: '""',
  position: 'absolute',
  right: 0,
  [edge]: -24,
  width: 24,
  height: 24,
  background: `radial-gradient(circle at ${edge === 'top' ? 'top' : 'bottom'} left, transparent 23.5px, ${MINT} 24px)`,
});

// The dark green menu. Only decoration: its items do nothing in this exercise.
export default function Sidebar() {
  return (
    <Box component="header" sx={{ bgcolor: 'primary.main', color: '#fff', width: { md: 220 }, flexShrink: 0, minHeight: { md: 'calc(100vh - 54px)' } }}>
      <Box sx={{ bgcolor: { md: GREEN_DARK }, display: 'flex', flexDirection: { xs: 'row', md: 'column' }, alignItems: 'center', gap: { xs: 1.5, md: 1 }, px: 2, py: { xs: 1.5, md: 4 } }}>
        <Avatar sx={{ width: { xs: 40, md: 72 }, height: { xs: 40, md: 72 }, fontSize: { xs: 18, md: 28 }, fontWeight: 700, bgcolor: MINT, color: 'primary.main', border: `3px solid ${GOLD}` }}>
          {PASSENGER[0]}
        </Avatar>
        <Box sx={{ textAlign: { md: 'center' } }}>
          <Typography variant="h1" component="p">{PASSENGER}</Typography>
          <Typography variant="caption" component="p">Booking {REFERENCE}</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, ml: { xs: 'auto', md: 0 }, mt: { md: 1 }, color: GOLD_LIGHT }}>
          <FlightTakeoffIcon fontSize="small" />
          <Typography variant="h2" component="p">{AIRLINE}</Typography>
        </Box>
      </Box>

      <List sx={{ display: { xs: 'none', md: 'block' }, pt: 3, pl: 1.5, pr: 0 }}>
        {NAV.map((item) => (
          <ListItem
            key={item.label}
            aria-current={item.current ? 'page' : undefined}
            sx={{
              position: 'relative',
              py: 1.25,
              borderRadius: '999px 0 0 999px',
              ...(item.current && { bgcolor: MINT, color: 'primary.main', '&::before': curve('top'), '&::after': curve('bottom') }),
            }}
          >
            <ListItemIcon sx={{ minWidth: 40, color: item.current ? 'secondary.main' : GOLD_LIGHT }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} slotProps={{ primary: { sx: { textTransform: 'uppercase', letterSpacing: '0.07em', fontSize: 12.5, fontWeight: 700 } } }} />
          </ListItem>
        ))}
      </List>
    </Box>
  );
}
