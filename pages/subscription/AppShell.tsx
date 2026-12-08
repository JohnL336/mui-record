import type { ReactNode } from 'react';
import AddIcon from '@mui/icons-material/Add';
import AppsOutlinedIcon from '@mui/icons-material/AppsOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import CloudIcon from '@mui/icons-material/Cloud';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import SearchIcon from '@mui/icons-material/Search';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Fab from '@mui/material/Fab';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { FREE_LIMIT, OVER, PRO_LIMIT, SERVICE, USED, USER } from './data';

const menu = [
  { label: 'Dashboard', icon: <DashboardOutlinedIcon /> },
  { label: 'My Files', icon: <FolderOutlinedIcon /> },
  { label: 'Settings', icon: <SettingsOutlinedIcon /> },
];
const tools = [
  { label: 'Calendar', icon: <CalendarMonthOutlinedIcon fontSize="small" /> },
  { label: 'Notifications', icon: <NotificationsNoneIcon fontSize="small" /> },
  { label: 'Apps', icon: <AppsOutlinedIcon fontSize="small" /> },
];

export type Shell = {
  endedNow: boolean; // Professional has already ended, so uploading is suspended
  onHome: () => void;
  onPrototype: (what: string) => void;
};

type Props = { shell: Shell; title: string; subtitle: string; aside: ReactNode; children: ReactNode };

function Logo() {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <CloudIcon color="primary" sx={{ fontSize: 28 }} />
      <Typography sx={{ fontWeight: 600, fontSize: 17 }}>{SERVICE.split(' ')[0]}</Typography>
    </Box>
  );
}

// The window around every page: side menu, main area and right-hand panel.
function AppShell({ shell, title, subtitle, aside, children }: Props) {
  const { endedNow, onHome, onPrototype } = shell;

  return (
    <Box sx={{ p: { xs: 0, md: 3 } }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '220px minmax(0, 1fr)', lg: '220px minmax(0, 1fr) 300px' },
          gridTemplateRows: { md: 'auto 1fr', lg: 'auto' },
          maxWidth: 1400,
          minHeight: { md: 'calc(100vh - 84px)' }, // screen height, less the margins and the strip above
          mx: 'auto',
          bgcolor: 'background.paper',
          borderRadius: { md: 3 },
          overflow: 'clip',
        }}
      >
        <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', justifyContent: 'space-between', px: 2, py: 1.5 }}>
          <Logo />
          <Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.main' }}>TA</Avatar>
        </Box>

        <Box sx={{ display: { xs: 'none', md: 'flex' }, gridRow: { md: 'span 2', lg: 'auto' }, flexDirection: 'column' }}>
          <Box sx={{ px: 2.5, pt: 3.5 }}>
            <Logo />
            <ButtonBase
              disabled={endedNow}
              onClick={() => onPrototype('Adding a file')}
              sx={{ width: '100%', justifyContent: 'space-between', textAlign: 'left', mt: 5, mb: 4, p: 1.5, pl: 2, borderRadius: 3, bgcolor: 'grey.50', color: endedNow ? 'text.secondary' : 'primary.main', '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' } }}
            >
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {endedNow ? 'Uploads suspended' : 'Add New File'}
              </Typography>
              <Fab component="span" size="small" color="primary" disabled={endedNow} sx={{ boxShadow: 'none' }}>
                <AddIcon />
              </Fab>
            </ButtonBase>
          </Box>

          <List component="nav" aria-label="Main menu" sx={{ px: 1.5 }}>
            {menu.map((entry) => {
              const active = entry.label === 'Settings';
              return (
                <ListItemButton key={entry.label} selected={active} aria-current={active ? 'page' : undefined} onClick={() => (active ? onHome() : onPrototype(entry.label))}>
                  <ListItemIcon>{entry.icon}</ListItemIcon>
                  <ListItemText primary={entry.label} />
                </ListItemButton>
              );
            })}
          </List>

          <Box sx={{ px: 2.5, py: 3 }}>
            <Typography>
              <b>{USED} GB</b> used
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              {endedNow ? `${OVER} GB over the ${FREE_LIMIT} GB limit` : `${(USED / PRO_LIMIT) * 100}% used · ${PRO_LIMIT - USED} GB free`}
            </Typography>
            <LinearProgress variant="determinate" color="error" aria-label="Storage used" value={endedNow ? 100 : (USED / PRO_LIMIT) * 100} sx={{ bgcolor: 'grey.100' }} />
          </Box>

          <Box sx={{ mt: 'auto', display: 'flex', alignItems: 'center', gap: 1.5, px: 2.5, py: 3, bgcolor: 'grey.50' }}>
            <Avatar sx={{ bgcolor: 'primary.main' }}>TA</Avatar>
            <Box>
              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                Good afternoon
              </Typography>
              <Typography variant="h3" component="p">
                {USER.name}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box component="main" sx={{ bgcolor: 'grey.50', p: { xs: 2, md: 3 }, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mb: 3 }}>
            <Box>
              <Typography variant="h1">{title}</Typography>
              <Typography sx={{ color: 'text.secondary' }}>{subtitle}</Typography>
            </Box>
            <TextField
              size="small"
              placeholder="Search files…"
              onKeyDown={(event) => event.key === 'Enter' && onPrototype('Searching')}
              sx={{ width: { xs: '100%', sm: 230 }, mt: 0.5 }}
              slotProps={{
                htmlInput: { 'aria-label': 'Search files' },
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Box>
          {children}
        </Box>

        <Box component="aside" sx={{ gridColumn: { md: 2, lg: 'auto' }, display: 'flex', flexDirection: 'column', minWidth: 0, p: { xs: 2, md: 2.5 }, bgcolor: { xs: 'grey.50', lg: 'background.paper' } }}>
          <Box sx={{ display: { xs: 'none', lg: 'flex' }, justifyContent: 'space-between', mb: 2 }}>
            {tools.map((tool) => (
              <IconButton key={tool.label} color="primary" aria-label={tool.label} onClick={() => onPrototype(tool.label)}>
                {tool.icon}
              </IconButton>
            ))}
          </Box>
          {/* Fills the panel's height, so a sticky card inside has room to stay in view. */}
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>{aside}</Box>
        </Box>
      </Box>
    </Box>
  );
}

export default AppShell;
