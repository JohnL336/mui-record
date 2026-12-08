import { createTheme } from '@mui/material/styles';

// All the colours and shapes of the learning planner live in this file.
export const tint = {
  mint: '#d3e4e1',
  pink: '#fdd6e7',
  yellow: '#fee5a6',
  lavender: '#d9cbe9',
  grey: '#f4f4f4',
};

// One colour per course, used everywhere: pale for planned, strong for studied.
export const courseTint = { excel: tint.mint, sql: tint.lavender, viz: tint.yellow };
export const courseStrong = { excel: '#2d675d', sql: '#654394', viz: '#805c00' };

// A row that wraps onto the next line on narrow screens.
export const rowSx = { display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' } as const;

const learningTheme = createTheme({
  palette: {
    primary: { main: '#101010', contrastText: '#ffffff' },
    success: { main: '#2d675d' },
    warning: { main: '#805000' },
    error: { main: '#a3204a' },
    info: { main: '#654394' },
    background: { default: tint.grey, paper: '#ffffff' },
    text: { primary: '#101010', secondary: '#55575c' },
    divider: '#e6e6e6',
  },
  typography: {
    fontFamily: 'Poppins, sans-serif',
    h1: { fontSize: 28, fontWeight: 500, lineHeight: 1.25, '@media (min-width:900px)': { fontSize: 40 } },
    h2: { fontSize: 19, fontWeight: 500, lineHeight: 1.35 },
    h3: { fontSize: 14.5, fontWeight: 600, lineHeight: 1.4 },
    body1: { fontSize: 14, lineHeight: 1.6 },
    body2: { fontSize: 13, lineHeight: 1.55 },
    caption: { fontSize: 11.5, lineHeight: 1.5 },
    button: { fontSize: 13.5, fontWeight: 500, textTransform: 'none' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      // Button labels stay on one line.
      styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0, borderRadius: 999, paddingLeft: 16, paddingRight: 16 } },
    },
    MuiCard: {
      styleOverrides: { root: { borderRadius: 28, boxShadow: 'none' } },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 500 } },
    },
    MuiAlert: {
      // Soft pastel blocks instead of the usual pale alert colours.
      styleOverrides: {
        root: ({ ownerState }) => ({
          borderRadius: 28,
          padding: '12px 20px',
          color: '#101010',
          backgroundColor: { success: tint.mint, warning: tint.yellow, error: tint.pink, info: tint.lavender }[ownerState.severity ?? 'info'],
          '& .MuiAlert-icon': { color: '#101010' },
        }),
      },
    },
    MuiLinearProgress: {
      styleOverrides: { root: { height: 7, borderRadius: 99, backgroundColor: 'rgba(0,0,0,0.12)' }, bar: { borderRadius: 99, backgroundColor: '#101010' } },
    },
    MuiToggleButtonGroup: {
      styleOverrides: { root: { backgroundColor: tint.grey, borderRadius: 999, padding: 4, gap: 4 } },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          border: 0,
          borderRadius: '999px !important',
          textTransform: 'none',
          fontWeight: 500,
          '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: '#101010', color: '#ffffff' },
          '&.Mui-selected.Mui-disabled': { backgroundColor: '#8a8a8a', color: '#ffffff' },
        },
      },
    },
    MuiOutlinedInput: {
      // Text and field titles start after the rounded end of the pill.
      styleOverrides: {
        root: { borderRadius: 999, backgroundColor: '#ffffff' },
        input: { paddingLeft: 22 },
        notchedOutline: { paddingLeft: 16 },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        outlined: {
          '&.MuiInputLabel-shrink': { transform: 'translate(22px, -9px) scale(0.75)' },
          '&:not(.MuiInputLabel-shrink)': { transform: 'translate(22px, 8px) scale(1)' },
        },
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

export default learningTheme;
