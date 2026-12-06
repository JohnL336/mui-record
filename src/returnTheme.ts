import { createTheme } from '@mui/material/styles';

// All the colours and sizes of the return pages live in this file.
const returnTheme = createTheme({
  palette: {
    primary: { main: '#1565c0' },
    background: { default: '#f5f5f5', paper: '#ffffff' },
    text: { primary: '#212121', secondary: '#616161' },
    divider: '#e0e0e0',
  },
  typography: {
    fontFamily: 'Roboto, sans-serif',
    fontSize: 14,
    h1: { fontSize: 32, fontWeight: 700, lineHeight: 1.5, letterSpacing: 0 },
    h2: { fontSize: 22, fontWeight: 700, lineHeight: 1.5, letterSpacing: 0 },
    h3: { fontSize: 18, fontWeight: 700, lineHeight: 1.5, letterSpacing: 0 },
    body1: { fontSize: 16, lineHeight: 1.5, letterSpacing: 0 },
    button: { fontSize: 15, fontWeight: 500, lineHeight: 1.5, letterSpacing: 0, textTransform: 'none' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { fontSize: 16, lineHeight: 1.5, letterSpacing: 0 } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          minHeight: 44,
          borderRadius: 4,
          // Button labels stay on one line.
          whiteSpace: 'nowrap',
          paddingLeft: 22,
          paddingRight: 22,
          variants: [
            { props: { variant: 'outlined' }, style: ({ theme }) => ({ borderColor: theme.palette.primary.main }) },
          ],
        },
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
        }),
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { height: 25, fontSize: 14, fontWeight: 500, letterSpacing: 0, backgroundColor: '#e8f5e9', color: '#1b5e20' },
        label: { paddingLeft: 12, paddingRight: 12 },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: { fontSize: 16, lineHeight: 1.5, letterSpacing: 0, padding: '4px 16px' },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: { padding: 0, color: '#8a8a8a', '& .MuiSvgIcon-root': { fontSize: 28 } },
      },
    },
    MuiRadio: {
      styleOverrides: {
        root: { padding: 3, color: '#8a8a8a' },
      },
    },
  },
});

export default returnTheme;
