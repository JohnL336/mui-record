import type { ReactNode } from 'react';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExtensionOutlinedIcon from '@mui/icons-material/ExtensionOutlined';
import GraphicEqIcon from '@mui/icons-material/GraphicEq';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import SearchIcon from '@mui/icons-material/Search';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import VideocamOutlinedIcon from '@mui/icons-material/VideocamOutlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

const CURRENT = 'Meetings & recordings';

const menu = [
  { label: 'Dashboard', icon: <HomeOutlinedIcon fontSize="small" /> },
  { label: CURRENT, icon: <VideocamOutlinedIcon fontSize="small" /> },
  { label: 'Transcripts & notes', icon: <DescriptionOutlinedIcon fontSize="small" /> },
  { label: 'AI summaries', icon: <AutoAwesomeOutlinedIcon fontSize="small" /> },
];

const workspace = [
  { label: 'Team collaboration', icon: <GroupsOutlinedIcon fontSize="small" /> },
  { label: 'Integrations', icon: <ExtensionOutlinedIcon fontSize="small" /> },
  { label: 'Settings', icon: <SettingsOutlinedIcon fontSize="small" /> },
];

// The white boxes in the top bar.
const boxSx = { bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: '12px' } as const;

type Props = { children: ReactNode; onHome: () => void; onPrototype: (what: string) => void };

// The frame around every page: left menu and top search bar.
function AppShell({ children, onHome, onPrototype }: Props) {
  const entries = (list: typeof menu) => (
    <List>
      {list.map((entry) => (
        <ListItemButton
          key={entry.label}
          selected={entry.label === CURRENT}
          onClick={() => (entry.label === CURRENT ? onHome() : onPrototype(entry.label))}
          sx={{ mb: 0.5, px: 1.25, color: entry.label === CURRENT ? 'primary.main' : 'text.secondary' }}
        >
          <ListItemIcon sx={{ minWidth: 30, color: 'inherit' }}>{entry.icon}</ListItemIcon>
          <ListItemText primary={entry.label} slotProps={{ primary: { noWrap: true, sx: { fontWeight: entry.label === CURRENT ? 600 : 500 } } }} />
        </ListItemButton>
      ))}
    </List>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Box
        component="nav"
        aria-label="Main menu"
        sx={{ width: 244, flexShrink: 0, display: { xs: 'none', md: 'block' }, bgcolor: 'rgba(255, 255, 255, 0.6)', borderRight: 1, borderColor: 'divider', p: 2 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: 0.5, py: 0.5 }}>
          <Avatar variant="rounded" sx={{ width: 34, height: 34, borderRadius: '10px', background: 'linear-gradient(135deg, #a98bef, #6a3cc9)' }}>
            <GraphicEqIcon fontSize="small" />
          </Avatar>
          <Typography sx={{ fontSize: 18, fontWeight: 700 }}>Recap AI</Typography>
        </Box>
        <Divider sx={{ mt: 2, mb: 1 }} />
        {entries(menu)}
        <Divider sx={{ my: 1.5 }} />
        <Typography variant="caption" component="p" sx={{ px: 1.25, color: 'primary.main', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>
          Workspace
        </Typography>
        {entries(workspace)}
        <Typography variant="caption" component="p" sx={{ px: 1.25, mt: 2, color: 'text.secondary' }}>
          Prototype · sample data
        </Typography>
      </Box>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box
          component="header"
          sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: { xs: 2, md: 4 }, pt: 2, maxWidth: 1264, mx: 'auto' }}
        >
          <TextField
            placeholder="Search meetings…"
            onClick={() => onPrototype('Searching all meetings')}
            sx={{ flex: 1, minWidth: 0, maxWidth: 440, '& .MuiOutlinedInput-root': { height: 46 } }}
            size="small"
            slotProps={{
              htmlInput: { readOnly: true, 'aria-label': 'Search any meetings (prototype only)' },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end" sx={{ display: { xs: 'none', sm: 'flex' } }}>
                    <Chip size="small" label="Cmd + K" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <Box sx={{ flex: { xs: 0, sm: 1 } }} />
          <IconButton aria-label="Notifications (prototype only)" onClick={() => onPrototype('Notifications')} sx={{ ...boxSx, width: 46, height: 46 }}>
            <NotificationsNoneIcon fontSize="small" />
          </IconButton>
          <ButtonBase
            aria-label="Signed in as Morgan Lee. Account menu (prototype only)"
            onClick={() => onPrototype('The account menu')}
            sx={{ ...boxSx, height: 46, px: { xs: 0.75, sm: 1 }, gap: 1.25, flexShrink: 0, textAlign: 'left', fontFamily: 'inherit' }}
          >
            <Avatar variant="rounded" sx={{ width: 32, height: 32, fontSize: 13, borderRadius: '8px', bgcolor: 'primary.main' }}>
              ML
            </Avatar>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.3 }}>
                Morgan Lee
              </Typography>
              <Typography variant="caption" component="p" sx={{ color: 'text.secondary', lineHeight: 1.3 }}>
                morgan.lee@example.com
              </Typography>
            </Box>
            <ExpandMoreIcon fontSize="small" sx={{ color: 'text.secondary', display: { xs: 'none', sm: 'block' } }} />
          </ButtonBase>
        </Box>
        <Box component="main" sx={{ p: { xs: 2, md: 4 }, maxWidth: 1264, mx: 'auto' }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}

export default AppShell;
