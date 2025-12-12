import { useState, useEffect } from 'react';
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    Skeleton,
    useTheme,
    alpha
} from '@mui/material';
import {
    TableRestaurant as TablesIcon,
    Receipt as OrdersIcon,
    TrendingUp as TrendingIcon,
} from '@mui/icons-material';
import { tablesApi, ordersApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import DailySales from './DailySales';

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalTables: 0,
        occupiedTables: 0,
        activeOrders: 0,
        todayRevenue: 0,
    });
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const theme = useTheme();

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const [tablesRes, ordersRes] = await Promise.all([
                tablesApi.getAll(),
                ordersApi.getActive(),
            ]);

            const tables = tablesRes.data;
            const orders = ordersRes.data;

            setStats({
                totalTables: tables.length,
                occupiedTables: tables.filter((t) => t.status === 'Occupied').length,
                activeOrders: orders.length,
                todayRevenue: orders.reduce((sum, o) => sum + o.total, 0),
            });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        {
            title: 'Mesas Ocupadas',
            value: `${stats.occupiedTables}/${stats.totalTables}`,
            icon: <TablesIcon fontSize="large" />,
            color: theme.palette.primary.main,
            gradient: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.2)} 0%, ${alpha(theme.palette.primary.dark, 0.4)} 100%)`
        },
        {
            title: 'Comandas Activas',
            value: stats.activeOrders,
            icon: <OrdersIcon fontSize="large" />,
            color: theme.palette.info.main,
            gradient: `linear-gradient(135deg, ${alpha(theme.palette.info.main, 0.2)} 0%, ${alpha(theme.palette.info.dark, 0.4)} 100%)`
        }
    ];

    return (
        <Box>
            <Box sx={{ mb: 4 }}>
                <Typography variant="h4" fontWeight="800" sx={{ mb: 1, background: `linear-gradient(90deg, #fff, ${theme.palette.grey[400]})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    ¡Hola, {user?.fullName || user?.username}! 👋
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Bienvenido al panel de control de Las Palmeras
                </Typography>
            </Box>

            <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={4}>
                    <DailySales />
                </Grid>
                {statCards.map((stat, index) => (
                    <Grid item xs={12} sm={6} md={4} key={index}>
                        {loading ? (
                            <Skeleton variant="rounded" height={160} sx={{ borderRadius: 4 }} />
                        ) : (
                            <Card
                                sx={{
                                    height: '100%',
                                    position: 'relative',
                                    overflow: 'hidden',
                                    '&::before': {
                                        content: '""',
                                        position: 'absolute',
                                        top: 0,
                                        right: 0,
                                        width: '150px',
                                        height: '150px',
                                        background: stat.gradient,
                                        borderRadius: '50%',
                                        filter: 'blur(40px)',
                                        opacity: 0.5,
                                        transform: 'translate(30%, -30%)'
                                    }
                                }}
                            >
                                <CardContent sx={{ p: 3, position: 'relative', zIndex: 1 }}>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'flex-start',
                                            mb: 2
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                p: 1.5,
                                                borderRadius: 3,
                                                bgcolor: alpha(stat.color, 0.1),
                                                color: stat.color,
                                                display: 'flex'
                                            }}
                                        >
                                            {stat.icon}
                                        </Box>
                                    </Box>

                                    <Typography variant="h3" fontWeight="800" sx={{ mb: 0.5 }}>
                                        {stat.value}
                                    </Typography>
                                    <Typography variant="subtitle1" fontWeight="600" color="text.secondary">
                                        {stat.title}
                                    </Typography>
                                </CardContent>
                            </Card>
                        )}
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
};

export default Dashboard;
