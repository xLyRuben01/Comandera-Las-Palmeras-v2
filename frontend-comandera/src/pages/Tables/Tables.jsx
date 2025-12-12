import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    Chip,
    Skeleton,
    Alert,
    useMediaQuery,
    useTheme,
    Button,
    IconButton
} from '@mui/material';
import {
    People as PeopleIcon,
    Restaurant as RestaurantIcon,
} from '@mui/icons-material';
import { tablesApi } from '../../services/api';

const statusColors = {
    Free: { bg: '#059669', label: 'Libre' },
    Occupied: { bg: '#dc2626', label: 'Ocupada' },
    Reserved: { bg: '#d97706', label: 'Reservada' },
    Waiting: { bg: '#7c3aed', label: 'Esperando' },
};

const Tables = () => {
    const [tables, setTables] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    useEffect(() => {
        loadTables();
        const interval = setInterval(loadTables, 10000); // Refresh every 10 seconds
        return () => clearInterval(interval);
    }, []);

    const loadTables = async () => {
        try {
            const response = await tablesApi.getAll();
            setTables(response.data);
            setError('');
        } catch (err) {
            setError('Error al cargar las mesas');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleTableClick = (table) => {
        if (table.status === 'Free') {
            navigate(`/orders/new/${table.id}`);
        } else {
            navigate(`/orders?table=${table.id}`);
        }
    };

    if (loading) {
        return (
            <Grid container spacing={2}>
                {[...Array(8)].map((_, i) => (
                    <Grid size={{ xs: 6, sm: 4, md: 3 }} key={i}>
                        <Skeleton variant="rounded" height={160} sx={{ borderRadius: 3 }} />
                    </Grid>
                ))}
            </Grid>
        );
    }

    return (
        <Box>
            <Typography variant={isMobile ? "h5" : "h4"} fontWeight="700" sx={{ mb: 3 }} align="center">
                Mesas del Restaurante
            </Typography>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            <Box sx={{ maxWidth: 1200, mx: 'auto', px: { xs: 2, sm: 3 } }}>
                <Grid container spacing={{ xs: 2, sm: 3, md: 4, lg: 6 }} justifyContent="flex-start" alignItems="stretch">
                    {tables.map((table) => {
                        const status = statusColors[table.status] || statusColors.Free;
                        return (
                            <Grid item xs={6} sm={4} md={3} lg={2} key={table.id}>
                                <Box sx={{ height: '100%' }}>
                                    <Card
                                        onClick={() => handleTableClick(table)}
                                        sx={{
                                            cursor: 'pointer',
                                            height: '100%',
                                            position: 'relative',
                                            overflow: 'hidden',
                                            transition: 'all 0.3s ease',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            minHeight: { xs: 160, sm: 200, md: 220 },
                                            '@media (hover: hover)': {
                                                '&:hover': {
                                                    transform: 'translateY(-2px)',
                                                    boxShadow: `0 8px 25px -5px ${status.bg}40`,
                                                },
                                            },
                                            '@media (hover: none)': {
                                                '&:hover': {
                                                    transform: 'none',
                                                },
                                            },
                                            '&::before': {
                                                content: '""',
                                                position: 'absolute',
                                                top: 0,
                                                left: 0,
                                                right: 0,
                                                height: 4,
                                                backgroundColor: status.bg,
                                                borderRadius: '12px 12px 0 0',
                                            },
                                        }}
                                    >
                                        <CardContent sx={{
                                            p: { xs: 1.5, sm: 2.5 },
                                            pt: { xs: 2.5, sm: 3 },
                                            '&:last-child': { pb: { xs: 1.5, sm: 2.5 } },
                                            display: 'flex',
                                            flexDirection: 'column',
                                            height: '100%'
                                        }}>
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    mb: 1.5,
                                                }}
                                            >
                                                <Typography variant="h6" fontWeight="600" sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                                                    {table.name}
                                                </Typography>
                                                <RestaurantIcon sx={{ color: 'text.secondary', fontSize: { xs: 20, sm: 24 } }} />
                                            </Box>

                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 0.5,
                                                    mb: 1.5,
                                                    color: 'text.secondary',
                                                }}
                                            >
                                                <PeopleIcon sx={{ fontSize: { xs: 18, sm: 20 } }} />
                                                <Typography variant="body2" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                                                    {table.capacity} p.
                                                </Typography>
                                            </Box>

                                            <Chip
                                                size="small"
                                                label={status.label}
                                                sx={{
                                                    backgroundColor: `${status.bg}20`,
                                                    color: status.bg,
                                                    fontWeight: 600,
                                                    border: `1px solid ${status.bg}40`,
                                                    height: { xs: 20, sm: 24 },
                                                    fontSize: { xs: '0.7rem', sm: '0.8125rem' },
                                                    '& .MuiChip-label': { px: 1 }
                                                }}
                                            />

                                            <Typography
                                                className="h-5"
                                                variant="caption"
                                                sx={{
                                                    display: 'block',
                                                    mt: 1,
                                                    color: 'primary.main',
                                                    minHeight: { xs: 16, sm: 18 },
                                                    fontSize: { xs: '0.7rem', sm: '0.75rem' }
                                                }}
                                            >
                                                {table.activeOrdersCount > 0 ? `${table.activeOrdersCount} comanda(s)` : ''}
                                            </Typography>

                                            <Box sx={{ mt: 'auto', display: 'flex', flexDirection: 'column', gap: 1 }} onClick={(e) => e.stopPropagation()}>
                                                {table.status === 'Free' ? (
                                                    <Button
                                                        variant="contained"
                                                        color="primary"
                                                        size="small"
                                                        fullWidth
                                                        onClick={() => navigate(`/orders/new/${table.id}`)}
                                                        sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                                                    >
                                                        Nueva
                                                    </Button>
                                                ) : (
                                                    <>
                                                        <Button
                                                            variant="outlined"
                                                            color="primary"
                                                            size="small"
                                                            fullWidth
                                                            onClick={() => navigate(`/orders?table=${table.id}`)}
                                                            sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                                                        >
                                                            Ver
                                                        </Button>
                                                        <Button
                                                            variant="contained"
                                                            color="success"
                                                            size="small"
                                                            fullWidth
                                                            onClick={() => navigate(`/orders?table=${table.id}`)}
                                                            sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                                                        >
                                                            Cobrar
                                                        </Button>
                                                    </>
                                                )}
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Box>
                            </Grid>
                        );
                    })}
                </Grid>
            </Box>
        </Box>
    );
};

export default Tables;
