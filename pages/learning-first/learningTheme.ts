import { createTheme } from '@mui/material/styles';

// All the colours and shapes of the learning planner live in this file.
export const tint = {
  blue: '#dff6fb',
  green: '#d3f8d6',
  purple: '#f1dcff',
  yellow: '#fbeab5',
  red: '#ffe0e0',
  grey: '#efefed',
};

export const courseTint = { excel: tint.green, sql: tint.purple, viz: tint.yellow };

// A row that wraps onto the next line on narrow screens.
export const rowSx = { display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' } as const;

const learningTheme = createTheme({
  palette: {
    primary: { main: '#111111', contrastText: '#ffffff' },
    success: { main: '#1f6b34' },
    warning: { main: '#855000' },
    error: { main: '#a91d2c' },
    info: { main: '#14607a' },
    background: { default: '#f6f6f4', paper: '#ffffff' },
    text: { primary: '#121212', secondary: '#555555' },
    divider: '#e3e3e0',
  },
  typography: {
    fontFamily: 'Inter, sans-serif',
    h1: { fontSize: 28, fontWeight: 700, lineHeight: 1.25, letterSpacing: '-0.01em' },
    h2: { fontSize: 18, fontWeight: 600, lineHeight: 1.35 },
    h3: { fontSize: 15, fontWeight: 600, lineHeight: 1.4 },
    body1: { fontSize: 14.5, lineHeight: 1.55 },
    body2: { fontSize: 13.5, lineHeight: 1.5 },
    caption: { fontSize: 12, lineHeight: 1.5 },
    button: { fontSize: 14, fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      // Button labels stay on one line.
      styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0, borderRadius: 999 } },
    },
    MuiCard: {
      styleOverrides: { root: { borderRadius: 20, boxShadow: 'none' } },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600 } },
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

export default learningTheme;
