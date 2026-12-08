import { createTheme } from '@mui/material/styles';

// All the colours and shapes of the calendar page live in this file.
const shadow = '0 8px 24px rgba(40, 70, 140, 0.09)';

const calendarTheme = createTheme({
  palette: {
    primary: { main: '#1565e0', contrastText: '#ffffff' },
    success: { main: '#1b7f45' },
    warning: { main: '#8a5300' },
    error: { main: '#c0262d' },
    info: { main: '#245a9c' },
    background: { default: '#e1e6ee', paper: '#ffffff' },
    text: { primary: '#14161c', secondary: '#5b6170' },
    divider: '#e4e8f1',
  },
  typography: {
    fontFamily: 'Montserrat, sans-serif',
    h1: { fontSize: 28, fontWeight: 800, lineHeight: 1.25, letterSpacing: '-0.01em' },
    h2: { fontSize: 15, fontWeight: 700, lineHeight: 1.4 },
    h3: { fontSize: 13, fontWeight: 700, lineHeight: 1.45 },
    body1: { fontSize: 13, fontWeight: 500, lineHeight: 1.55 },
    body2: { fontSize: 12, fontWeight: 500, lineHeight: 1.55 },
    caption: { fontSize: 11, fontWeight: 500, lineHeight: 1.5 },
    // Widely spaced capitals, used for the column headings.
    overline: { fontSize: 11.5, fontWeight: 700, letterSpacing: '0.28em', lineHeight: 2 },
    button: { fontSize: 12.5, fontWeight: 700, textTransform: 'none' },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      // Button labels stay on one line.
      styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0, borderRadius: 999, paddingLeft: 18, paddingRight: 18 } },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { borderRadius: 12, boxShadow: shadow } },
    },
    MuiChip: { styleOverrides: { label: { fontWeight: 700, fontSize: 10.5 } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 10, fontWeight: 500 } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 16 } } },
    MuiListItemButton: {
      styleOverrides: {
        root: { borderRadius: 10, '&.Mui-selected': { backgroundColor: '#eaf1fe', color: '#1565e0' } },
      },
    },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 10 } } },
    MuiMenuItem: { styleOverrides: { root: { fontSize: 12.5, whiteSpace: 'normal' } } },
    MuiLinearProgress: {
      styleOverrides: {
        root: { height: 8, borderRadius: 999, backgroundColor: '#e9eefa' },
        bar: { borderRadius: 999, backgroundImage: 'linear-gradient(90deg, #8452dd, #1565e0, #1fc7d4)' },
      },
    },
    MuiSelect: {
      // The arrow sits in the middle of the field, away from the edge.
      styleOverrides: {
        icon: {
          right: 12,
          top: '50%',
          transform: 'translateY(-50%)',
          '&.MuiSelect-iconOpen': { transform: 'translateY(-50%) rotate(180deg)' },
        },
        select: { '&.MuiSelect-select': { paddingRight: 44 } },
      },
    },
  },
});

export default calendarTheme;
