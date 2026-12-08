import { createTheme } from '@mui/material/styles';

// All the colours and shapes of the appointments page live in this file.
const INK = '#0c3032';
const LINE = '#dcebe9';

// Soft colours used for tiles, labels and messages.
export const tint = {
  lime: '#dcf2b4',
  teal: '#a3ddd6',
  pink: '#f5c0c3',
  lavender: '#bcc4f4',
  sand: '#f8e2bd',
  mist: '#e8f2f1',
  shell: '#eef6f5',
  panel: '#f9fefe',
  outside: '#e3e6e6',
};

// Each appointment keeps one colour on every screen.
export const kindColour = { blood: tint.lime, ultrasound: tint.teal, specialist: tint.lavender };

// Diagonal stripes mark something that is still being waited for.
export const stripes = (colour: string) =>
  `repeating-linear-gradient(135deg, ${colour} 0 6px, transparent 6px 12px)`;

const appointmentsTheme = createTheme({
  palette: {
    primary: { main: INK, light: tint.mist, dark: '#061d1f', contrastText: '#ffffff' },
    success: { main: '#3a6310', light: tint.lime, contrastText: '#ffffff' },
    warning: { main: '#7d4a00', light: tint.sand, contrastText: '#ffffff' },
    error: { main: '#9c2335', light: tint.pink, contrastText: '#ffffff' },
    info: { main: '#14605a', light: tint.teal, contrastText: '#ffffff' },
    background: { default: tint.shell, paper: '#ffffff' },
    text: { primary: INK, secondary: '#4d6667' },
    divider: LINE,
  },
  typography: {
    fontFamily: '"Hanken Grotesk Variable", sans-serif',
    h1: { fontSize: 'clamp(26px, 3.4vw, 34px)', fontWeight: 500, lineHeight: 1.2, letterSpacing: '-0.01em' },
    h2: { fontSize: 18.5, fontWeight: 600, lineHeight: 1.35 },
    h3: { fontSize: 15.5, fontWeight: 600, lineHeight: 1.4 },
    body1: { fontSize: 15.5, lineHeight: 1.45 },
    body2: { fontSize: 14.5, lineHeight: 1.45 },
    caption: { fontSize: 13, lineHeight: 1.45 },
    button: { fontSize: 14.5, fontWeight: 600, textTransform: 'none' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCssBaseline: { styleOverrides: { body: { backgroundColor: tint.outside } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      // Pill buttons; labels stay on one line.
      styleOverrides: { root: { whiteSpace: 'nowrap', flexShrink: 0, borderRadius: 999, paddingLeft: 18, paddingRight: 18, minHeight: 38 } },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { borderRadius: 24, backgroundColor: tint.panel, borderColor: LINE } },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 999, fontWeight: 600 },
        // Filled labels are pastel with dark writing.
        filled: {
          variants: [
            { props: { color: 'success' }, style: { backgroundColor: tint.lime, color: INK, '& .MuiChip-icon': { color: INK } } },
            { props: { color: 'error' }, style: { backgroundColor: tint.pink, color: INK, '& .MuiChip-icon': { color: INK } } },
          ],
        },
        outlined: { backgroundColor: '#ffffff' },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 18,
          color: INK,
          variants: [
            { props: { severity: 'info' }, style: { backgroundColor: '#d5efec' } },
            { props: { severity: 'success' }, style: { backgroundColor: '#e7f6cd' } },
            { props: { severity: 'warning' }, style: { backgroundColor: '#fbecd0' } },
            { props: { severity: 'error' }, style: { backgroundColor: '#f9d8da' } },
          ],
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: { color: INK, '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: INK, color: '#ffffff' } },
      },
    },
    MuiToggleButtonGroup: { styleOverrides: { root: { backgroundColor: '#ffffff', borderRadius: 999 }, grouped: { '&:first-of-type': { borderTopLeftRadius: 999, borderBottomLeftRadius: 999 }, '&:last-of-type': { borderTopRightRadius: 999, borderBottomRightRadius: 999 } } } },
    MuiDialog: { styleOverrides: { paper: { backgroundColor: tint.panel, variants: [{ props: { fullScreen: false }, style: { borderRadius: 28 } }] } } },
    MuiDialogTitle: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 16, backgroundColor: '#ffffff' } } },
    MuiSnackbarContent: { styleOverrides: { root: { backgroundColor: INK, borderRadius: 999, paddingLeft: 22 } } },
    // Arrow of a drop-down list: centred and a little away from the edge.
    MuiSelect: { styleOverrides: { icon: { right: 12, top: 'calc(50% - 12px)' } } },
  },
});

export default appointmentsTheme;
