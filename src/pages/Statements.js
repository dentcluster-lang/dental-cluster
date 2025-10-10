import React, { useState, useEffect } from 'react';
import {
  Container, Paper, Typography, Box, Button, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Select,
  MenuItem, FormControl, InputLabel, Grid, Card, CardContent,
  Chip  // 이 부분 추가
} from '@mui/material';
import { generateMonthlyStatement } from '../services/database';
import DownloadIcon from '@mui/icons-material/Download';
import PrintIcon from '@mui/icons-material/Print';
import dayjs from 'dayjs';

function Statements() {
  const [selectedYear, setSelectedYear] = useState(dayjs().year());
  const [selectedMonth, setSelectedMonth] = useState(dayjs().month() + 1);
  const [statement, setStatement] = useState(null);
  const [summary, setSummary] = useState({
    totalOrders: 0,
    totalAmount: 0,
    paidAmount: 0,
    unpaidAmount: 0
  });

  const generateStatement = async () => {
    const result = await generateMonthlyStatement(
      'clinic123', 
      'lab456', 
      selectedYear, 
      selectedMonth
    );
    
    if (result.success) {
      setStatement(result.statement);
      setSummary({
        totalOrders: result.statement.orders.length,
        totalAmount: result.statement.totalAmount,
        paidAmount: result.statement.totalAmount * 0.7,
        unpaidAmount: result.statement.totalAmount * 0.3
      });
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 2 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a237e', mb: 2 }}>
          거래명세서
        </Typography>
      </Box>

      <Paper elevation={0} sx={{ p: 3, mb: 3, border: '1px solid #e0e0e0' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>년도</InputLabel>
              <Select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                label="년도"
              >
                {[2024, 2025].map(year => (
                  <MenuItem key={year} value={year}>{year}년</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>월</InputLabel>
              <Select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                label="월"
              >
                {[...Array(12)].map((_, i) => (
                  <MenuItem key={i + 1} value={i + 1}>{i + 1}월</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <Button 
              fullWidth 
              variant="contained" 
              onClick={generateStatement}
              sx={{ bgcolor: '#1a237e', height: 56 }}
            >
              명세서 생성
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card elevation={0} sx={{ border: '1px solid #e0e0e0' }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                총 주문 건수
              </Typography>
              <Typography variant="h4">
                {summary.totalOrders}건
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card elevation={0} sx={{ border: '1px solid #e0e0e0' }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                총 금액
              </Typography>
              <Typography variant="h4">
                ₩{summary.totalAmount.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card elevation={0} sx={{ border: '1px solid #e0e0e0' }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                수납 금액
              </Typography>
              <Typography variant="h4" color="success.main">
                ₩{summary.paidAmount.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card elevation={0} sx={{ border: '1px solid #e0e0e0' }}>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                미수금
              </Typography>
              <Typography variant="h4" color="error.main">
                ₩{summary.unpaidAmount.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper elevation={0} sx={{ border: '1px solid #e0e0e0' }}>
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e0e0e0' }}>
          <Typography variant="h6">
            {selectedYear}년 {selectedMonth}월 거래 내역
          </Typography>
          <Box>
            <Button startIcon={<PrintIcon />} sx={{ mr: 1 }}>
              인쇄
            </Button>
            <Button startIcon={<DownloadIcon />} variant="contained" sx={{ bgcolor: '#1a237e' }}>
              PDF 다운로드
            </Button>
          </Box>
        </Box>
        
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>의뢰일</TableCell>
                <TableCell>환자명</TableCell>
                <TableCell>보철물</TableCell>
                <TableCell>수량</TableCell>
                <TableCell align="right">단가</TableCell>
                <TableCell align="right">금액</TableCell>
                <TableCell>상태</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {statement?.orders?.map((order, idx) => (
                <TableRow key={idx}>
                  <TableCell>{dayjs(order.createdAt).format('MM/DD')}</TableCell>
                  <TableCell>{order.patientName}</TableCell>
                  <TableCell>{order.prosthesisType}</TableCell>
                  <TableCell>{order.quantity || 1}</TableCell>
                  <TableCell align="right">₩{(order.amount || 0).toLocaleString()}</TableCell>
                  <TableCell align="right">₩{(order.amount || 0).toLocaleString()}</TableCell>
                  <TableCell>
                    <Chip 
                      label={order.status === 'completed' ? '완료' : '진행중'} 
                      size="small"
                      color={order.status === 'completed' ? 'success' : 'warning'}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Container>
  );
}

export default Statements;
