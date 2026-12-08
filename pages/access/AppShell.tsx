import type { ReactNode } from 'react';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import HelpOutlineIcon from '@mui/icons-material/HelpOutlineOutlined';
import MailOutlineIcon from '@mui/icons-material/MailOutlineOutlined';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNoneOutlined';
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined';
import SearchIcon from '@mui/icons-material/Search';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { ASSUMPTIONS, PROJECT } from './data';

export type Section = 'members' | 'roles' | 'invite';

const SECTIONS = [
  { id: 'members', label: 'Members', icon: <GroupOutlinedIcon fontSize="small" /> },
  { id: 'roles', label: 'Roles', icon: <ShieldOutlinedIcon fontSize="small" /> },
  { id: 'invite', label: 'Invite', icon: <PersonAddAltOutlinedIcon fontSize="small" /> },
] as const;

type Props = {
  section: Section | null;
  title: string;
  subtitle: string;
  search?: string; // shown only when there is something to search
  onSearch: (text: string) => void;
  onGo: (section: Section) => void;
  children: ReactNode;
};

const circle = { width: 38, height: 38, bgcolor: 'background.paper', border: 1, borderColor: 'divider' };

// A round picture that only decorates the top bar. It is not a button.
function Ornament({ dot, children }: { dot?: boolean; children: ReactNode }) {
  return (
    <Badge variant="dot" color="error" invisible={!dot} overlap="circular" aria-hidden>
      <Avatar sx={{ ...circle, color: 'text.primary' }}>{children}</Avatar>
    </Badge>
  );
}

// The frame around every page: the soft window, top bar, icon rail and page title.
function AppShell({ section, title, subtitle, search, onSearch, onGo, children }: Props) {
  return (
    <Box sx={{ minHeight: '100vh', p: { xs: 0, md: 3, xl: 5 }, background: 'linear-gradient(150deg, #ffae6b 0%, #b9c3cc 42%, #0a72cc 100%)' }}>
      <Box sx={{ maxWidth: 1560, mx: 'auto', bgcolor: 'background.default', borderRadius: { xs: 0, md: '28px' }, px: { xs: 2, md: 2.5 }, py: 2.5, minHeight: { xs: '100vh', md: 'calc(100vh - 48px)' } }}>
        <Box component="header" sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr auto', lg: '1fr auto 1fr' }, alignItems: 'center', gap: 2, mb: 3 }}>
          <Box sx={{ lineHeight: 1 }}>
            <Typography component="p" sx={{ fontSize: 28, fontWeight: 700, letterSpacing: -1.2, lineHeight: 0.9 }}>northlight</Typography>
            <Typography component="p" sx={{ fontSize: 10, fontWeight: 700, pl: 10.5 }}>studio.</Typography>
          </Box>

          <Box component="nav" aria-label="Sections" sx={{ display: 'flex', gap: 1, justifyContent: { xs: 'space-between', sm: 'center' }, order: { xs: 3, lg: 0 }, gridColumn: { xs: '1 / -1', lg: 'auto' } }}>
            {SECTIONS.map((s) => (
              <Button
                key={s.id}
                variant={section === s.id ? 'contained' : 'outlined'}
                aria-current={section === s.id ? 'page' : undefined}
                onClick={() => onGo(s.id)}
                sx={{ minWidth: { sm: 104 }, flexGrow: { xs: 1, sm: 0 } }}
              >
                {s.label}
              </Button>
            ))}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 1 }}>
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, gap: 1 }}>
              <Ornament dot><MailOutlineIcon fontSize="small" /></Ornament>
              <Ornament dot><NotificationsNoneIcon fontSize="small" /></Ornament>
              <Ornament><HelpOutlineIcon fontSize="small" /></Ornament>
              <Ornament><SettingsOutlinedIcon fontSize="small" /></Ornament>
            </Box>
            <Avatar sx={{ bgcolor: '#ffb52e', color: 'text.primary', fontWeight: 700 }}>C</Avatar>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Typography variant="body1" sx={{ lineHeight: 1.2 }}>Chris</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>Project admin</Typography>
            </Box>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 2 }}>
          <Box component="nav" aria-label="Shortcuts" sx={{ display: { xs: 'none', md: 'flex' }, flexDirection: 'column', gap: 1, flexShrink: 0 }}>
            {SECTIONS.map((s) => (
              <Tooltip key={s.id} title={s.label} placement="right">
                <IconButton
                  aria-label={`Go to ${s.label}`}
                  onClick={() => onGo(s.id)}
                  sx={{ ...circle, ...(section === s.id && { bgcolor: 'primary.main', color: 'primary.contrastText', borderColor: 'primary.main', '&:hover': { bgcolor: 'primary.main' } }) }}
                >
                  {s.icon}
                </IconButton>
              </Tooltip>
            ))}
          </Box>

          <Box component="main" sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 2, mb: 2.5 }}>
              <Box>
                <Typography variant="body1" sx={{ color: 'text.secondary' }}>{subtitle}</Typography>
                <Typography variant="h1">{title}</Typography>
              </Box>
              {search !== undefined && (
                <TextField
                  placeholder="Search people by name or email"
                  value={search}
                  onChange={(e) => onSearch(e.target.value)}
                  sx={{ width: { xs: '100%', sm: 340 } }}
                  slotProps={{
                    htmlInput: { 'aria-label': 'Search people' },
                    input: { startAdornment: <InputAdornment position="start" sx={{ ml: 1 }}><SearchIcon /></InputAdornment>, sx: { '& input': { pl: 0.5 } } },
                  }}
                />
              )}
            </Box>

            {children}

            <Box component="footer" sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: 'divider' }}>
              <Typography variant="h3" component="h2">Assumptions in this prototype · {PROJECT}</Typography>
              <Box component="ul" sx={{ pl: 2.25, mb: 0, color: 'text.secondary', columns: { lg: 2 }, columnGap: 6 }}>
                {ASSUMPTIONS.map((a) => (
                  <Typography key={a} component="li" variant="caption" sx={{ display: 'list-item', mb: 0.5, breakInside: 'avoid' }}>{a}</Typography>
                ))}
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default AppShell;
