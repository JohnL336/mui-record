import { createTheme } from '@mui/material/styles';

// All the colours and shapes of the meeting pages live in this file.
// Look: soft lavender background, white rounded panels, purple actions.
const border = '#ebe8f4';
const lavender = '#f1ebfd';

const meetingTheme = createTheme({
  palette: {
    primary: { main: '#6a3cc9', dark: '#55299f', light: '#9b7be0' },
    secondary: { main: '#1d63b8' }, // marks anything the AI wrote that nobody has checked
    success: { main: '#1e7a46' },
    warning: { main: '#a35a00' },
    background: { default: '#f4f3f8', paper: '#ffffff' },
    text: { primary: '#1d1b26', secondary: '#625f70' },
    divider: border,
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", sans-serif',
    h1: { fontSize: 24, fontWeight: 600, lineHeight: 1.35 },
    h2: { fontSize: 18, fontWeight: 600, lineHeight: 1.4 },
    h3: { fontSize: 14, fontWeight: 600, lineHeight: 1.45 },
    body1: { fontSize: 14, lineHeight: 1.55 },
    body2: { fontSize: 13, lineHeight: 1.5 },
    caption: { fontSize: 12, lineHeight: 1.5 },
    button: { fontSize: 13, fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { background: 'linear-gradient(135deg, #f6f5f9 0%, #f4f2fa 55%, #efe9fb 100%) fixed' },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      // Button labels stay on one line.
      styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0, borderRadius: 10 } },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { borderRadius: 20, padding: 20, boxShadow: '0 8px 24px rgba(60, 40, 120, 0.05)' } },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 500, borderRadius: 8 } } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 12, backgroundColor: '#ffffff' }, notchedOutline: { borderColor: '#ddd9ea' } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 20 } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 14 } } },
    // The filter buttons look like the tabs in a segmented bar.
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: { backgroundColor: '#f7f6fb', border: `1px solid ${border}`, borderRadius: 12, padding: 3, gap: 2 },
        grouped: { border: 0, borderRadius: '9px !important', margin: '0 !important' },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: lavender, color: '#6a3cc9' },
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: { borderRadius: 12, '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: lavender } },
      },
    },
  },
});

export default meetingTheme;
