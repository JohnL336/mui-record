import { createTheme } from '@mui/material/styles';

// All the colours and shapes of the payment page live in this file.
// Style: soft grey app panel, large rounded white cards, lime and dark green accents.
const INK = '#141414';
const GREEN = '#17451d';
const LIME = '#b0ed72';

const paymentTheme = createTheme({
  palette: {
    primary: { main: GREEN, contrastText: '#ffffff' },
    secondary: { main: LIME, dark: '#9fe05e', contrastText: GREEN },
    success: { main: '#13763f' },
    // Orange for things that need attention soon, red for things that already went wrong.
    warning: { main: '#b84a0f', light: '#f26b2c' },
    error: { main: '#c4262e' },
    info: { main: GREEN },
    // "default" is the app panel; the grey around it is set on the page body below.
    background: { default: '#f3f3f3', paper: '#ffffff' },
    text: { primary: INK, secondary: '#66666b' },
    divider: '#ececec',
  },
  typography: {
    fontFamily: 'Urbanist, sans-serif',
    h1: { fontSize: 26, fontWeight: 500, lineHeight: 1.25 },
    h2: { fontSize: 19, fontWeight: 600, lineHeight: 1.35 },
    h3: { fontSize: 16, fontWeight: 600, lineHeight: 1.4 },
    // h4 is the very large money figure, h5 the medium one.
    h4: { fontSize: 'clamp(42px, 6vw, 58px)', fontWeight: 500, lineHeight: 1.1, letterSpacing: '-0.01em' },
    h5: { fontSize: 36, fontWeight: 500, lineHeight: 1.15 },
    body1: { fontSize: 15.5, fontWeight: 500, lineHeight: 1.5 },
    body2: { fontSize: 14.5, fontWeight: 500, lineHeight: 1.45 },
    caption: { fontSize: 13, fontWeight: 500, lineHeight: 1.45 },
    button: { fontSize: 14.5, fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { backgroundColor: '#d5d5d5' } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      // Pill buttons whose labels stay on one line.
      styleOverrides: { root: { borderRadius: 999, paddingLeft: 20, paddingRight: 20, minHeight: 40, whiteSpace: 'nowrap', flexShrink: 0 } },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { borderRadius: 22 } },
    },
    MuiChip: {
      styleOverrides: { root: { borderRadius: 999, fontWeight: 600 } },
    },
    // Tabs are drawn as pills: the chosen one is filled lime, with no underline.
    MuiTabs: {
      styleOverrides: { root: { minHeight: 40 }, indicator: { display: 'none' }, list: { gap: 4 } },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 40,
          minWidth: 0,
          paddingLeft: 18,
          paddingRight: 18,
          borderRadius: 999,
          fontWeight: 600,
          '&.Mui-selected': { backgroundColor: LIME, color: GREEN },
          '&.Mui-disabled': { color: '#77777c' },
        },
      },
    },
    MuiAccordion: {
      defaultProps: { elevation: 0, disableGutters: true },
      styleOverrides: { root: { borderRadius: 22, '&::before': { display: 'none' }, '&:first-of-type, &:last-of-type': { borderRadius: 22 } } },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 16 } },
    },
    MuiDialog: {
      styleOverrides: { paper: { borderRadius: 26 } },
    },
    MuiOutlinedInput: {
      styleOverrides: { root: { borderRadius: 14 } },
    },
    MuiLinearProgress: {
      styleOverrides: { root: { height: 9, borderRadius: 9, backgroundColor: '#ececec' }, bar: { borderRadius: 9 } },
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

export default paymentTheme;
