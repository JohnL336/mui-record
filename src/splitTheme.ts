import { createTheme } from '@mui/material/styles';

// All the colours and sizes of the dinner bill page live in this file.
const splitTheme = createTheme({
  palette: {
    primary: { main: '#1565c0' },
    background: { default: '#f5f5f5', paper: '#ffffff' },
    text: { primary: '#212121', secondary: '#616161' },
    divider: '#e0e0e0',
  },
  typography: {
    fontFamily: 'Roboto, sans-serif',
    h1: { fontSize: 32, fontWeight: 700, lineHeight: 1.5, letterSpacing: 0 },
    h2: { fontSize: 22, fontWeight: 700, lineHeight: 1.5, letterSpacing: 0 },
    h3: { fontSize: 28, fontWeight: 700, lineHeight: 1.5, letterSpacing: 0 },
    body1: { fontSize: 16, lineHeight: 1.5, letterSpacing: 0 },
    body2: { fontSize: 14, lineHeight: 1.5, letterSpacing: 0 },
    button: { fontSize: 15, fontWeight: 500, lineHeight: 1.2, letterSpacing: 0, textTransform: 'none' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { lineHeight: 1.5, letterSpacing: 0 } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          minHeight: 44,
          borderRadius: 4,
          variants: [
            // Filled buttons are as narrow as their longest word, so "Review split" sits on two lines.
            { props: { variant: 'contained' }, style: { width: 'min-content', padding: '4px 36px' } },
            { props: { variant: 'outlined' }, style: { padding: '4px 19px' } },
          ],
        },
        outlined: ({ theme }) => ({ borderColor: theme.palette.primary.main }),
      },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: {
        root: ({ theme }) => ({
          borderColor: theme.palette.divider,
          borderRadius: 8,
          boxShadow: 'none',
          padding: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }),
      },
    },
    MuiFormLabel: {
      styleOverrides: {
        root: ({ theme }) => ({
          color: theme.palette.text.primary,
          fontSize: 16,
          fontWeight: 500,
          lineHeight: 1.5,
          letterSpacing: 0,
          '&.Mui-focused': { color: theme.palette.text.primary },
        }),
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { height: 52, borderRadius: 4, fontSize: 18, letterSpacing: 0 },
        notchedOutline: { borderColor: '#8a8a8a' },
        input: { boxSizing: 'border-box', height: '100%', padding: '0 14px' },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: ({ theme }) => ({
          padding: '12px 8px',
          fontSize: 16,
          lineHeight: 1.5,
          letterSpacing: 0,
          borderBottom: `1px solid ${theme.palette.divider}`,
        }),
        head: ({ theme }) => ({ color: theme.palette.text.secondary, fontSize: 14, fontWeight: 700 }),
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: ({ theme }) => ({
          maxWidth: 600,
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: 8,
          padding: 24,
          margin: 32,
        }),
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: { variants: [{ props: { invisible: false }, style: { backgroundColor: 'rgba(0, 0, 0, 0.5)' } }] },
      },
    },
  },
});

export default splitTheme;
