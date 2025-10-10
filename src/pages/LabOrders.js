import React, { useState, useEffect } from 'react';
import {
  Container, Paper, Typography, Box, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow,
  Chip, IconButton, TextField, InputAdornment,
  FormControl, InputLabel, Select, MenuItem,
  Pagination, Button, Avatar, Tooltip
} from '@mui/material';
import { styled } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import PrintIcon from '@mui/icons-material/Print';
import AddIcon from '@mui/icons-material/Add';
import { subscribeToLabOrders } from '../services/database';
import { auth } from '../services/firebase';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  '&:hover': {
    backgroundColor: theme.palette.action.hover,
    cursor: 'pointer',
  },
}));

function LabOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const rowsPerPage = 10;

  useEffect(() => {
    const unsubscribe = subscribeToLabOrders((ordersData) => {
      setOrders(ordersData);
      setFilteredOrders(ordersData);
    }, auth.currentUser?.uid);

    return () => unsubscribe && unsubscribe();
  }, []);

  useEffect(() => {
    let filtered = [...orders];
    
    // 검색 필터
    if (searchTerm) {
      filtered = filtered.filter(order =>
        order.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.labName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.chartNumber?.includes(searchTerm)
      );
    }
    
    // 상태 필터
    if (statusFilter !== 'all') {
      filtered = filtered.filter(order => order.status === statusFilter);
    }
    
    setFilteredOrders(filtered);
    setPage(1);
  }, [searchTerm, statusFilter, orders]);

  const getStatusChip = (status) => {
    const statusConfig = {
      pending: { label: 'Pending', color: 'warning' },
      accepted: { label: 'Accepted', color: 'info' },
      inProgress: { label: 'In Progress', color: 'primary' },
      completed: { label: 'Completed', color: 'success' },
      cancelled: { label: 'Cancelled', color: 'error' }
    };
    
    const config = statusConfig[status] || { label: status, color: 'default' };
    return <Chip label={config.label} color={config.color} size="small" />;
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const paginatedOrders = filteredOrders.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  return (
    <Container maxWidth="xl" sx={{ mt: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
        <Typography 
          variant="h4" 
          sx={{ 
            fontWeight: 700,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Lab Orders
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/lab-order')}
          sx={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: 3,
          }}
        >
          New Order
        </Button>
      </Box>

      <Paper sx={{ p: 3, borderRadius: 3 }}>
        {/* 필터 섹션 */}
        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <TextField
            placeholder="Search by patient name, lab, or chart number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{ flexGrow: 1 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              label="Status"
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="accepted">Accepted</MenuItem>
              <MenuItem value="inProgress">In Progress</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
              <MenuItem value="cancelled">Cancelled</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {/* 테이블 */}
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Order ID</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Patient</TableCell>
                <TableCell>Lab</TableCell>
                <TableCell>Prosthesis</TableCell>
                <TableCell>Delivery</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedOrders.map((order) => (
                <StyledTableRow key={order.id}>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      #{order.id?.slice(-6).toUpperCase()}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {order.createdAt && dayjs(order.createdAt.toDate()).format('MM/DD/YY')}
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar sx={{ width: 32, height: 32, fontSize: '0.875rem' }}>
                        {order.patientName?.[0]}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={500}>
                          {order.patientName}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          #{order.chartNumber}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>{order.labName}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {order.toothSelections?.slice(0, 2).map((sel, idx) => (
                        <Chip
                          key={idx}
                          label={`${sel.prosthesisType}`}
                          size="small"
                          variant="outlined"
                        />
                      ))}
                      {order.toothSelections?.length > 2 && (
                        <Chip
                          label={`+${order.toothSelections.length - 2}`}
                          size="small"
                          variant="outlined"
                        />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="body2">
                        {order.deliveryDate && dayjs(order.deliveryDate).format('MM/DD')}
                      </Typography>
                      {order.urgentOrder && (
                        <Chip label="URGENT" size="small" color="error" sx={{ mt: 0.5 }} />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>{getStatusChip(order.status)}</TableCell>
                  <TableCell align="center">
                    <Tooltip title="View">
                      <IconButton 
                        size="small"
                        onClick={() => navigate(`/lab-order/${order.id}`)}
                      >
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                      <IconButton 
                        size="small"
                        onClick={() => navigate(`/lab-order/${order.id}/edit`)}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Print">
                      <IconButton size="small">
                        <PrintIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </StyledTableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* 페이지네이션 */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination
            count={Math.ceil(filteredOrders.length / rowsPerPage)}
            page={page}
            onChange={handleChangePage}
            color="primary"
          />
        </Box>
      </Paper>
    </Container>
  );
}

export default LabOrders;
