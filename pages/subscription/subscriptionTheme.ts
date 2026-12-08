import { createTheme } from '@mui/material/styles';

// All the colours and shapes of the subscription pages live in this file.
const NAVY = '#1b2a9e';
const SOFT = '#edf2fd'; // main area (grey.50)
const SOFT_DEEP = '#dde7fd'; // table headings, selected things (grey.100)
const MUTED = '#59648f';

const subscriptionTheme = createTheme({
  palette: {
    primary: { main: NAVY, dark: '#121d78', contrastText: '#ffffff' },
    // The four coloured circles on the tiles.
    secondary: { main: '#7048f0', contrastText: '#ffffff' },
    error: { main: '#e5395f' },
    success: { main: '#17834a' },
    info: { main: '#2f7ae5' },
    warning: { main: '#a35300' },
    grey: { 50: SOFT, 100: SOFT_DEEP },
    background: { default: '#c7d8f8', paper: '#ffffff' },
    text: { primary: '#141a3d', secondary: MUTED },
    divider: '#e2e9fa',
  },
  typography: {
    fontFamily: 'Poppins, sans-serif',
    h1: { fontSize: 30, fontWeight: 500, lineHeight: 1.3, color: NAVY },
    h2: { fontSize: 18, fontWeight: 500, lineHeight: 1.45, color: NAVY },
    h3: { fontSize: 14.5, fontWeight: 500, lineHeight: 1.5, color: NAVY },
    body1: { fontSize: 14, lineHeight: 1.6 },
    body2: { fontSize: 12.5, lineHeight: 1.6 },
    caption: { fontSize: 11.5, lineHeight: 1.55 },
    button: { fontSize: 13, fontWeight: 500, textTransform: 'none' },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      // Button labels stay on one line.
      styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0, paddingInline: 18, minHeight: 38 } },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { borderRadius: 12 } },
    },
    MuiChip: { styleOverrides: { root: { borderRadius: 8, fontWeight: 500 } } },
    // Tables look like a file list: a tinted heading and separate white rows.
    MuiTable: { styleOverrides: { root: { borderCollapse: 'separate', borderSpacing: '0 6px' } } },
    MuiTableCell: {
      styleOverrides: {
        root: {
          border: 0,
          padding: '13px 16px',
          fontSize: 12.5,
          backgroundColor: '#ffffff',
          '&:first-of-type': { borderRadius: '6px 0 0 6px' },
          '&:last-of-type': { borderRadius: '0 6px 6px 0' },
        },
        head: { backgroundColor: SOFT_DEEP, color: NAVY, fontWeight: 500, paddingBlock: 8 },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          color: MUTED,
          '& .MuiListItemIcon-root': { color: 'inherit', minWidth: 34 },
          '&.Mui-selected': { color: NAVY, backgroundColor: 'transparent' },
          '&.Mui-selected .MuiTypography-root': { fontWeight: 600 },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: { root: { borderRadius: 999, backgroundColor: '#ffffff', fontSize: 12.5 }, notchedOutline: { borderColor: '#e2e9fa' } },
    },
    MuiLinearProgress: { styleOverrides: { root: { height: 6, borderRadius: 6 }, bar: { borderRadius: 6 } } },
    MuiToggleButtonGroup: { styleOverrides: { root: { backgroundColor: '#ffffff' } } },
    MuiToggleButton: { styleOverrides: { root: { textTransform: 'none', whiteSpace: 'nowrap', paddingInline: 18, borderColor: '#e2e9fa', '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: NAVY, color: '#ffffff' } } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 10, fontSize: 12.5 } } },
    MuiAvatar: { styleOverrides: { root: { fontSize: 14, fontWeight: 600 } } },
  },
});

export default subscriptionTheme;
