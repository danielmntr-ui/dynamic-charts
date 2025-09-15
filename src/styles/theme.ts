import { createTheme } from '@mui/material/styles';

// Create a dark theme with a professional finance/banking aesthetic
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#FF8F00',
      light: '#FFB74D',
      dark: '#C67100',
      contrastText: '#fff',
    },
    secondary: {
      main: '#29B6F6',
      light: '#4FC3F7',
      dark: '#0288D1',
      contrastText: '#fff',
    },
    background: {
      paper: '#121212',
      default: '#000000',
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#B3B3B3',
    },
    divider: 'rgba(255, 255, 255, 0.08)',
  },
  typography: {
    fontFamily: '"IBM Plex Mono", "Roboto Mono", monospace',
    fontSize: 12,
    h1: {
      fontSize: '1.75rem',
      fontWeight: 600,
      letterSpacing: '0.02em',
    },
    h2: {
      fontSize: '1.5rem',
      fontWeight: 600,
      letterSpacing: '0.02em',
    },
    h3: {
      fontSize: '1.25rem',
      fontWeight: 600,
      letterSpacing: '0.02em',
    },
    h4: {
      fontSize: '1.1rem',
      fontWeight: 500,
      letterSpacing: '0.02em',
    },
    body1: {
      fontSize: '0.875rem',
      letterSpacing: '0.01em',
    },
    body2: {
      fontSize: '0.75rem',
      letterSpacing: '0.01em',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          scrollbarColor: '#333333 #121212',
          '&::-webkit-scrollbar, & *::-webkit-scrollbar': {
            backgroundColor: '#121212',
            width: '6px',
            height: '6px',
          },
          '&::-webkit-scrollbar-thumb, & *::-webkit-scrollbar-thumb': {
            borderRadius: 3,
            backgroundColor: '#333333',
            minHeight: 24,
          },
          '&::-webkit-scrollbar-thumb:hover, & *::-webkit-scrollbar-thumb:hover': {
            backgroundColor: '#404040',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          borderRadius: 2,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          boxShadow: '0px 2px 4px -1px rgba(0,0,0,0.4)',
          border: '1px solid rgba(255, 255, 255, 0.05)',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 8,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: '#000000',
          color: '#FF8F00',
          border: '1px solid rgba(255, 143, 0, 0.3)',
          fontFamily: '"IBM Plex Mono", "Roboto Mono", monospace',
          fontSize: '11px',
          padding: '4px 8px',
          borderRadius: '2px',
        },
        arrow: {
          color: '#FF8F00',
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundColor: '#000000',
          border: '1px solid rgba(255, 255, 255, 0.05)',
          boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.5)',
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          fontFamily: '"IBM Plex Mono", "Roboto Mono", monospace',
          fontSize: '11px',
          height: '32px',
          '&:hover': {
            backgroundColor: 'rgba(255, 143, 0, 0.1)',
          },
          '&.Mui-selected': {
            backgroundColor: 'rgba(255, 143, 0, 0.2)',
            '&:hover': {
              backgroundColor: 'rgba(255, 143, 0, 0.3)',
            },
          },
        },
      },
    },
  },
});

export default theme; 