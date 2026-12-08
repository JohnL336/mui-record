import { createTheme } from '@mui/material/styles';

// All the colours and shapes of the flight page live in this file.
export const GREEN_DARK = '#364d49'; // darker strip inside the green panels
export const MINT = '#e1eceb'; // page background
export const PILL = '#e6efee'; // soft grey-green fields
export const GOLD = '#d4a93f'; // decoration on dark green
export const GOLD_LIGHT = '#e8c568'; // small text on dark green

// Small, spaced capital letters, used for labels and buttons.
const caps = { textTransform: 'uppercase', letterSpacing: '0.07em' } as const;

const flightTheme = createTheme({
  palette: {
    primary: { main: '#3f5955', light: PILL, contrastText: '#ffffff' },
    // Gold, deep enough for white text to stay readable.
    secondary: { main: '#8f6b18', dark: '#755712', contrastText: '#ffffff' },
    success: { main: '#2f6f4f' },
    warning: { main: '#8f5200' },
    error: { main: '#a8323e' },
    background: { default: MINT, paper: '#ffffff' },
    text: { primary: '#2b3d3a', secondary: '#566966' },
    divider: '#d5e2e0',
  },
  typography: {
    fontFamily: '"Nunito Sans", sans-serif',
    h1: { ...caps, fontSize: 19, fontWeight: 800, lineHeight: 1.35 },
    h2: { ...caps, fontSize: 13, fontWeight: 800, lineHeight: 1.45 },
    h3: { fontSize: 22, fontWeight: 600, lineHeight: 1.25 },
    body1: { fontSize: 14.5, lineHeight: 1.55 },
    body2: { fontSize: 13.5, lineHeight: 1.5 },
    caption: { fontSize: 12, lineHeight: 1.5 },
    overline: { ...caps, fontSize: 11, fontWeight: 700, lineHeight: 1.7 },
    button: { ...caps, fontSize: 11.5, fontWeight: 800 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      // Pill buttons whose labels stay on one line.
      styleOverrides: { root: { borderRadius: 999, whiteSpace: 'nowrap', flexShrink: 0, minHeight: 38, paddingLeft: 20, paddingRight: 20 } },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { borderRadius: 24 } },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 700 } },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 20 } },
    },
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: 28 } },
    },
  },
});

export default flightTheme;
