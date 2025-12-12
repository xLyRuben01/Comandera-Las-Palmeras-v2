import { createTheme, alpha } from '@mui/material/styles';

// Paleta de colores Premium - Negro y Dorado
const colors = {
    background: '#0A0A0A', // Negro profundo
    paper: '#141414', // Negro carbón
    cardBg: '#1A1A1A', // Negro elevado
    primary: '#D4AF37', // Dorado clásico (Gold)
    primaryLight: '#E8C967', // Dorado claro
    primaryDark: '#B8962E', // Dorado oscuro
    secondary: '#C9A962', // Dorado champán
    accent: '#FFD700', // Oro brillante para acentos
    error: '#E53935',
    warning: '#FFA726',
    success: '#66BB6A',
    info: '#42A5F5',
    text: {
        primary: '#FFFFFF',
        secondary: '#A0A0A0',
        gold: '#D4AF37',
    },
    border: '#2A2A2A',
};

const theme = createTheme({
    palette: {
        mode: 'dark',
        primary: {
            main: colors.primary,
            light: colors.primaryLight,
            dark: colors.primaryDark,
            contrastText: '#000000',
        },
        secondary: {
            main: colors.secondary,
            light: '#DAC185',
            dark: '#A68B3D',
            contrastText: '#000000',
        },
        background: {
            default: colors.background,
            paper: colors.paper,
        },
        error: { main: colors.error },
        warning: { main: colors.warning },
        info: { main: colors.info },
        success: { main: colors.success },
        text: {
            primary: colors.text.primary,
            secondary: colors.text.secondary,
        },
        divider: colors.border,
    },
    typography: {
        fontFamily: "'Inter', 'Roboto', sans-serif",
        h1: { fontWeight: 700, letterSpacing: '-0.02em' },
        h2: { fontWeight: 700, letterSpacing: '-0.02em' },
        h3: { fontWeight: 600, letterSpacing: '-0.01em' },
        h4: { fontWeight: 600, letterSpacing: '-0.01em' },
        h5: { fontWeight: 600 },
        h6: { fontWeight: 600 },
        button: { textTransform: 'none', fontWeight: 600, letterSpacing: '0.02em' },
    },
    shape: {
        borderRadius: 12,
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    scrollbarColor: `${colors.paper} ${colors.background}`,
                    '&::-webkit-scrollbar, & *::-webkit-scrollbar': {
                        backgroundColor: 'transparent',
                        width: '8px',
                        height: '8px',
                    },
                    '&::-webkit-scrollbar-thumb, & *::-webkit-scrollbar-thumb': {
                        borderRadius: 8,
                        backgroundColor: alpha(colors.primary, 0.3),
                        minHeight: 24,
                    },
                    '&::-webkit-scrollbar-thumb:hover, & *::-webkit-scrollbar-thumb:hover': {
                        backgroundColor: alpha(colors.primary, 0.5),
                    },
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 10,
                    padding: '10px 24px',
                    transition: 'all 0.2s ease-in-out',
                    fontWeight: 600,
                },
                contained: {
                    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
                    boxShadow: `0 4px 20px 0 ${alpha(colors.primary, 0.4)}`,
                    '&:hover': {
                        background: `linear-gradient(135deg, ${colors.primaryLight} 0%, ${colors.primary} 100%)`,
                        transform: 'translateY(-2px)',
                        boxShadow: `0 6px 24px 0 ${alpha(colors.primary, 0.5)}`,
                    },
                },
                outlined: {
                    borderWidth: '1.5px',
                    borderColor: colors.primary,
                    color: colors.primary,
                    '&:hover': {
                        borderWidth: '1.5px',
                        backgroundColor: alpha(colors.primary, 0.1),
                        borderColor: colors.primaryLight,
                    },
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                    backgroundColor: colors.cardBg,
                    border: `1px solid ${colors.border}`,
                    boxShadow: '0 4px 24px -1px rgba(0, 0, 0, 0.4)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: `0 12px 40px -4px ${alpha(colors.primary, 0.15)}`,
                        borderColor: alpha(colors.primary, 0.4),
                    },
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: 'none',
                    backgroundColor: colors.paper,
                },
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: alpha(colors.background, 0.95),
                    backdropFilter: 'blur(12px)',
                    borderBottom: `1px solid ${colors.border}`,
                    boxShadow: 'none',
                },
            },
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    backgroundColor: colors.background,
                    borderRight: `1px solid ${colors.border}`,
                },
            },
        },
        MuiListItemButton: {
            styleOverrides: {
                root: {
                    borderRadius: 10,
                    margin: '4px 8px',
                    padding: '12px 16px',
                    transition: 'all 0.2s',
                    '&.Mui-selected': {
                        backgroundColor: alpha(colors.primary, 0.15),
                        color: colors.primary,
                        borderLeft: `3px solid ${colors.primary}`,
                        '&:hover': {
                            backgroundColor: alpha(colors.primary, 0.2),
                        },
                        '& .MuiListItemIcon-root': {
                            color: colors.primary,
                        },
                    },
                    '&:hover': {
                        backgroundColor: alpha(colors.primary, 0.08),
                    },
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    fontWeight: 600,
                },
                filled: {
                    '&.MuiChip-colorPrimary': {
                        background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
                    },
                },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        backgroundColor: alpha('#000', 0.2),
                        '& fieldset': {
                            borderColor: colors.border,
                            borderWidth: 1.5,
                        },
                        '&:hover fieldset': {
                            borderColor: alpha(colors.primary, 0.5),
                        },
                        '&.Mui-focused fieldset': {
                            borderColor: colors.primary,
                            boxShadow: `0 0 0 3px ${alpha(colors.primary, 0.15)}`,
                        },
                    },
                    '& .MuiInputLabel-root.Mui-focused': {
                        color: colors.primary,
                    },
                },
            },
        },
        MuiSelect: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: colors.border,
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: alpha(colors.primary, 0.5),
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: colors.primary,
                    },
                },
            },
        },
        MuiTableHead: {
            styleOverrides: {
                root: {
                    '& .MuiTableCell-head': {
                        backgroundColor: colors.cardBg,
                        color: colors.primary,
                        fontWeight: 700,
                        borderBottom: `2px solid ${colors.primary}`,
                    },
                },
            },
        },
        MuiTableRow: {
            styleOverrides: {
                root: {
                    '&:hover': {
                        backgroundColor: alpha(colors.primary, 0.05),
                    },
                },
            },
        },
        MuiTab: {
            styleOverrides: {
                root: {
                    '&.Mui-selected': {
                        color: colors.primary,
                    },
                },
            },
        },
        MuiTabs: {
            styleOverrides: {
                indicator: {
                    backgroundColor: colors.primary,
                    height: 3,
                },
            },
        },
        MuiFab: {
            styleOverrides: {
                root: {
                    background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.primaryDark} 100%)`,
                    boxShadow: `0 4px 20px 0 ${alpha(colors.primary, 0.5)}`,
                    '&:hover': {
                        background: `linear-gradient(135deg, ${colors.primaryLight} 0%, ${colors.primary} 100%)`,
                    },
                },
            },
        },
        MuiIconButton: {
            styleOverrides: {
                root: {
                    transition: 'all 0.2s',
                    '&:hover': {
                        color: colors.primary,
                        backgroundColor: alpha(colors.primary, 0.1),
                    },
                },
            },
        },
        MuiTooltip: {
            styleOverrides: {
                tooltip: {
                    backgroundColor: colors.cardBg,
                    border: `1px solid ${colors.border}`,
                    color: colors.text.primary,
                },
            },
        },
        MuiDialog: {
            styleOverrides: {
                paper: {
                    backgroundColor: colors.paper,
                    border: `1px solid ${colors.border}`,
                },
            },
        },
        MuiAlert: {
            styleOverrides: {
                root: {
                    borderRadius: 10,
                },
            },
        },
    },
});

export default theme;
