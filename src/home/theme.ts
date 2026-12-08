import { createTheme, responsiveFontSizes } from '@mui/material/styles';

export const INK = '#141414';
export const PAPER = '#f3f1ea';
export const LIME = '#d9fb4f';
export const COBALT = '#3a2fd9';

const display = '"Bricolage Grotesque Variable", "Inter", sans-serif';
const heading = { fontFamily: display, fontWeight: 700, letterSpacing: '-0.02em' };

export const theme = responsiveFontSizes(
  createTheme({
    palette: {
      primary: { main: INK, contrastText: '#fff' },
      secondary: { main: COBALT, contrastText: '#fff' },
      background: { default: PAPER, paper: '#fff' },
      text: { primary: INK, secondary: '#57554f' },
      divider: 'rgba(20,20,20,0.12)',
    },
    typography: {
      fontFamily: 'Inter, sans-serif',
      h1: { ...heading, fontWeight: 800, fontSize: '5rem', lineHeight: 0.98, letterSpacing: '-0.035em' },
      h2: { ...heading, fontSize: '3rem', lineHeight: 1.05 },
      h3: { ...heading, fontSize: '2.25rem', lineHeight: 1.1 },
      h5: { ...heading, lineHeight: 1.2 },
      h6: heading,
      overline: { fontWeight: 700, letterSpacing: '0.14em' },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    shape: { borderRadius: 8 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: { scrollBehavior: 'smooth' },
          '@media (prefers-reduced-motion: reduce)': {
            html: { scrollBehavior: 'auto' },
            '*': { transition: 'none !important' },
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { borderRadius: 999, whiteSpace: 'nowrap', paddingInline: 18 } },
      },
      MuiCard: {
        defaultProps: { variant: 'outlined' },
        styleOverrides: { root: { borderRadius: 20 } },
      },
      MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    },
  }),
);
