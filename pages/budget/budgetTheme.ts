import { createTheme } from '@mui/material/styles';

// All the colours and shapes of the budget page live in this file.
const ink = '#1b1d2e';

const budgetTheme = createTheme({
  palette: {
    primary: { main: '#0b7f6d', light: '#e2f3ef', dark: '#075a4d', contrastText: '#ffffff' },
    secondary: { main: '#eceef3', dark: '#e0e3ea', contrastText: ink },
    success: { main: '#0b7f6d' },
    warning: { main: '#8f5300', light: '#fdf2df' },
    error: { main: '#bd2f3d', light: '#fdecec' },
    info: { main: '#5b47ad', light: '#efecfb' },
    background: { default: '#eef0f5', paper: '#ffffff' },
    text: { primary: ink, secondary: '#666a7e' },
    divider: '#e8eaf0',
  },
  typography: {
    fontFamily: 'Figtree, sans-serif',
    h1: { fontSize: 23, fontWeight: 700, lineHeight: 1.3 },
    h2: { fontSize: 16, fontWeight: 700, lineHeight: 1.4 },
    h3: { fontSize: 26, fontWeight: 700, lineHeight: 1.2 },
    body1: { fontSize: 14.5, lineHeight: 1.5 },
    body2: { fontSize: 13.5, lineHeight: 1.55 },
    caption: { fontSize: 12, lineHeight: 1.5 },
    button: { fontSize: 13.5, fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      // Button labels stay on one line.
      styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0, minHeight: 40, paddingInline: 18 } },
    },
    // White boxes with a soft shadow and no outline.
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { borderRadius: 12, boxShadow: '0 8px 24px rgba(40, 48, 80, .05)' } },
    },
    MuiChip: { styleOverrides: { root: { borderRadius: 6, fontWeight: 600 } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 16 } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 10 } } },
    // Arrow of a drop-down list: centred and a little away from the edge.
    MuiSelect: { styleOverrides: { icon: { right: 12, top: 'calc(50% - 12px)' } } },
  },
});

export default budgetTheme;
