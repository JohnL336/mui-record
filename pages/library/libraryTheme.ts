import { createTheme } from '@mui/material/styles';

// All the colours and sizes of the library page live in this file.
declare module '@mui/material/styles' {
  interface Palette {
    library: LibraryColors;
  }
  interface PaletteOptions {
    library?: LibraryColors;
  }
}

interface LibraryColors {
  bannerBg: string;
  bannerText: string;
  dueBorder: string;
  waitingBorder: string;
  dueChipBg: string;
  dueChipText: string;
  readyChipBg: string;
  readyChipText: string;
  holdChipBg: string;
  holdChipText: string;
}

const libraryTheme = createTheme({
  palette: {
    primary: { main: '#1565c0' },
    background: { default: '#f5f5f5', paper: '#ffffff' },
    text: { primary: '#212121', secondary: '#616161' },
    divider: '#e0e0e0',
    library: {
      bannerBg: '#fff4e5',
      bannerText: '#5f3200',
      dueBorder: '#8a4b00',
      waitingBorder: '#9e9e9e',
      dueChipBg: '#fff4e5',
      dueChipText: '#7a4100',
      readyChipBg: '#e8f5e9',
      readyChipText: '#1b5e20',
      holdChipBg: '#eeeeee',
      holdChipText: '#424242',
    },
  },
  typography: {
    fontFamily: 'Roboto, sans-serif',
    h1: { fontSize: 32, fontWeight: 700, lineHeight: 1.5, letterSpacing: 0 },
    h2: { fontSize: 22, fontWeight: 700, lineHeight: 1.5, letterSpacing: 0 },
    h3: { fontSize: 20, fontWeight: 700, lineHeight: 1.5, letterSpacing: 0 },
    h4: { fontSize: 28, fontWeight: 700, lineHeight: 1.5, letterSpacing: 0 },
    body1: { fontSize: 16, lineHeight: 1.5, letterSpacing: 0 },
    body2: { fontSize: 15, lineHeight: 1.5, letterSpacing: 0 },
    caption: { fontSize: 14, lineHeight: 1.5, letterSpacing: 0 },
    button: { fontSize: 15, fontWeight: 500, lineHeight: 1.2, letterSpacing: 0, textTransform: 'none' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { lineHeight: 1.5, letterSpacing: 0 } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        // Button labels stay on one line.
        root: { minHeight: 44, borderRadius: 4, padding: '0 20px', whiteSpace: 'nowrap' },
        outlined: ({ theme }) => ({ borderColor: theme.palette.primary.main }),
      },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { borderRadius: 8, boxShadow: 'none' } },
    },
    MuiChip: {
      styleOverrides: {
        root: { height: 29, borderRadius: 16, fontSize: 14, fontWeight: 500, letterSpacing: 0 },
        label: { paddingLeft: 12, paddingRight: 12 },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { maxWidth: 520, borderRadius: 8, padding: '28px 32px', margin: 32 },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: { variants: [{ props: { invisible: false }, style: { backgroundColor: 'rgba(0, 0, 0, 0.5)' } }] },
      },
    },
  },
});

export default libraryTheme;
