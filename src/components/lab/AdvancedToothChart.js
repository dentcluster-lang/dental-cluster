import React, { useState } from 'react';
import {
  Box, Paper, Typography, Chip, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, IconButton, Select,
  MenuItem, FormControl, InputLabel, Grid, Tabs, Tab
} from '@mui/material';
import { styled } from '@mui/material/styles';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';

// 치아 버튼 스타일
const ToothBox = styled(Box)(({ theme, selected, hasData }) => ({
  width: 38,
  height: 44,
  border: '2px solid #ddd',
  borderRadius: '6px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  fontSize: '13px',
  fontWeight: 'bold',
  transition: 'all 0.2s',
  userSelect: 'none',
  position: 'relative',
  backgroundColor: hasData ? '#e3f2fd' : selected ? '#667eea' : 'white',
  color: hasData ? '#1976d2' : selected ? 'white' : '#666',
  borderColor: hasData ? '#1976d2' : selected ? '#667eea' : '#ddd',
  
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    borderColor: hasData ? '#1976d2' : '#667eea',
  },
  
  // 데이터가 있을 때 표시
  ...(hasData && {
    '&::after': {
      content: '"✓"',
      position: 'absolute',
      top: '-8px',
      right: '-8px',
      width: '16px',
      height: '16px',
      borderRadius: '50%',
      backgroundColor: '#4caf50',
      color: 'white',
      fontSize: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }
  })
}));

