import { createTheme } from '@mui/material/styles';

// All the colours and shapes of the access pages live in this file.
export const ink = '#101c1f';
const line = '#e3e9f0';

// Soft card colours and the stronger colours used for dots, bars and the ring.
export const tint = { peach: '#fff1e8', blue: '#ebf5ff', pink: '#fdedfb', green: '#eafaf1' };
export const vivid = { orange: '#ff7a00', blue: '#1789f5', purple: '#7b0fc4', red: '#f9434f', green: '#05a64f', yellow: '#ffb52e' };

const accessTheme = createTheme({
  palette: {
    primary: { main: ink, contrastText: '#ffffff' },
    success: { main: '#0b7a3d' },
    warning: { main: '#8f4a00' },
    error: { main: '#c0222f' },
    info: { main: '#0d63b8' },
    background: { default: '#eef3f8', paper: '#ffffff' },
    text: { primary: ink, secondary: '#58666b' },
    divider: line,
  },
  typography: {
    fontFamily: '"Google Sans", sans-serif',
    h1: { fontSize: 'clamp(28px, 3.4vw, 36px)', fontWeight: 400, lineHeight: 1.2 },
    h2: { fontSize: 17, fontWeight: 500, lineHeight: 1.4 },
    h3: { fontSize: 14.5, fontWeight: 700, lineHeight: 1.4 },
    body1: { fontSize: 15, lineHeight: 1.5 },
    body2: { fontSize: 13.5, lineHeight: 1.5 },
    caption: { fontSize: 12, lineHeight: 1.45 },
    button: { fontSize: 14, fontWeight: 500, textTransform: 'none' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      // Pill buttons. Labels stay on one line.
      styleOverrides: {
        root: { whiteSpace: 'nowrap', flexShrink: 0, borderRadius: 999, paddingLeft: 18, paddingRight: 18 },
        outlined: { borderColor: '#d5dde6' },
      },
    },
    MuiIconButton: {
      styleOverrides: { root: { color: ink } },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { borderRadius: 22, borderColor: '#e8edf3', backgroundColor: '#f7fafd' } },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 500 } },
    },
    MuiAlert: {
      styleOverrides: { root: { borderRadius: 16 } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 999, backgroundColor: '#ffffff' },
        // Text and field titles start after the rounded end of the pill.
        input: { paddingLeft: 28, '&.MuiInputBase-inputAdornedStart': { paddingLeft: 20 } },
        notchedOutline: { borderColor: '#d5dde6', paddingLeft: 22 },
      },
    },
    MuiInputLabel: {
      styleOverrides: { outlined: { '&.MuiInputLabel-shrink': { transform: 'translate(28px, -8px) scale(0.75)' }, '&:not(.MuiInputLabel-shrink)': { transform: 'translate(28px, 16px) scale(1)' } } },
    },
    MuiFormHelperText: {
      styleOverrides: { root: { marginLeft: 28 } },
    },
    MuiMenu: {
      styleOverrides: { paper: { borderRadius: 18, boxShadow: '0 12px 32px rgba(16, 28, 31, 0.14)' } },
    },
    MuiMenuItem: {
      styleOverrides: { root: { borderRadius: 12, marginLeft: 8, marginRight: 8 } },
    },
    MuiSelect: {
      // The arrow sits in the middle of the field, away from the edge.
      styleOverrides: {
        icon: {
          right: 14,
          top: '50%',
          transform: 'translateY(-50%)',
          '&.MuiSelect-iconOpen': { transform: 'translateY(-50%) rotate(180deg)' },
        },
        select: { '&.MuiSelect-select': { paddingRight: 46 } },
      },
    },
    MuiTableCell: {
      styleOverrides: { root: { borderColor: line }, head: { fontWeight: 500 } },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { height: 14, borderRadius: 999, backgroundColor: '#dfe2e7' },
        bar: { borderRadius: 999 },
      },
    },
    MuiTooltip: {
      styleOverrides: { tooltip: { backgroundColor: ink, borderRadius: 8 } },
    },
  },
});

export default accessTheme;
