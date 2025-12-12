import { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Grid,
    TextField,
    Button,
    ToggleButton,
    ToggleButtonGroup,
    Stack
} from '@mui/material';
import {
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';
import { statsApi } from '../../services/api';
import DailySales from '../Dashboard/DailySales';

const Analytics = () => {
    const [viewMode, setViewMode] = useState('month'); // day, month, year, range, all
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
    const [rangeStart, setRangeStart] = useState('');
    const [rangeEnd, setRangeEnd] = useState('');

    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadData();
    }, [viewMode, selectedDate, selectedMonth, selectedYear, rangeStart, rangeEnd]);

    const loadData = async () => {
        setLoading(true);
        try {
            let params = { period: 'day' };
            let start = null;
            let end = null;

            switch (viewMode) {
                case 'day':
                    params.period = 'day'; // Hourly if backend supported it, but daily is fine
                    start = selectedDate;
                    end = selectedDate;
                    break;
                case 'month':
                    params.period = 'day'; // Show days in the month
                    if (selectedMonth) {
                        const [year, month] = selectedMonth.split('-');
                        start = `${year}-${month}-01`;
                        // Get last day of month
                        const lastDay = new Date(year, month, 0).getDate();
                        end = `${year}-${month}-${lastDay}`;
                    }
                    break;
                case 'year':
                    params.period = 'month'; // Show months in the year
                    if (selectedYear) {
                        start = `${selectedYear}-01-01`;
                        end = `${selectedYear}-12-31`;
                    }
                    break;
                case 'range':
                    params.period = 'day';
                    start = rangeStart;
                    end = rangeEnd;
                    break;
                case 'all':
                    params.period = 'month'; // Show overall trend by months
                    start = null;
                    end = null;
                    break;
                default:
                    break;
            }

            // Only fetch if required params are present
            if (viewMode === 'range' && (!start || !end)) {
                return;
            }

            if (start) params.startDate = start;
            if (end) params.endDate = end;

            const response = await statsApi.getHistory(params);
            setData(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleViewModeChange = (event, newMode) => {
        if (newMode) setViewMode(newMode);
    };

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" fontWeight="700" gutterBottom>
                Panel de Administración
            </Typography>

            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={4}>
                    <DailySales />
                </Grid>
            </Grid>

            <Card
                sx={{
                    position: 'relative',
                    overflow: 'hidden',
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        width: '300px',
                        height: '300px',
                        background: `linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(37, 99, 235, 0.4) 100%)`, // Blue theme
                        borderRadius: '50%',
                        filter: 'blur(60px)',
                        opacity: 0.5,
                        transform: 'translate(30%, -30%)'
                    }
                }}
            >
                <CardContent sx={{ p: 3, position: 'relative', zIndex: 1 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mb: 3 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                            <Typography variant="h6" fontWeight="bold">Histórico de Ventas</Typography>

                            <ToggleButtonGroup
                                value={viewMode}
                                exclusive
                                onChange={handleViewModeChange}
                                size="small"
                                color="primary"
                                aria-label="view mode"
                            >
                                <ToggleButton value="day">Día</ToggleButton>
                                <ToggleButton value="month">Mes</ToggleButton>
                                <ToggleButton value="year">Año</ToggleButton>
                                <ToggleButton value="range">Rango</ToggleButton>
                                <ToggleButton value="all">Siempre</ToggleButton>
                            </ToggleButtonGroup>
                        </Box>

                        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                            {viewMode === 'day' && (
                                <TextField
                                    type="date"
                                    size="small"
                                    label="Seleccionar Día"
                                    InputLabelProps={{ shrink: true }}
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    sx={{ bgcolor: 'background.paper', borderRadius: 1 }}
                                />
                            )}

                            {viewMode === 'month' && (
                                <TextField
                                    type="month"
                                    size="small"
                                    label="Seleccionar Mes"
                                    InputLabelProps={{ shrink: true }}
                                    value={selectedMonth}
                                    onChange={(e) => setSelectedMonth(e.target.value)}
                                    sx={{ bgcolor: 'background.paper', borderRadius: 1 }}
                                />
                            )}

                            {viewMode === 'year' && (
                                <TextField
                                    type="number"
                                    size="small"
                                    label="Año"
                                    InputLabelProps={{ shrink: true }}
                                    value={selectedYear}
                                    onChange={(e) => setSelectedYear(e.target.value)}
                                    sx={{ bgcolor: 'background.paper', borderRadius: 1, width: 100 }}
                                />
                            )}

                            {viewMode === 'range' && (
                                <>
                                    <TextField
                                        type="date"
                                        size="small"
                                        label="Desde"
                                        InputLabelProps={{ shrink: true }}
                                        value={rangeStart}
                                        onChange={(e) => setRangeStart(e.target.value)}
                                        sx={{ bgcolor: 'background.paper', borderRadius: 1 }}
                                    />
                                    <TextField
                                        type="date"
                                        size="small"
                                        label="Hasta"
                                        InputLabelProps={{ shrink: true }}
                                        value={rangeEnd}
                                        onChange={(e) => setRangeEnd(e.target.value)}
                                        sx={{ bgcolor: 'background.paper', borderRadius: 1 }}
                                    />
                                </>
                            )}
                        </Stack>
                    </Box>

                    <Box sx={{ height: 400, width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorCard" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorCash" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="Label" />
                                <YAxis />
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <Tooltip
                                    formatter={(value, name) => [
                                        `€${value.toFixed(2)}`,
                                        name === 'CardSales' ? 'Tarjeta' :
                                            name === 'CashSales' ? 'Efectivo' : name
                                    ]}
                                    labelStyle={{ color: 'black' }}
                                />
                                <Legend payload={[
                                    { value: 'Efectivo', type: 'square', id: 'ID01', color: '#10b981' },
                                    { value: 'Tarjeta', type: 'square', id: 'ID02', color: '#8b5cf6' }
                                ]} />
                                <Area
                                    type="monotone"
                                    dataKey="CashSales"
                                    stackId="1"
                                    stroke="#10b981"
                                    fillOpacity={1}
                                    fill="url(#colorCash)"
                                    name="CashSales" // Used for keys, legend overridden above
                                />
                                <Area
                                    type="monotone"
                                    dataKey="CardSales"
                                    stackId="1"
                                    stroke="#8b5cf6"
                                    fillOpacity={1}
                                    fill="url(#colorCard)"
                                    name="CardSales"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
};

export default Analytics;
