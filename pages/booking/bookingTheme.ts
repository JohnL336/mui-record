import { createTheme } from '@mui/material/styles';

// Small changes to the default MUI theme, to match the design screenshots.
const bookingTheme = createTheme({
  palette: {
    primary: { main: '#1565c0' },
    background: { default: '#f5f5f5' },
  },
  typography: {
    button: { textTransform: 'none', fontSize: '0.9375rem', fontWeight: 500 },
  },
  components: {
    // Button labels stay on one line.
    MuiButton: { styleOverrides: { root: { whiteSpace: 'nowrap' } } },
  },
});

export default bookingTheme;
