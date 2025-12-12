import { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box, Skeleton, useTheme, alpha } from '@mui/material';
import { TrendingUp as TrendingIcon } from '@mui/icons-material';
import { statsApi } from '../../services/api';

const DailySales = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const theme = useTheme();

    useEffect(() => {
        loadStats();
        // Refresh every minute to keep it updated in near real-time
        const interval = setInterval(loadStats, 60000);
        return () => clearInterval(interval);
    }, []);

    const loadStats = async () => {
        try {
            const response = await statsApi.getDaily();
            setStats(response.data);
        } catch (error) {
            console.error('Error loading daily sales:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 4 }} />;

    // Theme colors for "Sales" - matching Dashboard style (Secondary/Purple/Pink theme)
    const color = theme.palette.secondary.main;
    const gradient = `linear-gradient(135deg, ${alpha(theme.palette.secondary.main, 0.2)} 0%, ${alpha(theme.palette.secondary.dark, 0.4)} 100%)`;

    return (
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
                    background: gradient,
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
                            bgcolor: alpha(color, 0.1),
                            color: color,
                            display: 'flex'
                        }}
                    >
                        <TrendingIcon fontSize="large" />
                    </Box>
                </Box>

                <Typography variant="h3" fontWeight="800" sx={{ mb: 0.5 }}>
                    {stats?.totalSales.toFixed(2)}€
                </Typography>
                <Typography variant="subtitle1" fontWeight="600" color="text.secondary">
                    Ventas del Día
                </Typography>

                {/* Optional: Small text for breakdown */}
                <Box sx={{ mt: 1, display: 'flex', gap: 2 }}>
                    <Typography variant="caption" color="text.secondary">
                        Efec: {stats?.cashSales.toFixed(2)}€
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        Tarj: {stats?.cardSales.toFixed(2)}€
                    </Typography>
                </Box>
            </CardContent>
        </Card>
    );
};

export default DailySales;
