import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#A8DCD1', // Muted Teal
      contrastText: '#000000',
    },
    secondary: {
      main: '#D6F8E8', // Light Mint
      contrastText: '#000000',
    },
    text: {
      primary: '#0e172a',
      secondary: '#64748b',
    },
    background: {
      default: '#f1f5f9', // Slate-100
      paper: '#ffffff',
    },
    // Dashboard specific colors matching the design system
    dashboard: {
      teams: '#3B82F6',       // Blue-500
      fixtures: '#10B981',    // Emerald-500
      referees: '#14B8A6',    // Teal-500
      divisions: '#6366F1',   // Indigo-500
      chartRegistrations: '#60A5FA', // Blue-400
      chartFixtures: '#6EE7B7',      // Emerald-300
      teamBg: 'rgba(59, 130, 246, 0.1)',
      fixtureBg: 'rgba(16, 185, 129, 0.1)',
      refereeBg: 'rgba(20, 184, 166, 0.1)',
      divisionBg: 'rgba(99, 102, 241, 0.1)',
    },
    success: {
      main: '#10B981',
      light: '#D1FAE5',
      contrastText: '#ffffff',
    },
    info: {
      main: '#3B82F6',
      light: '#DBEAFE',
      contrastText: '#ffffff',
    },
    warning: {
      main: '#F59E0B',
      light: '#FEF3C7',
      contrastText: '#ffffff',
    },
    error: {
      main: '#EF4444',
      light: '#FEE2E2',
      contrastText: '#ffffff',
    }
  },
  shape: {
    borderRadius: 16,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: '#ffffff',
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
          border: '1px solid #e2e8f0',
          borderRadius: 16,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        elevation0: {
          boxShadow: 'none',
          border: '1px solid #e2e8f0',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          fontWeight: 600,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
        containedPrimary: {
          color: '#0f172a',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 6,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
          },
        },
      },
    },
  },
  typography: {
    fontFamily: [
      'Inter',
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
    h1: { fontWeight: 700, letterSpacing: '-0.025em' },
    h2: { fontWeight: 700, letterSpacing: '-0.025em' },
    h3: { fontWeight: 700, letterSpacing: '-0.025em' },
    h4: { fontWeight: 700, letterSpacing: '-0.025em' },
    h5: { fontWeight: 600, letterSpacing: '-0.025em' },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 500 },
    subtitle2: { fontWeight: 600 },
    body1: { color: '#334155' },
    body2: { color: '#64748b' },
  },
});

export default theme;
