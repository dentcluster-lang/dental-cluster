import React, { useState, useRef } from 'react';
import {
  Container, Paper, Grid, TextField, Typography, Button, Box,
  FormControl, InputLabel, Select, MenuItem, Divider, Alert
} from '@mui/material';
import { LocalizationProvider, DateTimePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import 'dayjs/locale/ko';
import PrintIcon from '@mui/icons-material/Print';
import SaveIcon from '@mui/icons-material/Save';
import SendIcon from '@mui/icons-material/Send';
import { useReactToPrint } from 'react-to-print';
import ToothChart from './ToothChart';
import { createLabOrder } from '../../services/database';
import { auth } from '../../services/firebase';
import { useNavigate } from 'react-router-dom';

function LabOrderForm() {
  const printRef = useRef();
  const navigate = useNavigate();
  const [toothSelections, setToothSelections] = useState([]);
  const [saveStatus, setSaveStatus] = useState({ show: false, type: '', message: '' });
  const [formData, setFormData] = useState({
    clinicName: '',
    clinicPhone: '',
    doctorName: '',
    labName: '',
    patientName: '',
    patientBirth: '',
    patientGender: 'male',
    chartNumber: '',
    material: '',
    shade: '',
    implantType: '',
    implantBrand: '',
    deliveryDate: dayjs().add(7, 'day'),
    urgentOrder: false,
    specialNotes: ''
  });

  const handleInputChange = (field) => (event) => {
    setFormData({
      ...formData,
      [field]: event.target.value
    });
  };

  const handleToothSelect = (teeth, prosthesisType) => {
    const newSelection = {
      id: Date.now(),
      type: 'single',
      prosthesisType: prosthesisType,
      teeth: teeth
    };
    setToothSelections([...toothSelections, newSelection]);
  };

  const handleBridgeSelect = (teeth) => {
    const newSelection = {
      id: Date.now(),
      type: 'bridge',
      prosthesisType: 'bridge',
      teeth: teeth
    };
    setToothSelections([...toothSelections, newSelection]);
  };

  const handleDeleteSelection = (id) => {
    setToothSelections(toothSelections.filter(s => s.id !== id));
  };

  const handleSave = async () => {
    try {
      const orderData = {
        ...formData,
        toothSelections,
        clinicId: auth.currentUser?.uid,
        deliveryDate: formData.deliveryDate.toISOString(),
        status: 'pending'
      };

      const result = await createLabOrder(orderData);
      
      if (result.success) {
        setSaveStatus({ 
          show: true, 
          type: 'success', 
          message: '의뢰서가 저장되었습니다!' 
        });
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      } else {
        setSaveStatus({ 
          show: true, 
          type: 'error', 
          message: '저장 실패: ' + result.error 
        });
      }
    } catch (error) {
      setSaveStatus({ 
        show: true, 
        type: 'error', 
        message: '저장 중 오류가 발생했습니다.' 
      });
    }
  };

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    documentTitle: `기공의뢰서_${formData.patientName}_${dayjs().format('YYYYMMDD')}`
  });

  const materials = [
    '지르코니아', 'PFM', 'Gold', 'E-max', 
    'Composite', 'Temp', 'Metal', 'Hybrid'
  ];

  const shades = [
    'A1', 'A2', 'A3', 'A3.5', 'A4',
    'B1', 'B2', 'B3', 'B4',
    'C1', 'C2', 'C3', 'C4',
    'D2', 'D3', 'D4'
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom align="center" color="primary">
          기공 의뢰서 작성
        </Typography>
        
        {saveStatus.show && (
          <Alert severity={saveStatus.type} sx={{ mb: 2 }}>
            {saveStatus.message}
          </Alert>
        )}
        
        <Divider sx={{ my: 3 }} />

        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom color="primary">
            치과 및 기공소 정보
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="치과명"
                value={formData.clinicName}
                onChange={handleInputChange('clinicName')}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="치과 연락처"
                value={formData.clinicPhone}
                onChange={handleInputChange('clinicPhone')}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="담당 의사"
                value={formData.doctorName}
                onChange={handleInputChange('doctorName')}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>기공소</InputLabel>
                <Select
                  value={formData.labName}
                  onChange={handleInputChange('labName')}
                  label="기공소"
                >
                  <MenuItem value="아이반 기공소">아이반 기공소</MenuItem>
                  <MenuItem value="덴탈프로 기공소">덴탈프로 기공소</MenuItem>
                  <MenuItem value="마스터덴탈">마스터덴탈</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>

        <Divider sx={{ my: 3 }} />

        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom color="primary">
            환자 정보
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="환자명"
                value={formData.patientName}
                onChange={handleInputChange('patientName')}
                required
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="생년월일"
                type="date"
                value={formData.patientBirth}
                onChange={handleInputChange('patientBirth')}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>성별</InputLabel>
                <Select
                  value={formData.patientGender}
                  onChange={handleInputChange('patientGender')}
                  label="성별"
                >
                  <MenuItem value="male">남성</MenuItem>
                  <MenuItem value="female">여성</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="차트 번호"
                value={formData.chartNumber}
                onChange={handleInputChange('chartNumber')}
              />
            </Grid>
          </Grid>
        </Box>

        <Divider sx={{ my: 3 }} />

        <ToothChart 
          toothSelections={toothSelections}
          onToothSelect={handleToothSelect}
          onBridgeSelect={handleBridgeSelect}
          onDeleteSelection={handleDeleteSelection}
        />

        <Divider sx={{ my: 3 }} />

        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom color="primary">
            보철물 상세 정보
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth required>
                <InputLabel>재료</InputLabel>
                <Select
                  value={formData.material}
                  onChange={handleInputChange('material')}
                  label="재료"
                >
                  {materials.map(material => (
                    <MenuItem key={material} value={material}>{material}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth required>
                <InputLabel>Shade</InputLabel>
                <Select
                  value={formData.shade}
                  onChange={handleInputChange('shade')}
                  label="Shade"
                >
                  {shades.map(shade => (
                    <MenuItem key={shade} value={shade}>{shade}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="ko">
                <DateTimePicker
                  label="납품 요청일"
                  value={formData.deliveryDate}
                  onChange={(newValue) => setFormData({...formData, deliveryDate: newValue})}
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </LocalizationProvider>
            </Grid>
          </Grid>
        </Box>

        <Divider sx={{ my: 3 }} />

        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom color="primary">
            특이사항
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={4}
            placeholder="제작 시 참고사항을 입력해주세요..."
            value={formData.specialNotes}
            onChange={handleInputChange('specialNotes')}
          />
        </Box>

        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 4 }}>
          <Button
            variant="contained"
            size="large"
            startIcon={<SaveIcon />}
            onClick={handleSave}
            disabled={!formData.patientName || !formData.labName}
          >
            저장
          </Button>
          <Button
            variant="contained"
            size="large"
            color="secondary"
            startIcon={<PrintIcon />}
            onClick={handlePrint}
          >
            인쇄
          </Button>
          <Button
            variant="contained"
            size="large"
            color="success"
            startIcon={<SendIcon />}
            onClick={handleSave}
          >
            기공소 전송
          </Button>
        </Box>
      </Paper>

      <Box sx={{ display: 'none' }}>
        <LabOrderPrintView ref={printRef} data={formData} toothSelections={toothSelections} />
      </Box>
    </Container>
  );
}

const LabOrderPrintView = React.forwardRef(({data, toothSelections}, ref) => {
  return (
    <Box ref={ref} sx={{ p: 4, backgroundColor: 'white' }}>
      <Typography variant="h4" align="center" gutterBottom>
        기공물 제작 의뢰서
      </Typography>
      
      <Box sx={{ mt: 3, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <Typography><strong>치과명:</strong> {data.clinicName}</Typography>
            <Typography><strong>담당의:</strong> {data.doctorName}</Typography>
            <Typography><strong>연락처:</strong> {data.clinicPhone}</Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography><strong>기공소:</strong> {data.labName}</Typography>
            <Typography><strong>의뢰일:</strong> {dayjs().format('YYYY-MM-DD')}</Typography>
            <Typography><strong>납품요청일:</strong> {dayjs(data.deliveryDate).format('YYYY-MM-DD HH:mm')}</Typography>
          </Grid>
        </Grid>
      </Box>

      <Divider />

      <Box sx={{ mt: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>환자 정보</Typography>
        <Grid container spacing={2}>
          <Grid item xs={4}>
            <Typography><strong>환자명:</strong> {data.patientName}</Typography>
          </Grid>
          <Grid item xs={4}>
            <Typography><strong>생년월일:</strong> {data.patientBirth}</Typography>
          </Grid>
          <Grid item xs={4}>
            <Typography><strong>차트번호:</strong> {data.chartNumber}</Typography>
          </Grid>
        </Grid>
      </Box>

      <Divider />

      <Box sx={{ mt: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>보철물 정보</Typography>
        {toothSelections.map((selection, index) => (
          <Box key={index} sx={{ mb: 1 }}>
            <Typography>
              <strong>{selection.prosthesisType}:</strong> #{selection.teeth.join(', #')}
            </Typography>
          </Box>
        ))}
        <Typography sx={{ mt: 2 }}><strong>재료:</strong> {data.material}</Typography>
        <Typography><strong>Shade:</strong> {data.shade}</Typography>
      </Box>

      {data.specialNotes && (
        <>
          <Divider />
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom>특이사항</Typography>
            <Typography>{data.specialNotes}</Typography>
          </Box>
        </>
      )}

      <Box sx={{ mt: 5, textAlign: 'center' }}>
        <Typography variant="body2" color="textSecondary">
          의료기사 등에 관한 법률 제11조의3 및 같은 법 시행규칙 제12조의4 제1항에 따라 위와 같이 제작을 의뢰합니다.
        </Typography>
        <Typography sx={{ mt: 2 }}>
          {dayjs().format('YYYY년 MM월 DD일')}
        </Typography>
        <Typography sx={{ mt: 2 }}>
          <strong>{data.clinicName}</strong> {data.doctorName}
        </Typography>
      </Box>
    </Box>
  );
});

export default LabOrderForm;
