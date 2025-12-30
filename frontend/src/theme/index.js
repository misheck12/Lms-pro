import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#0F172A', // Slate 900 - Professional, deep main color
      light: '#334155',
      dark: '#020617',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#6366F1', // Indigo 500 - Vibrant accent
      light: '#818CF8',
      dark: '#4F46E5',
      contrastText: '#ffffff',
    },
    background: {
      default: '#F8FAFC', // Slate 50
      paper: '#ffffff',
    },
    text: {
      primary: '#0F172A', // Slate 900
      secondary: '#64748B', // Slate 500
    },
    success: {
      main: '#10B981', // Emerald 500
      light: '#D1FAE5',
      contrastText: '#064E3B',
    },
    warning: {
      main: '#F59E0B', // Amber 500
      light: '#FEF3C7',
      contrastText: '#78350F',
    },
    error: {
      main: '#EF4444', // Red 500
      light: '#FEE2E2',
      contrastText: '#7F1D1D',
    },
    info: {
      main: '#3B82F6', // Blue 500
      light: '#DBEAFE',
      contrastText: '#1E3A8A',
    },
    // Dashboard Specific Tokens
    dashboard: {
      cardBg: '#ffffff',
      sidebarBg: '#0F172A',
      sidebarText: '#94A3B8',
      sidebarActive: '#ffffff',
      sidebarActiveBg: 'rgba(255, 255, 255, 0.1)',
      divider: '#E2E8F0',
    }
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 700, letterSpacing: '-0.025em' },
    h2: { fontWeight: 700, letterSpacing: '-0.025em' },
    h3: { fontWeight: 700, letterSpacing: '-0.025em' },
    h4: { fontWeight: 600, letterSpacing: '-0.025em' },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 500 },
    subtitle2: { fontWeight: 500 },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
        contained: {
          '&:hover': {
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          border: '1px solid #E2E8F0',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
          }
        }
      }
    }
  },
});

export default theme;
