import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    Button,
    IconButton,
    TextField,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    Divider,
    Chip,
    Tabs,
    Tab,
    Badge,
    Alert,
    CircularProgress,
} from '@mui/material';
import {
    Add as AddIcon,
    Remove as RemoveIcon,
    Delete as DeleteIcon,
    ArrowBack as BackIcon,
    Send as SendIcon,
} from '@mui/icons-material';
import { productsApi, ordersApi, tablesApi } from '../../services/api';

const NewOrder = () => {
    const { tableId, orderId } = useParams();
    const navigate = useNavigate();
    const [table, setTable] = useState(null);
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(0);
    const [orderItems, setOrderItems] = useState([]);
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [existingOrder, setExistingOrder] = useState(null);

    useEffect(() => {
        loadData();
    }, [tableId, orderId]);

    const loadData = async () => {
        try {
            const promises = [
                productsApi.getCategories(),
                productsApi.getAll(),
            ];

            if (tableId) {
                promises.push(tablesApi.getById(tableId));
            } else if (orderId) {
                promises.push(ordersApi.getById(orderId));
            }

            const results = await Promise.all(promises);
            const categoriesRes = results[0];
            const productsRes = results[1];
            const entityRes = results[2];

            setCategories(categoriesRes.data);
            setProducts(productsRes.data);

            if (categoriesRes.data.length > 0) {
                setSelectedCategory(categoriesRes.data[0].id);
            }

            if (orderId) {
                // Modo Edición: Cargar datos de la comanda existente
                const order = entityRes.data;
                setExistingOrder(order);
                setTable({ id: order.tableId, name: order.tableName }); // Simular objeto tabla
                setNotes(order.notes);
                // No cargamos los items existentes al "carrito" editable, ya que solo queremos añadir NUEVOS items
                // Opcional: Podríamos mostrar los items ya existentes en una lista separada 'Solo Lectura'
            } else {
                // Modo Creación: Cargar datos de la mesa
                setTable(entityRes.data);
            }

        } catch (err) {
            setError('Error al cargar los datos');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const addItem = (product) => {
        setOrderItems((prev) => {
            const existing = prev.find((item) => item.productId === product.id);
            if (existing) {
                // Si el producto ya existe, lo movemos al principio y aumentamos cantidad
                const withoutExisting = prev.filter((item) => item.productId !== product.id);
                return [
                    { ...existing, quantity: existing.quantity + 1 },
                    ...withoutExisting
                ];
            }
            // Nuevo producto: añadir al principio de la lista
            return [
                {
                    productId: product.id,
                    productName: product.name,
                    unitPrice: product.price,
                    quantity: 1,
                    notes: '',
                },
                ...prev,
            ];
        });
    };

    const updateQuantity = (productId, delta) => {
        setOrderItems((prev) =>
            prev
                .map((item) =>
                    item.productId === productId
                        ? { ...item, quantity: Math.max(0, item.quantity + delta) }
                        : item
                )
                .filter((item) => item.quantity > 0)
        );
    };

    const removeItem = (productId) => {
        setOrderItems((prev) => prev.filter((item) => item.productId !== productId));
    };

    const getTotal = () =>
        orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

    const getSubtotal = () => getTotal() / 1.10;

    const getTax = () => getTotal() - getSubtotal();

    const handleSubmit = async () => {
        if (orderItems.length === 0) {
            setError('Añade al menos un producto a la comanda');
            return;
        }

        setSubmitting(true);
        setError('');

        try {
            if (orderId) {
                // Actualizar comanda existente: Añadir items uno por uno (o en bloque si tuviéramos endpoint masivo)
                // Como el backend tiene AddItem (uno por uno), lo haremos en bucle o mejor cambiamos el backend.
                // REVISIÓN: El backend tiene AddItemAsync pero para UN item.
                // Sería mejor actualzar el backend para añadir múltiples items, pero por ahora haremos un bucle en frontend.

                await Promise.all(orderItems.map(item =>
                    ordersApi.addItem(parseInt(orderId), {
                        productId: item.productId,
                        quantity: item.quantity,
                        notes: item.notes || ''
                    })
                ));

                // También actualizamos las notas globales si han cambiado
                if (notes !== existingOrder.notes) {
                    await ordersApi.update(parseInt(orderId), { notes });
                }

                navigate(`/orders/${orderId}`); // Volver a la vista de detalles de esa comanda
            } else {
                // Crear nueva comanda
                const orderData = {
                    tableId: parseInt(tableId),
                    notes,
                    items: orderItems.map((item) => ({
                        productId: item.productId,
                        quantity: item.quantity,
                        notes: item.notes,
                    })),
                };

                await ordersApi.create(orderData);
                navigate(`/orders?table=${tableId}`);
            }
        } catch (err) {
            setError('Error al guardar la comanda');
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    const filteredProducts = products.filter(
        (p) => p.categoryId === selectedCategory && p.isAvailable
    );

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <IconButton onClick={() => navigate(-1)} sx={{ mr: 1 }}>
                    <BackIcon />
                </IconButton>
                <Typography variant="h4" fontWeight="700" sx={{ fontSize: { xs: '1.5rem', md: '2.125rem' } }}>
                    {orderId ? `Editar #${orderId}` : `Nueva - ${table?.name}`}
                </Typography>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
                    {error}
                </Alert>
            )}

            <Grid container spacing={{ xs: 1, sm: 2, md: 3 }}>
                {/* Products */}
                <Grid item xs={12} md={7}>
                    <Card>
                        <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                            <Tabs
                                value={selectedCategory}
                                onChange={(_, v) => setSelectedCategory(v)}
                                variant="scrollable"
                                scrollButtons="auto"
                                allowScrollButtonsMobile
                                sx={{ mb: 2 }}
                            >
                                {categories.map((cat) => (
                                    <Tab
                                        key={cat.id}
                                        value={cat.id}
                                        label={cat.name}
                                        sx={{ textTransform: 'none' }}
                                    />
                                ))}
                            </Tabs>

                            <Grid container spacing={1}>
                                {filteredProducts.map((product) => {
                                    const itemInCart = orderItems.find(
                                        (item) => item.productId === product.id
                                    );
                                    return (
                                        <Grid item xs={6} sm={4} md={3} key={product.id}>
                                            <Card
                                                onClick={() => addItem(product)}
                                                sx={{
                                                    cursor: 'pointer',
                                                    height: '100%',
                                                    position: 'relative',
                                                    transition: 'all 0.2s ease',
                                                    border: itemInCart ? '2px solid' : '1px solid',
                                                    borderColor: itemInCart
                                                        ? 'primary.main'
                                                        : 'rgba(148, 163, 184, 0.1)',
                                                    '&:hover': {
                                                        transform: 'scale(1.02)',
                                                        borderColor: 'primary.main',
                                                    },
                                                }}
                                            >
                                                {itemInCart && (
                                                    <Badge
                                                        badgeContent={itemInCart.quantity}
                                                        color="primary"
                                                        sx={{
                                                            position: 'absolute',
                                                            top: 8,
                                                            right: 8,
                                                        }}
                                                    />
                                                )}
                                                <CardContent sx={{ p: 1.5 }}>
                                                    <Typography
                                                        variant="body2"
                                                        fontWeight="600"
                                                        noWrap
                                                        sx={{ mb: 0.5 }}
                                                    >
                                                        {product.name}
                                                    </Typography>
                                                    <Typography
                                                        variant="body2"
                                                        color="primary"
                                                        fontWeight="700"
                                                    >
                                                        {product.price.toFixed(2)}€
                                                    </Typography>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    );
                                })}
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Order Summary */}
                <Grid item xs={12} md={5}>
                    <Card sx={{ position: 'sticky', top: 80 }}>
                        <CardContent>
                            <Typography variant="h6" fontWeight="600" sx={{ mb: 2 }}>
                                {orderId ? 'Nuevos Productos' : 'Resumen de la Comanda'}
                            </Typography>

                            {orderItems.length === 0 ? (
                                <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
                                    Añade productos a la comanda
                                </Typography>
                            ) : (
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 3 }}>
                                    {orderItems.map((item) => (
                                        <Box key={item.productId} sx={{
                                            p: 1.5,
                                            borderRadius: 0,
                                            border: '1px solid',
                                            borderColor: 'divider',
                                            borderLeft: '4px solid',
                                            borderLeftColor: 'primary.main',
                                            bgcolor: 'background.paper',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'flex-start'
                                        }}>
                                            <Box sx={{ flexGrow: 1 }}>
                                                <Typography variant="body1" fontWeight="700">
                                                    {item.productName}
                                                </Typography>

                                                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 2, mt: 0.5 }}>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {item.quantity} x {item.unitPrice.toFixed(2)}€
                                                    </Typography>
                                                    {item.quantity > 1 && (
                                                        <Typography variant="body2" fontWeight="700" color="primary">
                                                            = {(item.unitPrice * item.quantity).toFixed(2)}€
                                                        </Typography>
                                                    )}
                                                </Box>

                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1.5 }}>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => updateQuantity(item.productId, -1)}
                                                        sx={{ bgcolor: 'action.hover' }}
                                                    >
                                                        <RemoveIcon fontSize="small" />
                                                    </IconButton>
                                                    <Typography fontWeight="600" sx={{ minWidth: 24, textAlign: 'center' }}>{item.quantity}</Typography>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => updateQuantity(item.productId, 1)}
                                                        sx={{ bgcolor: 'action.hover' }}
                                                    >
                                                        <AddIcon fontSize="small" />
                                                    </IconButton>
                                                </Box>
                                            </Box>

                                            <IconButton
                                                size="small"
                                                color="error"
                                                onClick={() => removeItem(item.productId)}
                                                sx={{ mt: 0.5 }}
                                            >
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </Box>
                                    ))}
                                </Box>
                            )}

                            {/* Mostrar resumen de lo que ya existe si es edición */}
                            {existingOrder && (
                                <Box sx={{ mb: 2, p: 2, border: '1px dashed', borderColor: 'divider', borderRadius: 2 }}>
                                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                        ITEMS PREVIOS EN COMANDA
                                    </Typography>
                                    <Typography variant="h6">
                                        Total Actual: {existingOrder.total.toFixed(2)}€
                                    </Typography>
                                </Box>
                            )}

                            <Divider sx={{ my: 2 }} />

                            <TextField
                                fullWidth
                                label="Notas de la comanda"
                                multiline
                                rows={2}
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                sx={{ mb: 2 }}
                            />

                            <Box sx={{ mb: 2 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                    <Typography color="text.secondary">Subtotal (Nuevos):</Typography>
                                    <Typography>{getSubtotal().toFixed(2)}€</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                    <Typography color="text.secondary">IVA (10%):</Typography>
                                    <Typography>{getTax().toFixed(2)}€</Typography>
                                </Box>
                                <Divider sx={{ my: 1 }} />
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="h6" fontWeight="700">
                                        Total a Añadir:
                                    </Typography>
                                    <Typography variant="h6" fontWeight="700" color="primary">
                                        {getTotal().toFixed(2)}€
                                    </Typography>
                                </Box>
                            </Box>

                            <Button
                                fullWidth
                                variant="contained"
                                size="large"
                                startIcon={submitting ? <CircularProgress size={20} /> : <SendIcon />}
                                onClick={handleSubmit}
                                disabled={submitting || orderItems.length === 0}
                            >
                                {submitting ? 'Guardando...' : (orderId ? 'Añadir a Comanda' : 'Crear Comanda')}
                            </Button>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default NewOrder;
