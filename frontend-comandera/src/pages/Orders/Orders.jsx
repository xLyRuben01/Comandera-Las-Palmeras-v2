import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, useParams } from 'react-router-dom';
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    Chip,
    IconButton,
    Button,
    Skeleton,
    Alert,
    List,
    ListItem,
    ListItemText,
    Divider,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField as MuiTextField,
    ToggleButton,
    ToggleButtonGroup,
    InputAdornment,
    useMediaQuery,
    useTheme
} from '@mui/material';
import {
    Add as AddIcon,
    Visibility as ViewIcon,
    Print as PrintIcon,
    CheckCircle as CheckIcon,
    Edit as EditIcon,
    ArrowBack as BackIcon,
    Delete as DeleteIcon,
    AttachMoney as PayIcon,
    Euro as CashIcon,
    CreditCard as CardIcon
} from '@mui/icons-material';
import { ordersApi, ticketsApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const statusColors = {
    Pending: { bg: '#f59e0b', label: 'Pendiente' },
    InProgress: { bg: '#3b82f6', label: 'En Preparación' },
    Ready: { bg: '#8b5cf6', label: 'Lista' },
    Served: { bg: '#10b981', label: 'Servida' },
    Paid: { bg: '#6b7280', label: 'Pagada' },
    Cancelled: { bg: '#ef4444', label: 'Cancelada' },
};

const OrderDetail = ({ orderId, onBack }) => {
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [ticketPrinted, setTicketPrinted] = useState(false);
    const navigate = useNavigate();
    const { user } = useAuth();
    const isAdmin = user?.role === 'Admin';

    // Payment Dialog State
    const [paymentOpen, setPaymentOpen] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('Cash');
    const [cashReceived, setCashReceived] = useState('');
    const [processingPayment, setProcessingPayment] = useState(false);

    // Price editing state (Admin only)
    const [editingItemId, setEditingItemId] = useState(null);
    const [editedPrice, setEditedPrice] = useState('');

    useEffect(() => {
        loadOrder();
    }, [orderId]);

    const loadOrder = async () => {
        try {
            const response = await ordersApi.getById(orderId);
            setOrder(response.data);

            // Check if ticket already exists to restore state
            try {
                await ticketsApi.getByOrderId(orderId);
                setTicketPrinted(true);
            } catch (e) {
                // No ticket found, ignore
            }

            if (response.data.status === 'Paid') {
                setTicketPrinted(true);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateTicket = async () => {
        try {
            // Use order's payment method if available, otherwise default to 'Efectivo'
            const method = order.status === 'Paid' ? order.paymentMethod : 'Efectivo';
            const response = await ticketsApi.create({ orderId, paymentMethod: method });
            printTicket(response.data);
            setTicketPrinted(true);
        } catch (err) {
            // If conflict (ticket already exists), just fetch it and print
            console.error(err);
            try {
                const res = await ticketsApi.getByOrderId(orderId);
                printTicket(res.data);
                setTicketPrinted(true);
            } catch (e) {
                alert('Error al generar el ticket');
            }
        }
    };

    const printTicket = (ticket) => {
        const printWindow = window.open('', '_blank', 'width=400,height=600');
        printWindow.document.write(`
      <html>
        <head>
          <title>Ticket #${ticket.ticketNumber}</title>
          <style>
            body { font-family: 'Courier New', monospace; padding: 20px; max-width: 300px; margin: 0 auto; background: white; color: black; }
            .header { text-align: center; margin-bottom: 20px; border-bottom: 1px dashed black; padding-bottom: 10px; }
            .item-row { margin-bottom: 8px; }
            .item-name { font-weight: bold; display: block; }
            .item-details { display: flex; justify-content: space-between; font-size: 0.9em; padding-left: 10px; }
            .total-section { border-top: 1px dashed black; margin-top: 10px; padding-top: 10px; }
            .total-row { display: flex; justify-content: space-between; font-weight: bold; font-size: 1.2em; margin-top: 5px; }
            .footer { text-align: center; margin-top: 20px; font-size: 12px; border-top: 1px dashed black; padding-top: 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h3>LAS PALMERAS</h3>
            <p>Ticket: #${ticket.ticketNumber}</p>
            <p>${new Date(ticket.generatedAt).toLocaleString('es-ES')}</p>
            <p>Mesa: ${ticket.order.tableName}</p>
          </div>
          <div class="items">
            ${ticket.order.items.map(item => `
              <div class="item-row">
                <span class="item-name">${item.productName}</span>
                <div class="item-details">
                  <span>${item.quantity} x ${item.unitPrice.toFixed(2)}€</span>
                  <span>${item.subtotal.toFixed(2)}€</span>
                </div>
              </div>
            `).join('')}
          </div>
          <div class="total-section">
            <div style="display:flex; justify-content:space-between; font-size:0.9em;">
                <span>Subtotal:</span><span>${ticket.order.subtotal.toFixed(2)}€</span>
            </div>
            <div style="display:flex; justify-content:space-between; font-size:0.9em;">
                <span>IVA (${ticket.order.taxRate}%):</span><span>${ticket.order.taxAmount.toFixed(2)}€</span>
            </div>
            <div class="total-row">
                <span>TOTAL:</span><span>${ticket.order.total.toFixed(2)}€</span>
            </div>
          </div>
          <div class="footer">
            <p>¡Gracias por su visita!</p>
            <p>IVA incluido</p>
          </div>
          <script>window.print(); window.close();</script>
        </body>
      </html>
    `);
    };

    const handlePaymentClick = () => {
        setPaymentMethod('Cash');
        setCashReceived('');
        setPaymentOpen(true);
    };

    const handlePaymentSubmit = async () => {
        setProcessingPayment(true);
        try {
            const method = paymentMethod === 'Card' ? 'Tarjeta' : 'Efectivo';

            // Ensure ticket exists with correct payment method before marking as paid
            // This guarantees the payment method is recorded even if the ticket wasn't printed before
            await ticketsApi.create({ orderId, paymentMethod: method });

            await ordersApi.update(orderId, { status: 'Paid', paymentMethod: method });
            setPaymentOpen(false);
            onBack();
        } catch (error) {
            console.error(error);
            alert('Error al procesar el pago');
        } finally {
            setProcessingPayment(false);
        }
    };

    const handleRemoveItem = async (itemId) => {
        if (!window.confirm('¿Eliminar este producto de la comanda?')) return;
        try {
            await ordersApi.removeItem(orderId, itemId);
            loadOrder();
        } catch (error) {
            console.error(error);
            alert('Error al eliminar producto');
        }
    };

    const calculateChange = () => {
        if (!order || !cashReceived) return 0;
        const received = parseFloat(cashReceived);
        if (isNaN(received)) return 0;
        return received - order.total;
    };

    // Admin price editing
    const handleEditPrice = (item) => {
        setEditingItemId(item.id);
        setEditedPrice(item.unitPrice.toString());
    };

    const handleSavePrice = async (itemId) => {
        const newPrice = parseFloat(editedPrice);
        if (isNaN(newPrice) || newPrice < 0) {
            alert('Precio no válido');
            return;
        }
        try {
            await ordersApi.updateItem(orderId, itemId, { unitPrice: newPrice });
            setEditingItemId(null);
            setEditedPrice('');
            loadOrder();
        } catch (error) {
            console.error(error);
            alert('Error al actualizar precio');
        }
    };

    const handleCancelEdit = () => {
        setEditingItemId(null);
        setEditedPrice('');
    };

    if (loading) return <Skeleton variant="rectangular" height={400} />;
    if (!order) return <Alert severity="error">Comanda no encontrada</Alert>;

    const status = statusColors[order.status] || statusColors.Pending;
    const change = calculateChange();

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <IconButton onClick={onBack} sx={{ mr: 1 }}>
                    <BackIcon />
                </IconButton>
                <Typography variant="h4" fontWeight="700" sx={{ fontSize: { xs: '1.5rem', md: '2.125rem' } }}>
                    Mesa {order.tableName}
                </Typography>
                <Chip
                    label={status.label}
                    size="small"
                    sx={{
                        ml: 2,
                        backgroundColor: status.bg,
                        color: '#fff',
                        fontWeight: 600,
                    }}
                />
            </Box>

            <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                    <Card sx={{ border: 'none', boxShadow: 'none', bgcolor: 'transparent' }}>
                        {/* Responsive Listing in "Ticket Style" */}
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                            {order.items.map((item) => (
                                <Card key={item.id} sx={{
                                    borderRadius: 0, // Squared corners for ticket look
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    position: 'relative',
                                    overflow: 'visible',
                                    boxShadow: 'none',
                                    borderLeft: '4px solid',
                                    borderLeftColor: 'primary.main',
                                    bgcolor: 'background.paper'
                                }}>
                                    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <Box sx={{ flexGrow: 1 }}>
                                                <Typography fontWeight="700" variant="body1">
                                                    {item.productName}
                                                </Typography>
                                                {item.notes && (
                                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5, fontStyle: 'italic' }}>
                                                        Nota: {item.notes}
                                                    </Typography>
                                                )}

                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                                                    {/* Quantity and Unit Price */}
                                                    {editingItemId === item.id ? (
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            <Typography variant="body2" color="text.secondary">
                                                                {item.quantity} x
                                                            </Typography>
                                                            <MuiTextField
                                                                size="small"
                                                                type="number"
                                                                value={editedPrice}
                                                                onChange={(e) => setEditedPrice(e.target.value)}
                                                                sx={{ width: 80 }}
                                                                InputProps={{
                                                                    endAdornment: <InputAdornment position="end">€</InputAdornment>,
                                                                }}
                                                                autoFocus
                                                            />
                                                            <Button size="small" variant="contained" onClick={() => handleSavePrice(item.id)}>OK</Button>
                                                            <Button size="small" onClick={handleCancelEdit}>X</Button>
                                                        </Box>
                                                    ) : (
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            <Typography variant="body2" color="text.secondary">
                                                                {item.quantity} x {item.unitPrice.toFixed(2)}€
                                                            </Typography>
                                                            {isAdmin && !ticketPrinted && order.status !== 'Paid' && (
                                                                <IconButton size="small" onClick={() => handleEditPrice(item)} sx={{ opacity: 0.6, '&:hover': { opacity: 1 } }}>
                                                                    <EditIcon fontSize="small" />
                                                                </IconButton>
                                                            )}
                                                        </Box>
                                                    )}

                                                    {/* Show Total if Qty > 1 */}
                                                    {item.quantity > 1 && editingItemId !== item.id && (
                                                        <Typography variant="body2" fontWeight="700" color="primary">
                                                            = {item.subtotal.toFixed(2)}€
                                                        </Typography>
                                                    )}
                                                </Box>
                                            </Box>

                                            <Box sx={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                                <Typography fontWeight="700" variant="h6">
                                                    {item.subtotal.toFixed(2)}€
                                                </Typography>
                                                {!ticketPrinted && order.status !== 'Paid' && (
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => handleRemoveItem(item.id)}
                                                        sx={{ mt: 0.5, opacity: 0.7, '&:hover': { opacity: 1 } }}
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                )}
                                            </Box>
                                        </Box>
                                    </CardContent>
                                </Card>
                            ))}
                        </Box>
                    </Card>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Card sx={{ position: 'sticky', top: 80, borderRadius: 3 }}>
                        <CardContent sx={{ p: 3 }}>
                            <Typography variant="h6" fontWeight="700" gutterBottom>Resumen</Typography>
                            <Box sx={{ my: 3 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                    <Typography color="text.secondary">Subtotal</Typography>
                                    <Typography fontWeight="500">{order.subtotal.toFixed(2)}€</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                    <Typography color="text.secondary">IVA ({order.taxRate}%)</Typography>
                                    <Typography fontWeight="500">{order.taxAmount.toFixed(2)}€</Typography>
                                </Box>
                                <Divider sx={{ my: 2 }} />
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="h5" fontWeight="800" color="primary">Total</Typography>
                                    <Typography variant="h5" fontWeight="800" color="primary">{order.total.toFixed(2)}€</Typography>
                                </Box>
                            </Box>

                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                {order.status !== 'Paid' && (
                                    <>
                                        {!ticketPrinted ? (
                                            <>
                                                <Button
                                                    variant="contained"
                                                    fullWidth
                                                    size="large"
                                                    startIcon={<PrintIcon />}
                                                    onClick={handleGenerateTicket}
                                                    sx={{ py: 1.5 }}
                                                >
                                                    Imprimir Ticket
                                                </Button>
                                                <Button
                                                    variant="outlined"
                                                    fullWidth
                                                    startIcon={<AddIcon />}
                                                    onClick={() => navigate(`/orders/edit/${order.id}`)}
                                                >
                                                    Añadir Productos
                                                </Button>
                                            </>
                                        ) : (
                                            <>
                                                <Button
                                                    variant="contained"
                                                    fullWidth
                                                    size="large"
                                                    color="success"
                                                    startIcon={<PayIcon />}
                                                    onClick={handlePaymentClick}
                                                    sx={{
                                                        py: 1.5,
                                                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                                        boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                                                    }}
                                                >
                                                    Cobrar y Finalizar
                                                </Button>
                                                <Button
                                                    variant="outlined"
                                                    fullWidth
                                                    startIcon={<PrintIcon />}
                                                    onClick={handleGenerateTicket}
                                                    color="primary"
                                                    sx={{ borderWidth: 2, '&:hover': { borderWidth: 2 } }}
                                                >
                                                    Reimprimir Ticket
                                                </Button>
                                                <Button
                                                    variant="text"
                                                    color="warning"
                                                    fullWidth
                                                    onClick={() => setTicketPrinted(false)}
                                                >
                                                    Volver a Editar
                                                </Button>
                                            </>
                                        )}
                                    </>
                                )}
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid >

            {/* Payment Dialog */}
            < Dialog open={paymentOpen} onClose={() => setPaymentOpen(false)} maxWidth="xs" fullWidth >
                <DialogTitle sx={{ textAlign: 'center', fontWeight: 'bold' }}>Cobrar Comanda</DialogTitle>
                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
                        <Typography variant="h3" align="center" color="primary" fontWeight="800">
                            {order.total.toFixed(2)}€
                        </Typography>

                        <ToggleButtonGroup
                            value={paymentMethod}
                            exclusive
                            onChange={(_, newMethod) => newMethod && setPaymentMethod(newMethod)}
                            fullWidth
                            color="primary"
                            sx={{ mb: 2 }}
                        >
                            <ToggleButton value="Cash" sx={{ py: 1.5 }}>
                                <CashIcon sx={{ mr: 1 }} /> Efectivo
                            </ToggleButton>
                            <ToggleButton value="Card" sx={{ py: 1.5 }}>
                                <CardIcon sx={{ mr: 1 }} /> Tarjeta
                            </ToggleButton>
                        </ToggleButtonGroup>

                        {paymentMethod === 'Cash' && (
                            <>
                                <MuiTextField
                                    label="Importe Recibido"
                                    type="number"
                                    fullWidth
                                    value={cashReceived}
                                    onChange={(e) => setCashReceived(e.target.value)}
                                    InputProps={{
                                        startAdornment: <InputAdornment position="start">€</InputAdornment>,
                                    }}
                                    autoFocus
                                />
                                {change < 0 ? (
                                    <Alert severity="warning">Faltan {Math.abs(change).toFixed(2)}€</Alert>
                                ) : (
                                    <Box sx={{ bgcolor: 'action.hover', p: 3, borderRadius: 3, textAlign: 'center', border: '1px dashed', borderColor: 'divider' }}>
                                        <Typography variant="body2" color="text.secondary" gutterBottom>CAMBIO A DEVOLVER</Typography>
                                        <Typography variant="h4" color="success.main" fontWeight="800">
                                            {change.toFixed(2)}€
                                        </Typography>
                                    </Box>
                                )}
                            </>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3, pt: 0 }}>
                    <Button onClick={() => setPaymentOpen(false)} color="inherit" size="large">Cancelar</Button>
                    <Button
                        variant="contained"
                        onClick={handlePaymentSubmit}
                        disabled={processingPayment || (paymentMethod === 'Cash' && change < 0)}
                        fullWidth
                        size="large"
                        color={paymentMethod === 'Card' ? 'primary' : 'success'}
                    >
                        {processingPayment ? 'Procesando...' : (paymentMethod === 'Card' ? 'Cobrar Tarjeta' : 'Cobrar Efectivo')}
                    </Button>
                </DialogActions>
            </Dialog >
        </Box >
    );
};

const Orders = () => {
    const { orderId } = useParams();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const tableId = searchParams.get('table');
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    useEffect(() => {
        if (!orderId) {
            loadOrders();
            const interval = setInterval(loadOrders, 5000);
            return () => clearInterval(interval);
        }
    }, [tableId, orderId]);

    const loadOrders = async () => {
        try {
            const response = tableId
                ? await ordersApi.getByTable(tableId)
                : await ordersApi.getActive();
            setOrders(response.data);
            setError('');
        } catch (err) {
            setError('Error al cargar las comandas');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            await ordersApi.update(orderId, { status: newStatus });
            loadOrders();
        } catch (err) {
            console.error(err);
        }
    };

    const handleGenerateTicket = async (orderId) => {
        try {
            const response = await ticketsApi.create({ orderId, paymentMethod: 'Efectivo' });
            printTicket(response.data);
            loadOrders();
        } catch (err) {
            console.error(err);
        }
    };

    const printTicket = (ticket) => {
        const printWindow = window.open('', '_blank', 'width=400,height=600');
        printWindow.document.write(`
      <html>
        <head>
          <title>Ticket #${ticket.ticketNumber}</title>
          <style>
            body { font-family: monospace; padding: 20px; max-width: 300px; margin: 0 auto; }
            .header { text-align: center; margin-bottom: 20px; }
            .item { display: flex; justify-content: space-between; margin: 5px 0; }
            .total { border-top: 2px solid #000; padding-top: 10px; margin-top: 10px; font-weight: bold; }
            .footer { text-align: center; margin-top: 20px; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>Las Palmeras</h2>
            <p>Ticket: ${ticket.ticketNumber}</p>
            <p>${new Date(ticket.generatedAt).toLocaleString('es-ES')}</p>
            <p>Mesa: ${ticket.order.tableName}</p>
          </div>
          <div class="items">
            ${ticket.order.items.map(item => `
              <div class="item">
                <span>${item.quantity}x ${item.productName}</span>
                <span>${item.subtotal.toFixed(2)}€</span>
              </div>
            `).join('')}
          </div>
          <div class="total">
            <div class="item"><span>Subtotal:</span><span>${ticket.order.subtotal.toFixed(2)}€</span></div>
            ${ticket.order.discountAmount > 0 ? `<div class="item"><span>Descuento:</span><span>-${ticket.order.discountAmount.toFixed(2)}€</span></div>` : ''}
            <div class="item"><span>IVA (${ticket.order.taxRate}%):</span><span>${ticket.order.taxAmount.toFixed(2)}€</span></div>
            <div class="item" style="font-size: 1.2em;"><span>TOTAL:</span><span>${ticket.order.total.toFixed(2)}€</span></div>
          </div>
          <div class="footer">
            <p>Gracias por su visita</p>
            <p>IVA incluido</p>
          </div>
          <script>window.print(); window.close();</script>
        </body>
      </html>
    `);
    };

    if (orderId) {
        return <OrderDetail orderId={orderId} onBack={() => navigate('/orders')} />;
    }

    if (loading) {
        return (
            <Grid container spacing={2}>
                {[...Array(4)].map((_, i) => (
                    <Grid size={{ xs: 12, md: 6 }} key={i}>
                        <Skeleton variant="rounded" height={200} sx={{ borderRadius: 3 }} />
                    </Grid>
                ))}
            </Grid>
        );
    }

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" fontWeight="700">
                    {tableId ? `Comandas de Mesa ${tableId}` : 'Comandas Activas'}
                </Typography>
                {tableId && (
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => navigate(`/orders/new/${tableId}`)}
                    >
                        Nueva Comanda
                    </Button>
                )}
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {orders.length === 0 ? (
                <Card sx={{ textAlign: 'center', py: 6 }}>
                    <Typography color="text.secondary">No hay comandas activas</Typography>
                    <Button
                        variant="contained"
                        sx={{ mt: 2 }}
                        onClick={() => navigate('/tables')}
                    >
                        Ir a Mesas
                    </Button>
                </Card>
            ) : (
                isMobile ? (
                    <Box>
                        {orders.map((order) => {
                            const status = statusColors[order.status] || statusColors.Pending;
                            return (
                                <Card key={order.id} sx={{ mb: 3, position: 'relative', '&::before': { content: '""', position: 'absolute', top: 0, left: 0, right: 0, height: 4, backgroundColor: status.bg, borderRadius: '12px 12px 0 0' } }}>
                                    <CardContent sx={{ pt: 3 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                            <Typography fontWeight="700">Mesa {order.tableName}</Typography>
                                            <Chip label={status.label} size="small" sx={{ backgroundColor: `${status.bg}20`, color: status.bg }} />
                                        </Box>
                                        <Typography variant="body2" color="text.secondary">
                                            {new Date(order.createdAt).toLocaleString('es-ES')} - {order.userName}
                                        </Typography>
                                        <List dense sx={{ my: 1 }}>
                                            {order.items.slice(0, 2).map((item) => (
                                                <ListItem key={item.id} disablePadding>
                                                    <ListItemText primary={`${item.quantity}x ${item.productName}`} secondary={item.notes || null} primaryTypographyProps={{ variant: 'body2' }} />
                                                    <Typography variant="body2">{item.subtotal.toFixed(2)}€</Typography>
                                                </ListItem>
                                            ))}
                                            {order.items.length > 2 && (
                                                <ListItem disablePadding>
                                                    <ListItemText primary={`+${order.items.length - 2} más...`} primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }} />
                                                </ListItem>
                                            )}
                                        </List>
                                        <Divider sx={{ my: 1 }} />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography fontWeight="700" color="primary">{order.total.toFixed(2)}€</Typography>
                                            <Box>
                                                <IconButton color="primary" onClick={() => navigate(`/orders/${order.id}`)}>
                                                    <ViewIcon />
                                                </IconButton>
                                                {order.status === 'Served' && (
                                                    <IconButton color="success" onClick={() => handleGenerateTicket(order.id)}>
                                                        <PrintIcon />
                                                    </IconButton>
                                                )}
                                                {order.status === 'Ready' && (
                                                    <IconButton color="primary" onClick={() => handleStatusChange(order.id, 'Served')}>
                                                        <CheckIcon />
                                                    </IconButton>
                                                )}
                                            </Box>
                                        </Box>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </Box>
                ) : (
                    <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
                        <Card>
                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Mesa</TableCell>
                                            <TableCell>Creada</TableCell>
                                            <TableCell>Usuario</TableCell>
                                            <TableCell>Total</TableCell>
                                            <TableCell>Estado</TableCell>
                                            <TableCell align="right">Acciones</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {orders.map((order) => {
                                            const status = statusColors[order.status] || statusColors.Pending;
                                            return (
                                                <TableRow key={order.id} hover>
                                                    <TableCell>{order.tableName}</TableCell>
                                                    <TableCell>{new Date(order.createdAt).toLocaleString('es-ES')}</TableCell>
                                                    <TableCell>{order.userName}</TableCell>
                                                    <TableCell>
                                                        <Typography fontWeight="600" color="primary">{order.total.toFixed(2)}€</Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Chip label={status.label} size="small" sx={{ backgroundColor: `${status.bg}20`, color: status.bg }} />
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <IconButton size="small" onClick={() => navigate(`/orders/${order.id}`)} title="Ver detalles">
                                                            <ViewIcon fontSize="small" />
                                                        </IconButton>
                                                        {order.status === 'Served' && (
                                                            <IconButton size="small" color="success" onClick={() => handleGenerateTicket(order.id)} title="Generar ticket">
                                                                <PrintIcon fontSize="small" />
                                                            </IconButton>
                                                        )}
                                                        {order.status === 'Ready' && (
                                                            <IconButton size="small" color="primary" onClick={() => handleStatusChange(order.id, 'Served')} title="Marcar como servida">
                                                                <CheckIcon fontSize="small" />
                                                            </IconButton>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Card>
                    </Box>
                )
            )}
        </Box>
    );
};
export default Orders;