function AdvancedToothChart({ selections = [], onUpdate }) {
  const [selectedTooth, setSelectedTooth] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [customDialogOpen, setCustomDialogOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  
  // 치아별 선택 데이터
  const [toothData, setToothData] = useState({});
  
  // 커스터마이징 가능한 옵션들
  const [prosthesisTypes, setProsthesisTypes] = useState([
    '크라운', '임플란트', '인레이', '온레이', '브릿지', 
    '덴쳐', '파셜덴쳐', '교정장치', '스플린트'
  ]);
  
  const [materials, setMaterials] = useState([
    '지르코니아', 'PFM', '골드', 'E-max', 
    '컴포지트', '템포러리', '메탈', '하이브리드', '레진'
  ]);

  const [customInput, setCustomInput] = useState('');
  const [customType, setCustomType] = useState('prosthesis'); // 'prosthesis' or 'material'

  // 현재 선택된 치아의 데이터
  const [currentToothData, setCurrentToothData] = useState({
    prosthesis: '',
    material: '',
    note: ''
  });

  // FDI 치아 번호 시스템
  const upperRight = [18, 17, 16, 15, 14, 13, 12, 11];
  const upperLeft = [21, 22, 23, 24, 25, 26, 27, 28];
  const lowerRight = [48, 47, 46, 45, 44, 43, 42, 41];
  const lowerLeft = [31, 32, 33, 34, 35, 36, 37, 38];

  // 치아 클릭 핸들러
  const handleToothClick = (toothNumber) => {
    setSelectedTooth(toothNumber);
    
    // 기존 데이터가 있으면 불러오기
    if (toothData[toothNumber]) {
      setCurrentToothData(toothData[toothNumber]);
    } else {
      setCurrentToothData({
        prosthesis: '',
        material: '',
        note: ''
      });
    }
    
    setDialogOpen(true);
  };

  // 치아 데이터 저장
  const handleSaveToothData = () => {
    if (currentToothData.prosthesis || currentToothData.material) {
      setToothData(prev => ({
        ...prev,
        [selectedTooth]: currentToothData
      }));
    }
    setDialogOpen(false);
    updateParent();
  };

  // 치아 데이터 삭제
  const handleDeleteToothData = (toothNumber) => {
    setToothData(prev => {
      const newData = { ...prev };
      delete newData[toothNumber];
      return newData;
    });
    updateParent();
  };

  // 부모 컴포넌트에 데이터 전달
  const updateParent = () => {
    const formattedData = Object.entries(toothData).map(([tooth, data]) => ({
      tooth: parseInt(tooth),
      prosthesis: data.prosthesis,
      material: data.material,
      note: data.note,
      id: Date.now() + Math.random()
    }));
    onUpdate(formattedData);
  };

  // 커스텀 옵션 추가
  const handleAddCustomOption = () => {
    if (!customInput.trim()) return;
    
    if (customType === 'prosthesis') {
      setProsthesisTypes(prev => [...prev, customInput]);
    } else {
      setMaterials(prev => [...prev, customInput]);
    }
    
    setCustomInput('');
    setCustomDialogOpen(false);
  };

  // 옵션 삭제
  const handleDeleteOption = (type, value) => {
    if (type === 'prosthesis') {
      setProsthesisTypes(prev => prev.filter(p => p !== value));
    } else {
      setMaterials(prev => prev.filter(m => m !== value));
    }
  };

  // 전체 초기화
  const handleClearAll = () => {
    setToothData({});
    setCurrentToothData({
      prosthesis: '',
      material: '',
      note: ''
    });
    onUpdate([]);
  };

  // 치아 렌더링
  const renderTooth = (toothNumber) => {
    const hasData = !!toothData[toothNumber];
    
    return (
      <ToothBox
        key={toothNumber}
        hasData={hasData}
        onClick={() => handleToothClick(toothNumber)}
      >
        <span>{toothNumber}</span>
        {hasData && (
          <span style={{ fontSize: '8px', marginTop: '-2px' }}>
            {toothData[toothNumber].prosthesis?.substring(0, 2)}
          </span>
        )}
      </ToothBox>
    );
  };

  return (
    <Paper elevation={0} sx={{ p: 3, backgroundColor: '#fafafa', borderRadius: 2 }}>
      {/* 헤더 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" fontWeight={600}>
          치아 선택 및 보철물 설정
        </Typography>
        <Box>
          <Button
            variant="outlined"
            size="small"
            startIcon={<EditIcon />}
            onClick={() => setCustomDialogOpen(true)}
            sx={{ mr: 1 }}
          >
            옵션 관리
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={handleClearAll}
            disabled={Object.keys(toothData).length === 0}
          >
            전체 초기화
          </Button>
        </Box>
      </Box>

      {/* 안내 메시지 */}
      <Box sx={{ mb: 2, p: 2, backgroundColor: '#e3f2fd', borderRadius: 1 }}>
        <Typography variant="body2" color="primary">
          💡 각 치아를 클릭하여 보철물 종류와 재료를 개별적으로 선택할 수 있습니다.
        </Typography>
      </Box>

      {/* 치아 차트 */}
      <Box sx={{ 
        backgroundColor: 'white', 
        borderRadius: 2, 
        p: 3,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        mb: 3
      }}>
        {/* 상악 */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {upperRight.map(renderTooth)}
          </Box>
          <Box sx={{ width: 20, height: 2, bgcolor: '#e0e0e0', mx: 1 }} />
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {upperLeft.map(renderTooth)}
          </Box>
        </Box>

        <Box sx={{ width: '80%', height: 2, bgcolor: '#e0e0e0', my: 2 }} />

        {/* 하악 */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {lowerRight.map(renderTooth)}
          </Box>
          <Box sx={{ width: 20, height: 2, bgcolor: '#e0e0e0', mx: 1 }} />
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {lowerLeft.map(renderTooth)}
          </Box>
        </Box>
      </Box>

      {/* 선택된 치아 요약 */}
      {Object.keys(toothData).length > 0 && (
        <Box sx={{ p: 2, backgroundColor: 'white', borderRadius: 1 }}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            선택된 치아 정보
          </Typography>
          <Grid container spacing={1}>
            {Object.entries(toothData).map(([tooth, data]) => (
              <Grid item xs={12} sm={6} md={4} key={tooth}>
                <Chip
                  label={
                    <Box>
                      <Typography variant="caption" display="block">
                        <strong>#{tooth}</strong>
                      </Typography>
                      <Typography variant="caption" display="block">
                        {data.prosthesis} / {data.material}
                      </Typography>
                    </Box>
                  }
                  onDelete={() => handleDeleteToothData(tooth)}
                  sx={{ 
                    height: 'auto', 
                    py: 0.5,
                    '& .MuiChip-label': {
                      display: 'block',
                      whiteSpace: 'normal',
                    }
                  }}
                />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* 치아 상세 설정 다이얼로그 */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          치아 #{selectedTooth} 설정
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>보철물 종류</InputLabel>
                <Select
                  value={currentToothData.prosthesis}
                  onChange={(e) => setCurrentToothData({
                    ...currentToothData,
                    prosthesis: e.target.value
                  })}
                  label="보철물 종류"
                >
                  <MenuItem value="">선택 안함</MenuItem>
                  {prosthesisTypes.map(type => (
                    <MenuItem key={type} value={type}>{type}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>재료</InputLabel>
                <Select
                  value={currentToothData.material}
                  onChange={(e) => setCurrentToothData({
                    ...currentToothData,
                    material: e.target.value
                  })}
                  label="재료"
                >
                  <MenuItem value="">선택 안함</MenuItem>
                  {materials.map(material => (
                    <MenuItem key={material} value={material}>{material}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="메모"
                value={currentToothData.note}
                onChange={(e) => setCurrentToothData({
                  ...currentToothData,
                  note: e.target.value
                })}
                multiline
                rows={2}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>취소</Button>
          <Button 
            onClick={handleSaveToothData} 
            variant="contained"
            disabled={!currentToothData.prosthesis && !currentToothData.material}
          >
            저장
          </Button>
        </DialogActions>
      </Dialog>

      {/* 옵션 관리 다이얼로그 */}
      <Dialog open={customDialogOpen} onClose={() => setCustomDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          보철물 종류 및 재료 관리
        </DialogTitle>
        <DialogContent>
          <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 2 }}>
            <Tab label="보철물 종류" />
            <Tab label="재료" />
          </Tabs>
          
          {/* 보철물 종류 탭 */}
          {tabValue === 0 && (
            <Box>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  size="small"
                  placeholder="새 보철물 종류 입력"
                  value={customType === 'prosthesis' ? customInput : ''}
                  onChange={(e) => {
                    setCustomInput(e.target.value);
                    setCustomType('prosthesis');
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleAddCustomOption();
                    }
                  }}
                />
                <Button 
                  variant="contained" 
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setCustomType('prosthesis');
                    handleAddCustomOption();
                  }}
                >
                  추가
                </Button>
              </Box>
              
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {prosthesisTypes.map(type => (
                  <Chip
                    key={type}
                    label={type}
                    onDelete={() => handleDeleteOption('prosthesis', type)}
                  />
                ))}
              </Box>
            </Box>
          )}
          
          {/* 재료 탭 */}
          {tabValue === 1 && (
            <Box>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  size="small"
                  placeholder="새 재료 입력"
                  value={customType === 'material' ? customInput : ''}
                  onChange={(e) => {
                    setCustomInput(e.target.value);
                    setCustomType('material');
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleAddCustomOption();
                    }
                  }}
                />
                <Button 
                  variant="contained" 
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setCustomType('material');
                    handleAddCustomOption();
                  }}
                >
                  추가
                </Button>
              </Box>
              
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {materials.map(material => (
                  <Chip
                    key={material}
                    label={material}
                    onDelete={() => handleDeleteOption('material', material)}
                  />
                ))}
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCustomDialogOpen(false)}>닫기</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}

export default AdvancedToothChart;
