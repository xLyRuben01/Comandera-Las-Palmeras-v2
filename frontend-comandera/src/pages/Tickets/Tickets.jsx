import { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Chip,
    Alert,
    Skeleton,
    useMediaQuery,
    useTheme,
    Grid,
    Divider
} from '@mui/material';
import {
    Print as PrintIcon,
    Visibility as ViewIcon,
} from '@mui/icons-material';
import { ticketsApi } from '../../services/api';

const Tickets = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    useEffect(() => {
        loadTickets();
    }, []);

    const loadTickets = async () => {
        try {
            const response = await ticketsApi.getAll();
            setTickets(response.data);
        } catch (err) {
            setError('Error al cargar los tickets');
            console.error(err);
        } finally {
            setLoading(false);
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

    if (loading) {
        return (
            <Card>
                <CardContent>
                    <Skeleton height={400} />
                </CardContent>
            </Card>
        );
    }

    const MobileTicketCard = ({ ticket }) => (
        <Card sx={{ mb: 2 }}>
            <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography fontWeight="700">#{ticket.ticketNumber}</Typography>
                    <Chip
                        label={ticket.isPrinted ? 'Impreso' : 'Pendiente'}
                        size="small"
                        color={ticket.isPrinted ? 'success' : 'warning'}
                    />
                </Box>
                <Typography variant="body2" color="text.secondary">
                    Mesa: {ticket.order.tableName}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {new Date(ticket.generatedAt).toLocaleString('es-ES')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Pago: {ticket.paymentMethod}
                </Typography>

                <Divider sx={{ my: 1 }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography fontWeight="700" color="primary">
                        {ticket.order.total.toFixed(2)}€
                    </Typography>
                    <IconButton
                        color="primary"
                        onClick={() => printTicket(ticket)}
                    >
                        <PrintIcon />
                    </IconButton>
                </Box>
            </CardContent>
        </Card>
    );

    return (
        <Box>
            <Typography variant="h4" fontWeight="700" sx={{ mb: 3 }}>
                Historial de Tickets
            </Typography>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {isMobile ? (
                <Box>
                    {tickets.length === 0 ? (
                        <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
                            No hay tickets registrados
                        </Typography>
                    ) : (
                        tickets.map((ticket) => (
                            <MobileTicketCard key={ticket.id} ticket={ticket} />
                        ))
                    )}
                </Box>
            ) : (
                <Card>
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Ticket</TableCell>
                                    <TableCell>Mesa</TableCell>
                                    <TableCell>Fecha</TableCell>
                                    <TableCell>Total</TableCell>
                                    <TableCell>Método Pago</TableCell>
                                    <TableCell>Estado</TableCell>
                                    <TableCell align="right">Acciones</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {tickets.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center">
                                            <Typography color="text.secondary" sx={{ py: 4 }}>
                                                No hay tickets registrados
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    tickets.map((ticket) => (
                                        <TableRow key={ticket.id} hover>
                                            <TableCell>
                                                <Typography fontWeight="600">{ticket.ticketNumber}</Typography>
                                            </TableCell>
                                            <TableCell>{ticket.order.tableName}</TableCell>
                                            <TableCell>
                                                {new Date(ticket.generatedAt).toLocaleString('es-ES')}
                                            </TableCell>
                                            <TableCell>
                                                <Typography fontWeight="600" color="primary">
                                                    {ticket.order.total.toFixed(2)}€
                                                </Typography>
                                            </TableCell>
                                            <TableCell>{ticket.paymentMethod}</TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={ticket.isPrinted ? 'Impreso' : 'Pendiente'}
                                                    size="small"
                                                    color={ticket.isPrinted ? 'success' : 'warning'}
                                                />
                                            </TableCell>
                                            <TableCell align="right">
                                                <IconButton
                                                    size="small"
                                                    onClick={() => printTicket(ticket)}
                                                    title="Imprimir"
                                                >
                                                    <PrintIcon fontSize="small" />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Card>
            )}
        </Box>
    );
};

export default Tickets;
