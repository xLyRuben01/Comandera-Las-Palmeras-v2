import { useState, useEffect } from 'react';
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    Button,
    IconButton,
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Alert,
    Chip,
    Skeleton,
    useMediaQuery,
    useTheme
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
} from '@mui/icons-material';
import { productsApi } from '../../services/api';

const Products = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        categoryId: '',
    });

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [productsRes, categoriesRes] = await Promise.all([
                productsApi.getAll(),
                productsApi.getCategories(),
            ]);
            setProducts(productsRes.data);
            setCategories(categoriesRes.data);
        } catch (err) {
            setError('Error al cargar los productos');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDialog = (product = null) => {
        if (product) {
            setEditingProduct(product);
            setFormData({
                name: product.name,
                description: product.description,
                price: product.price.toString(),
                categoryId: product.categoryId.toString(),
            });
        } else {
            setEditingProduct(null);
            setFormData({ name: '', description: '', price: '', categoryId: categories[0]?.id?.toString() || '' });
        }
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setEditingProduct(null);
        setFormData({ name: '', description: '', price: '', categoryId: '' });
    };

    const handleSubmit = async () => {
        try {
            const data = {
                name: formData.name,
                description: formData.description,
                price: parseFloat(formData.price),
                categoryId: parseInt(formData.categoryId),
            };

            if (editingProduct) {
                await productsApi.update(editingProduct.id, data);
            } else {
                await productsApi.create(data);
            }

            handleCloseDialog();
            loadData();
        } catch (err) {
            setError('Error al guardar el producto');
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('¿Estás seguro de eliminar este producto?')) {
            try {
                await productsApi.delete(id);
                loadData();
            } catch (err) {
                setError('Error al eliminar el producto');
                console.error(err);
            }
        }
    };

    if (loading) {
        return (
            <Grid container spacing={2}>
                {[...Array(8)].map((_, i) => (
                    <Grid item xs={12} sm={6} md={3} key={i}>
                        <Skeleton variant="rounded" height={140} sx={{ borderRadius: 3 }} />
                    </Grid>
                ))}
            </Grid>
        );
    }

    // Group products by category
    const productsByCategory = categories.map((cat) => ({
        ...cat,
        products: products.filter((p) => p.categoryId === cat.id),
    }));

    return (
        <Box>
            <Box sx={{
                display: 'flex',
                flexDirection: isMobile ? 'column' : 'row',
                justifyContent: 'space-between',
                alignItems: isMobile ? 'stretch' : 'center',
                mb: 3,
                gap: 2
            }}>
                <Typography variant="h4" fontWeight="700">
                    Gestión de Productos
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                    fullWidth={isMobile}
                >
                    Nuevo Producto
                </Button>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
                    {error}
                </Alert>
            )}

            {productsByCategory.map((category) => (
                <Box key={category.id} sx={{ mb: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 2, mb: 2 }}>
                        <Typography variant="h6" fontWeight="700">
                            {category.name}
                        </Typography>
                        <Box sx={{ flexGrow: 1, height: '1px', bgcolor: 'divider', opacity: 0.6 }} />
                    </Box>
                    <Grid container spacing={{ xs: 2, sm: 2, md: 3 }} justifyContent="flex-start" alignItems="stretch">
                        {category.products.map((product) => {
                            const statusColor = product.isAvailable ? '#059669' : '#dc2626';
                            return (
                                <Grid item xs={6} sm={4} md={3} lg={2.4} key={product.id}>
                                    <Box sx={{ height: '100%' }}>
                                        <Card
                                            sx={{
                                                cursor: 'pointer',
                                                height: '100%',
                                                position: 'relative',
                                                overflow: 'hidden',
                                                transition: 'all 0.3s ease',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                minHeight: { xs: 180, sm: 200 },
                                                '@media (hover: hover)': {
                                                    '&:hover': {
                                                        transform: 'translateY(-2px)',
                                                        boxShadow: `0 8px 25px -5px ${statusColor}40`,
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
                                                    backgroundColor: statusColor,
                                                    borderRadius: '12px 12px 0 0',
                                                },
                                            }}
                                            onClick={() => handleOpenDialog(product)}
                                        >
                                            <CardContent sx={{
                                                p: { xs: 1.5, sm: 2.5 },
                                                pt: { xs: 2.5, sm: 3 },
                                                '&:last-child': { pb: { xs: 1.5, sm: 2.5 } },
                                                display: 'flex',
                                                flexDirection: 'column',
                                                height: '100%'
                                            }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                                                    <Typography variant="h6" fontWeight="600" sx={{ fontSize: { xs: '1rem', sm: '1.25rem' }, lineHeight: 1.2 }}>
                                                        {product.name}
                                                    </Typography>
                                                    <Box sx={{ color: statusColor, opacity: 0.8 }}>
                                                        {product.isAvailable ? <AddIcon /> : <DeleteIcon />}
                                                    </Box>
                                                </Box>

                                                {product.description && (
                                                    <Typography
                                                        variant="body2"
                                                        color="text.secondary"
                                                        sx={{
                                                            fontSize: { xs: '0.75rem', sm: '0.8rem' },
                                                            mb: 1.5,
                                                            display: '-webkit-box',
                                                            WebkitLineClamp: 2,
                                                            WebkitBoxOrient: 'vertical',
                                                            overflow: 'hidden',
                                                            minHeight: '2.4em'
                                                        }}
                                                    >
                                                        {product.description}
                                                    </Typography>
                                                )}

                                                <Chip
                                                    label={product.isAvailable ? 'Disponible' : 'Agotado'}
                                                    size="small"
                                                    sx={{
                                                        backgroundColor: `${statusColor}20`,
                                                        color: statusColor,
                                                        fontWeight: 600,
                                                        border: `1px solid ${statusColor}40`,
                                                        height: 24,
                                                        fontSize: '0.75rem',
                                                        alignSelf: 'flex-start',
                                                        mb: 'auto'
                                                    }}
                                                />

                                                <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                    <Typography variant="h6" fontWeight="800" color="primary">
                                                        {product.price.toFixed(2)}€
                                                    </Typography>

                                                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                                                        <IconButton
                                                            size="small"
                                                            onClick={(e) => { e.stopPropagation(); handleOpenDialog(product); }}
                                                            sx={{ color: 'primary.main', bgcolor: 'primary.50' }}
                                                        >
                                                            <EditIcon fontSize="small" />
                                                        </IconButton>
                                                        <IconButton
                                                            size="small"
                                                            onClick={(e) => { e.stopPropagation(); handleDelete(product.id); }}
                                                            sx={{ color: 'error.main', bgcolor: 'error.50' }}
                                                        >
                                                            <DeleteIcon fontSize="small" />
                                                        </IconButton>
                                                    </Box>
                                                </Box>
                                            </CardContent>
                                        </Card>
                                    </Box>
                                </Grid>
                            );
                        })}
                    </Grid>
                </Box>
            ))}

            <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>{editingProduct ? 'Editar Producto' : 'Nuevo Producto'}</DialogTitle>
                <DialogContent>
                    <TextField
                        fullWidth
                        label="Nombre"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        margin="normal"
                        required
                    />
                    <TextField
                        fullWidth
                        label="Descripción"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        margin="normal"
                        multiline
                        rows={2}
                    />
                    <TextField
                        fullWidth
                        label="Precio (€)"
                        type="number"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        margin="normal"
                        required
                        inputProps={{ step: '0.01', min: '0' }}
                    />
                    <TextField
                        fullWidth
                        select
                        label="Categoría"
                        value={formData.categoryId}
                        onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                        margin="normal"
                        required
                        SelectProps={{ native: true }}
                    >
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </TextField>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancelar</Button>
                    <Button variant="contained" onClick={handleSubmit}>
                        {editingProduct ? 'Guardar' : 'Crear'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Products;
