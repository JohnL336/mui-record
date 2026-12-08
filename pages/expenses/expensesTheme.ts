import { createTheme } from '@mui/material/styles';

// All the colours, fonts and shapes of the expense pages live in this file.
const ink = '#1f1e18'; // near black: main buttons, ticks, selected menu item
const orange = '#c8421a'; // accent, dark enough for white text
const heading = { fontFamily: '"Inter Tight", Inter, sans-serif', fontWeight: 500, letterSpacing: '-0.01em' };
const pill = 999;

// Soft diagonal stripes, used for "not finished yet" parts of bars.
export const stripes = (base: string) => `repeating-linear-gradient(135deg, ${base} 0 4px, rgba(255,255,255,0.45) 4px 6px)`;

const expensesTheme = createTheme({
  palette: {
    primary: { main: ink, contrastText: '#ffffff' },
    secondary: { main: orange, dark: '#a83410', contrastText: '#ffffff' },
    success: { main: '#17734a' },
    warning: { main: '#9a5b00' },
    error: { main: '#b3261e' },
    info: { main: '#2f5fae' },
    background: { default: '#eaeaea', paper: '#ffffff' },
    text: { primary: ink, secondary: '#67665f' },
    divider: '#ececea',
    grey: { 50: '#f6f6f5', 100: '#f0f0ee' },
  },
  typography: {
    fontFamily: 'Inter, sans-serif',
    h1: { ...heading, fontSize: 36, lineHeight: 1.2, '@media (max-width:599px)': { fontSize: 27 } },
    h2: { ...heading, fontSize: 19, lineHeight: 1.35 },
    h3: { ...heading, fontSize: 15, lineHeight: 1.45 },
    h4: { ...heading, fontSize: 32, lineHeight: 1.2 }, // large amounts
    body1: { fontSize: 15, lineHeight: 1.55 },
    body2: { fontSize: 13.5, lineHeight: 1.5 },
    caption: { fontSize: 12, lineHeight: 1.5 },
    button: { fontSize: 14, fontWeight: 500, textTransform: 'none' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        // Button labels stay on one line.
        root: { whiteSpace: 'nowrap', flexShrink: 0, borderRadius: pill, paddingLeft: 18, paddingRight: 18, minHeight: 38 },
        sizeSmall: { minHeight: 32, paddingLeft: 14, paddingRight: 14, fontSize: 13 },
        sizeLarge: { minHeight: 46 },
      },
      variants: [
        // Outlined buttons look like the soft grey pills of the reference.
        {
          props: { variant: 'outlined', color: 'primary' },
          style: { backgroundColor: '#f2f2f0', borderColor: '#e8e8e5', '&:hover': { backgroundColor: '#e9e9e6', borderColor: '#dcdcd8' } },
        },
      ],
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { borderRadius: 20, border: '1px solid #f0f0ee' } },
    },
    MuiAlert: { styleOverrides: { root: { borderRadius: 16 } } },
    MuiCheckbox: { styleOverrides: { root: { '&:not(.Mui-checked):not(.Mui-disabled):not(.MuiCheckbox-indeterminate)': { color: '#b9b8b2' } } } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 14, backgroundColor: '#ffffff' } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 24 } } },
    MuiTableCell: { styleOverrides: { root: { borderColor: '#f0f0ee' }, head: { color: '#67665f', backgroundColor: '#f7f7f6', fontWeight: 500 } } },
    MuiTabs: {
      styleOverrides: { root: { minHeight: 0 }, indicator: { display: 'none' }, list: { gap: 4 } },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 36,
          minWidth: 0,
          padding: '6px 16px',
          borderRadius: pill,
          textTransform: 'none',
          fontWeight: 500,
          '&.Mui-selected': { backgroundColor: ink, color: '#ffffff' },
        },
      },
    },
    MuiStepIcon: { styleOverrides: { root: { '&.Mui-completed': { color: orange }, '&.Mui-active': { color: orange } } } },
  },
});

export default expensesTheme;
