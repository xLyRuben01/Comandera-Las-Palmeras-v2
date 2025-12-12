import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
    Box,
    AppBar,
    Toolbar,
    Typography,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    IconButton,
    Avatar,
    Menu,
    MenuItem,
    Divider,
    useTheme,
    useMediaQuery,
    alpha
} from '@mui/material';
import {
    Menu as MenuIcon,
    TableRestaurant as TablesIcon,
    Receipt as OrdersIcon,
    ConfirmationNumber as TicketsIcon,
    Restaurant as ProductsIcon,
    People as UsersIcon,
    Dashboard as DashboardIcon,
    Logout as LogoutIcon,
    ChevronLeft as ChevronLeftIcon,
    Restaurant as RestaurantIcon,
    TrendingUp as TrendingIcon
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';

const drawerWidth = 260;

const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/', roles: ['Admin', 'Camarero', 'Chef', 'Cajero'] },
    { text: 'Mesas', icon: <TablesIcon />, path: '/tables', roles: ['Admin', 'Camarero', 'Chef', 'Cajero'] },
    { text: 'Comandas', icon: <OrdersIcon />, path: '/orders', roles: ['Admin', 'Camarero', 'Chef'] },
    { text: 'Tickets', icon: <TicketsIcon />, path: '/tickets', roles: ['Admin', 'Camarero', 'Cajero'] },
    { text: 'Analytics', icon: <TrendingIcon />, path: '/analytics', roles: ['Admin'] },
    { text: 'Productos', icon: <ProductsIcon />, path: '/products', roles: ['Admin'] },
    { text: 'Usuarios', icon: <UsersIcon />, path: '/users', roles: ['Admin'] },
];

const Layout = () => {
    const [drawerOpen, setDrawerOpen] = useState(true);
    const [anchorEl, setAnchorEl] = useState(null);
    const { user, logout, hasRole } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const handleDrawerToggle = () => {
        setDrawerOpen(!drawerOpen);
    };

    const handleMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const filteredMenuItems = menuItems.filter((item) =>
        item.roles.some((role) => hasRole(role))
    );

    const drawer = (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Toolbar
                sx={{
                    px: 3,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    minHeight: '80px !important'
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box
                        sx={{
                            width: 32,
                            height: 32,
                            borderRadius: '8px',
                            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <RestaurantIcon sx={{ fontSize: 18, color: '#000' }} />
                    </Box>
                    <Typography variant="h6" fontWeight="800" sx={{ background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        Comandera
                    </Typography>
                </Box>
            </Toolbar>

            <List sx={{ px: 2, py: 2, flexGrow: 1 }}>
                {filteredMenuItems.map((item) => (
                    <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
                        <ListItemButton
                            onClick={() => {
                                navigate(item.path);
                                if (isMobile) setDrawerOpen(false);
                            }}
                            selected={location.pathname === item.path}
                        >
                            <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
                            <ListItemText
                                primary={item.text}
                                primaryTypographyProps={{ fontWeight: location.pathname === item.path ? 600 : 500 }}
                            />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>

            <Box sx={{ p: 2 }}>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        p: 2,
                        borderRadius: 3,
                        backgroundColor: (theme) => alpha(theme.palette.background.paper, 0.5),
                        border: '1px solid',
                        borderColor: 'divider',
                    }}
                >
                    <Avatar
                        sx={{
                            width: 40,
                            height: 40,
                            background: `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.secondary.dark} 100%)`,
                            fontSize: '1rem',
                            fontWeight: 600
                        }}
                    >
                        {user?.fullName?.charAt(0) || user?.username?.charAt(0) || 'U'}
                    </Avatar>
                    <Box sx={{ ml: 2, overflow: 'hidden' }}>
                        <Typography variant="subtitle2" fontWeight={700} noWrap>
                            {user?.fullName || user?.username}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                            {user?.role}
                        </Typography>
                    </Box>
                </Box>
            </Box>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
            <AppBar
                position="fixed"
                color="transparent"
                elevation={0}
                sx={{
                    width: { md: `calc(100% - ${drawerOpen ? drawerWidth : 0}px)` },
                    ml: { md: `${drawerOpen ? drawerWidth : 0}px` },
                    transition: theme.transitions.create(['width', 'margin'], {
                        easing: theme.transitions.easing.sharp,
                        duration: theme.transitions.duration.leavingScreen,
                    }),
                    backdropFilter: 'blur(12px)',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                }}
            >
                <Toolbar sx={{ minHeight: '80px !important' }}>
                    <IconButton
                        color="inherit"
                        edge="start"
                        onClick={handleDrawerToggle}
                        sx={{ mr: 2 }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" fontWeight="700" noWrap component="div" sx={{ flexGrow: 1 }}>
                        {filteredMenuItems.find((item) => item.path === location.pathname)?.text || 'Dashboard'}
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton onClick={handleMenuOpen}>
                            <Avatar
                                sx={{
                                    width: 36,
                                    height: 36,
                                    border: `2px solid ${theme.palette.primary.main}`,
                                    background: 'transparent'
                                }}
                                src={`https://ui-avatars.com/api/?name=${user?.fullName || user?.username}&background=random`}
                            />
                        </IconButton>
                    </Box>

                    <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleMenuClose}
                        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                        PaperProps={{
                            sx: {
                                mt: 1.5,
                                borderRadius: 3,
                                minWidth: 180,
                                boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
                                border: '1px solid',
                                borderColor: 'divider',
                                background: alpha(theme.palette.background.paper, 0.9),
                                backdropFilter: 'blur(10px)'
                            }
                        }}
                    >
                        <MenuItem onClick={handleLogout} sx={{ borderRadius: 1, mx: 1 }}>
                            <ListItemIcon>
                                <LogoutIcon fontSize="small" sx={{ color: 'error.main' }} />
                            </ListItemIcon>
                            <Typography color="error.main" fontWeight="600">Cerrar Sesión</Typography>
                        </MenuItem>
                    </Menu>
                </Toolbar>
            </AppBar>

            <Drawer
                variant={isMobile ? 'temporary' : 'persistent'}
                open={drawerOpen}
                onClose={handleDrawerToggle}
                sx={{
                    width: drawerWidth,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': {
                        width: drawerWidth,
                        boxSizing: 'border-box',
                        borderRight: '1px solid',
                        borderColor: 'divider',
                        background: theme.palette.background.default,
                    },
                }}
            >
                {drawer}
            </Drawer>

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: { xs: 2, md: 3 },
                    width: { md: `calc(100% - ${drawerOpen ? drawerWidth : 0}px)` },
                    ml: { md: 0 },
                    mt: '80px',
                    transition: theme.transitions.create(['width', 'margin'], {
                        easing: theme.transitions.easing.sharp,
                        duration: theme.transitions.duration.leavingScreen,
                    }),
                    overflowX: 'hidden'
                }}
            >
                <Outlet />
            </Box>
        </Box>
    );
};

export default Layout;
