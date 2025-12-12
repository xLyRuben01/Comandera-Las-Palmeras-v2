import { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Alert,
    Chip,
    MenuItem,
    Skeleton,
    useMediaQuery,
    useTheme,
    Grid,
    Divider
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
} from '@mui/icons-material';
import { usersApi } from '../../services/api';

const roles = ['Admin', 'Camarero', 'Chef', 'Cajero'];

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        fullName: '',
        role: 'Camarero',
    });

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            const response = await usersApi.getAll();
            setUsers(response.data);
        } catch (err) {
            setError('Error al cargar los usuarios');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDialog = (user = null) => {
        if (user) {
            setEditingUser(user);
            setFormData({
                username: user.username,
                password: '',
                fullName: user.fullName,
                role: user.role,
            });
        } else {
            setEditingUser(null);
            setFormData({ username: '', password: '', fullName: '', role: 'Camarero' });
        }
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setEditingUser(null);
        setFormData({ username: '', password: '', fullName: '', role: 'Camarero' });
    };

    const handleSubmit = async () => {
        try {
            if (editingUser) {
                const updateData = {
                    fullName: formData.fullName,
                    role: formData.role,
                };
                if (formData.password) {
                    updateData.password = formData.password;
                }
                await usersApi.update(editingUser.id, updateData);
            } else {
                await usersApi.create(formData);
            }

            handleCloseDialog();
            loadUsers();
        } catch (err) {
            setError('Error al guardar el usuario');
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('¿Estás seguro de desactivar este usuario?')) {
            try {
                await usersApi.delete(id);
                loadUsers();
            } catch (err) {
                setError('Error al eliminar el usuario');
                console.error(err);
            }
        }
    };

    const getRoleColor = (role) => {
        const colors = {
            Admin: 'error',
            Camarero: 'primary',
            Chef: 'warning',
            Cajero: 'success',
        };
        return colors[role] || 'default';
    };

    if (loading) {
        return (
            <Card>
                <CardContent>
                    <Skeleton height={400} />
                </CardContent>
            </Card>
        );
    }

    const MobileUserCard = ({ user }) => (
        <Card sx={{ mb: 2 }}>
            <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography fontWeight="700">{user.username}</Typography>
                    <Chip label={user.role} size="small" color={getRoleColor(user.role)} />
                </Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                    {user.fullName}
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                    <Chip
                        label={user.isActive ? 'Activo' : 'Inactivo'}
                        size="small"
                        color={user.isActive ? 'success' : 'default'}
                        variant="outlined"
                    />
                    <Box>
                        <IconButton size="small" onClick={() => handleOpenDialog(user)}>
                            <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDelete(user.id)}>
                            <DeleteIcon fontSize="small" />
                        </IconButton>
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );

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
                    Gestión de Usuarios
                </Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                    fullWidth={isMobile}
                >
                    Nuevo Usuario
                </Button>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
                    {error}
                </Alert>
            )}

            {isMobile ? (
                <Box>
                    {users.map((user) => (
                        <MobileUserCard key={user.id} user={user} />
                    ))}
                </Box>
            ) : (
                <Card>
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Usuario</TableCell>
                                    <TableCell>Nombre Completo</TableCell>
                                    <TableCell>Rol</TableCell>
                                    <TableCell>Estado</TableCell>
                                    <TableCell align="right">Acciones</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {users.map((user) => (
                                    <TableRow key={user.id} hover>
                                        <TableCell>
                                            <Typography fontWeight="600">{user.username}</Typography>
                                        </TableCell>
                                        <TableCell>{user.fullName}</TableCell>
                                        <TableCell>
                                            <Chip label={user.role} size="small" color={getRoleColor(user.role)} />
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={user.isActive ? 'Activo' : 'Inactivo'}
                                                size="small"
                                                color={user.isActive ? 'success' : 'default'}
                                            />
                                        </TableCell>
                                        <TableCell align="right">
                                            <IconButton size="small" onClick={() => handleOpenDialog(user)}>
                                                <EditIcon fontSize="small" />
                                            </IconButton>
                                            <IconButton size="small" color="error" onClick={() => handleDelete(user.id)}>
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Card>
            )}

            <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>{editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}</DialogTitle>
                <DialogContent>
                    <TextField
                        fullWidth
                        label="Usuario"
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        margin="normal"
                        required
                        disabled={!!editingUser}
                    />
                    <TextField
                        fullWidth
                        label={editingUser ? 'Nueva Contraseña (dejar vacío para no cambiar)' : 'Contraseña'}
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        margin="normal"
                        required={!editingUser}
                    />
                    <TextField
                        fullWidth
                        label="Nombre Completo"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        margin="normal"
                        required
                    />
                    <TextField
                        fullWidth
                        select
                        label="Rol"
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        margin="normal"
                        required
                    >
                        {roles.map((role) => (
                            <MenuItem key={role} value={role}>
                                {role}
                            </MenuItem>
                        ))}
                    </TextField>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancelar</Button>
                    <Button variant="contained" onClick={handleSubmit}>
                        {editingUser ? 'Guardar' : 'Crear'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Users;
