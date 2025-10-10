import React, { useState } from 'react';
import {
  Box, Paper, Typography, Chip, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, IconButton,
  FormGroup, FormControlLabel, Checkbox, Tabs, Tab,
  Divider, Grid, ToggleButton, ToggleButtonGroup, Switch
} from '@mui/material';
import { styled } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import SettingsIcon from '@mui/icons-material/Settings';
import ClearAllIcon from '@mui/icons-material/ClearAll';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

// 치아 버튼 스타일
const ToothBox = styled(Box)(({ theme, selected, isBridge, isStart, isEnd }) => ({
  width: 38,
  height: 44,
  border: '2px solid',
  borderRadius: '6px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  fontSize: '14px',
  fontWeight: 'bold',
  transition: 'all 0.2s',
  userSelect: 'none',
  position: 'relative',
  
  // 색상 로직
  backgroundColor: isStart || isEnd ? '#ff9800' :
                  isBridge ? '#ffcc80' :
                  selected ? '#667eea' : 
                  'white',
  
  color: (selected || isBridge || isStart || isEnd) ? 'white' : '#666',
  
  borderColor: isStart || isEnd ? '#ff9800' :
               isBridge ? '#ff9800' :
               selected ? '#667eea' : 
               '#ddd',
  
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
  },
  
  '&:active': {
    transform: 'translateY(0)',
  }
}));

// 선택 카드 스타일
const SelectionCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  marginBottom: theme.spacing(1),
  border: '1px solid #e0e0e0',
  borderRadius: 12,
  transition: 'all 0.3s',
  '&:hover': {
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
  }
}));

function SimplifiedToothChart({ selections = [], onUpdate }) {
  // 상태 관리
  const [currentStep, setCurrentStep] = useState(0); // 0: 보철물, 1: 치아선택
  const [selectedProstheses, setSelectedProstheses] = useState([]);
  const [selectedMaterial, setSelectedMaterial] = useState('');
  const [selectedTeeth, setSelectedTeeth] = useState([]);
  const [isBridge, setIsBridge] = useState(false);
  const [bridgeStart, setBridgeStart] = useState(null);
  const [bridgeEnd, setBridgeEnd] = useState(null);
  const [savedSelections, setSavedSelections] = useState([]);
  const [optionsDialogOpen, setOptionsDialogOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [customInput, setCustomInput] = useState('');

  // 커스터마이징 가능한 옵션들
  const [prosthesisTypes, setProsthesisTypes] = useState([
    '크라운', '임플란트', '인레이', '온레이', 
    '덴쳐', '파셜덴쳐', '교정장치', '스플린트', '코핑', '어버트먼트'
  ]);
  
  const [materials, setMaterials] = useState([
    '지르코니아', 'PFM', '골드', 'E-max', 
    '컴포지트', '템포러리', '메탈', '하이브리드', '레진', '세라믹'
  ]);

  // FDI 치아 번호 시스템
  const upperRight = [18, 17, 16, 15, 14, 13, 12, 11];
  const upperLeft = [21, 22, 23, 24, 25, 26, 27, 28];
  const lowerRight = [48, 47, 46, 45, 44, 43, 42, 41];
  const lowerLeft = [31, 32, 33, 34, 35, 36, 37, 38];

  // 보철물 선택 핸들러
  const handleProsthesisToggle = (prosthesis) => {
    setSelectedProstheses(prev => {
      if (prev.includes(prosthesis)) {
        return prev.filter(p => p !== prosthesis);
      } else {
        return [...prev, prosthesis];
      }
    });
  };

  // 치아 선택 핸들러
  const handleToothClick = (toothNumber) => {
    if (isBridge) {
      // 브릿지 모드
      if (!bridgeStart) {
        setBridgeStart(toothNumber);
      } else if (!bridgeEnd) {
        // 브릿지 범위 자동 계산
        const allTeeth = [...upperRight, ...upperLeft, ...lowerRight, ...lowerLeft];
        const startIdx = allTeeth.indexOf(bridgeStart);
        const endIdx = allTeeth.indexOf(toothNumber);
        
        if (startIdx !== -1 && endIdx !== -1) {
          const minIdx = Math.min(startIdx, endIdx);
          const maxIdx = Math.max(startIdx, endIdx);
          
          if (maxIdx - minIdx <= 6) { // 최대 7개 치아까지 브릿지
            setBridgeEnd(toothNumber);
            const bridgeTeeth = allTeeth.slice(minIdx, maxIdx + 1);
            setSelectedTeeth(bridgeTeeth);
          } else {
            // 너무 긴 브릿지
            alert('브릿지 범위가 너무 큽니다. 다시 선택해주세요.');
            setBridgeStart(null);
            setBridgeEnd(null);
          }
        }
      } else {
        // 리셋
        setBridgeStart(toothNumber);
        setBridgeEnd(null);
        setSelectedTeeth([]);
      }
    } else {
      // 일반 선택 모드
      setSelectedTeeth(prev => {
        if (prev.includes(toothNumber)) {
          return prev.filter(t => t !== toothNumber);
        } else {
          return [...prev, toothNumber];
        }
      });
    }
  };

  // 선택 저장
  const handleSaveSelection = () => {
    if (selectedProstheses.length === 0 || selectedTeeth.length === 0) {
      alert('보철물과 치아를 모두 선택해주세요.');
      return;
    }

    const newSelection = {
      id: Date.now(),
      prostheses: [...selectedProstheses],
      material: selectedMaterial,
      teeth: [...selectedTeeth],
      isBridge: isBridge,
      bridgeStart: bridgeStart,
      bridgeEnd: bridgeEnd
    };

    setSavedSelections(prev => [...prev, newSelection]);
    
    // 초기화
    setSelectedProstheses([]);
    setSelectedMaterial('');
    setSelectedTeeth([]);
    setIsBridge(false);
    setBridgeStart(null);
    setBridgeEnd(null);
    setCurrentStep(0);
  };

  // 선택 삭제
  const handleDeleteSelection = (id) => {
    setSavedSelections(prev => prev.filter(s => s.id !== id));
  };

  // 전체 초기화
  const handleClearAll = () => {
    setSelectedProstheses([]);
    setSelectedMaterial('');
    setSelectedTeeth([]);
    setIsBridge(false);
    setBridgeStart(null);
    setBridgeEnd(null);
    setSavedSelections([]);
    setCurrentStep(0);
  };

  // 옵션 추가/삭제
  const handleAddOption = (type) => {
    if (!customInput.trim()) return;
    
    if (type === 'prosthesis') {
      setProsthesisTypes(prev => [...prev, customInput]);
    } else {
      setMaterials(prev => [...prev, customInput]);
    }
    setCustomInput('');
  };

  const handleDeleteOption = (type, value) => {
    if (type === 'prosthesis') {
      setProsthesisTypes(prev => prev.filter(p => p !== value));
    } else {
      setMaterials(prev => prev.filter(m => m !== value));
    }
  };

  // 최종 완료
  const handleComplete = () => {
    onUpdate(savedSelections);
  };

  // 치아가 현재 선택에 포함되는지 확인
  const isToothInCurrentSelection = (toothNumber) => {
    return selectedTeeth.includes(toothNumber);
  };

  // 치아가 저장된 선택에 포함되는지 확인
  const isToothInSavedSelections = (toothNumber) => {
    return savedSelections.some(sel => sel.teeth.includes(toothNumber));
  };

  // 브릿지 범위에 포함되는지 확인
  const isToothInBridgeRange = (toothNumber) => {
    if (!isBridge || !bridgeStart || !bridgeEnd) return false;
    
    const allTeeth = [...upperRight, ...upperLeft, ...lowerRight, ...lowerLeft];
    const toothIdx = allTeeth.indexOf(toothNumber);
    const startIdx = allTeeth.indexOf(bridgeStart);
    const endIdx = allTeeth.indexOf(bridgeEnd);
    
    const minIdx = Math.min(startIdx, endIdx);
    const maxIdx = Math.max(startIdx, endIdx);
    
    return toothIdx >= minIdx && toothIdx <= maxIdx;
  };

  return (
    <Paper elevation={0} sx={{ p: 3, backgroundColor: '#fafafa', borderRadius: 2 }}>
      {/* 헤더 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" fontWeight={600}>
          치아 및 보철물 선택
        </Typography>
        <Box>
          <Button
            variant="outlined"
            size="small"
            startIcon={<SettingsIcon />}
            onClick={() => setOptionsDialogOpen(true)}
            sx={{ mr: 1 }}
          >
            옵션 관리
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<ClearAllIcon />}
            onClick={handleClearAll}
          >
            전체 초기화
          </Button>
        </Box>
      </Box>

      {/* 스텝 1: 보철물 선택 */}
      <SelectionCard elevation={0} sx={{ bgcolor: currentStep === 0 ? '#e3f2fd' : 'white' }}>
        <Typography variant="subtitle1" fontWeight={600} gutterBottom>
          1단계: 보철물 및 재료 선택
        </Typography>
        
        {/* 보철물 종류 */}
        <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
          보철물 종류 (중복 선택 가능)
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
          {prosthesisTypes.map(type => (
            <Chip
              key={type}
              label={type}
              onClick={() => handleProsthesisToggle(type)}
              color={selectedProstheses.includes(type) ? "primary" : "default"}
              variant={selectedProstheses.includes(type) ? "filled" : "outlined"}
              sx={{ cursor: 'pointer' }}
            />
          ))}
        </Box>
        
        {/* 재료 선택 */}
        <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
          재료 선택
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
          {materials.map(material => (
            <Chip
              key={material}
              label={material}
              onClick={() => setSelectedMaterial(material)}
              color={selectedMaterial === material ? "primary" : "default"}
              variant={selectedMaterial === material ? "filled" : "outlined"}
              sx={{ cursor: 'pointer' }}
            />
          ))}
        </Box>

        {/* 브릿지 토글 */}
        <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
          <Typography variant="body2" sx={{ mr: 2, fontWeight: 500 }}>
            브릿지 여부
          </Typography>
          <Switch
            checked={isBridge}
            onChange={(e) => {
              setIsBridge(e.target.checked);
              if (!e.target.checked) {
                setBridgeStart(null);
                setBridgeEnd(null);
                setSelectedTeeth([]);
              }
            }}
            color="warning"
          />
          {isBridge && (
            <Typography variant="caption" color="warning.main" sx={{ ml: 2 }}>
              브릿지 모드 활성화 - 시작과 끝 치아를 선택하세요
            </Typography>
          )}
        </Box>
        
        <Button
          variant="contained"
          size="small"
          onClick={() => setCurrentStep(1)}
          disabled={selectedProstheses.length === 0}
          sx={{ mt: 2 }}
        >
          다음 단계
        </Button>
      </SelectionCard>

      {/* 스텝 2: 치아 선택 */}
      {currentStep === 1 && (
        <SelectionCard elevation={0} sx={{ bgcolor: '#e3f2fd' }}>
          <Typography variant="subtitle1" fontWeight={600} gutterBottom>
            2단계: 치아 선택
          </Typography>
          
          {/* 현재 선택 정보 */}
          <Box sx={{ mb: 2, p: 1, bgcolor: 'white', borderRadius: 1 }}>
            <Typography variant="caption" color="textSecondary">
              선택된 보철물: {selectedProstheses.join(' + ')}
              {selectedMaterial && ` | 재료: ${selectedMaterial}`}
              {isBridge && ' | 브릿지'}
            </Typography>
          </Box>
          
          {isBridge && (
            <Box sx={{ mb: 2, p: 1, bgcolor: '#fff3e0', borderRadius: 1 }}>
              <Typography variant="caption" color="warning.dark">
                {!bridgeStart ? '브릿지 시작 치아를 선택하세요' :
                 !bridgeEnd ? `시작: #${bridgeStart} - 끝 치아를 선택하세요` :
                 `브릿지: #${bridgeStart} ~ #${bridgeEnd}`}
              </Typography>
            </Box>
          )}
          
          {/* 치아 차트 */}
          <Box sx={{ 
            backgroundColor: 'white', 
            borderRadius: 2, 
            p: 2,
            mb: 2
          }}>
            {/* 상악 */}
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 2 }}>
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                {upperRight.map(tooth => (
                  <ToothBox
                    key={tooth}
                    selected={isToothInCurrentSelection(tooth) || isToothInSavedSelections(tooth)}
                    isBridge={isToothInBridgeRange(tooth)}
                    isStart={bridgeStart === tooth}
                    isEnd={bridgeEnd === tooth}
                    onClick={() => handleToothClick(tooth)}
                  >
                    {tooth}
                  </ToothBox>
                ))}
              </Box>
              <Divider orientation="vertical" flexItem />
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                {upperLeft.map(tooth => (
                  <ToothBox
                    key={tooth}
                    selected={isToothInCurrentSelection(tooth) || isToothInSavedSelections(tooth)}
                    isBridge={isToothInBridgeRange(tooth)}
                    isStart={bridgeStart === tooth}
                    isEnd={bridgeEnd === tooth}
                    onClick={() => handleToothClick(tooth)}
                  >
                    {tooth}
                  </ToothBox>
                ))}
              </Box>
            </Box>
            
            <Divider />
            
            {/* 하악 */}
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: 2 }}>
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                {lowerRight.map(tooth => (
                  <ToothBox
                    key={tooth}
                    selected={isToothInCurrentSelection(tooth) || isToothInSavedSelections(tooth)}
                    isBridge={isToothInBridgeRange(tooth)}
                    isStart={bridgeStart === tooth}
                    isEnd={bridgeEnd === tooth}
                    onClick={() => handleToothClick(tooth)}
                  >
                    {tooth}
                  </ToothBox>
                ))}
              </Box>
              <Divider orientation="vertical" flexItem />
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                {lowerLeft.map(tooth => (
                  <ToothBox
                    key={tooth}
                    selected={isToothInCurrentSelection(tooth) || isToothInSavedSelections(tooth)}
                    isBridge={isToothInBridgeRange(tooth)}
                    isStart={bridgeStart === tooth}
                    isEnd={bridgeEnd === tooth}
                    onClick={() => handleToothClick(tooth)}
                  >
                    {tooth}
                  </ToothBox>
                ))}
              </Box>
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              size="small"
              onClick={() => setCurrentStep(0)}
            >
              이전 단계
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<CheckCircleIcon />}
              onClick={handleSaveSelection}
              disabled={selectedTeeth.length === 0}
            >
              선택 저장
            </Button>
          </Box>
        </SelectionCard>
      )}

      {/* 저장된 선택들 */}
      {savedSelections.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="subtitle2" fontWeight={600} gutterBottom>
            저장된 선택 목록
          </Typography>
          <Grid container spacing={1}>
            {savedSelections.map((sel, idx) => (
              <Grid item xs={12} md={6} key={sel.id}>
                <Paper 
                  variant="outlined" 
                  sx={{ 
                    p: 1.5, 
                    borderRadius: 2,
                    bgcolor: sel.isBridge ? '#fff3e0' : 'white'
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        {sel.isBridge ? '🌉 브릿지' : '🦷 일반'} #{idx + 1}
                      </Typography>
                      <Typography variant="caption" display="block">
                        치아: {sel.teeth.sort((a, b) => a - b).join(', ')}
                      </Typography>
                      <Typography variant="caption" display="block">
                        보철물: {sel.prostheses.join(' + ')}
                      </Typography>
                      {sel.material && (
                        <Typography variant="caption" display="block">
                          재료: {sel.material}
                        </Typography>
                      )}
                    </Box>
                    <IconButton 
                      size="small" 
                      onClick={() => handleDeleteSelection(sel.id)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
          
          <Button
            variant="contained"
            onClick={handleComplete}
            sx={{ 
              mt: 2,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
          >
            선택 완료
          </Button>
        </Box>
      )}

      {/* 옵션 관리 다이얼로그 */}
      <Dialog 
        open={optionsDialogOpen} 
        onClose={() => setOptionsDialogOpen(false)} 
        maxWidth="md" 
        fullWidth
      >
        <DialogTitle>
          보철물 종류 및 재료 관리
        </DialogTitle>
        <DialogContent>
          <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 2 }}>
            <Tab label="보철물 종류" />
            <Tab label="재료" />
          </Tabs>
          
          {tabValue === 0 && (
            <Box>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  size="small"
                  placeholder="새 보철물 종류 입력"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleAddOption('prosthesis');
                    }
                  }}
                />
                <Button 
                  variant="contained" 
                  startIcon={<AddIcon />}
                  onClick={() => handleAddOption('prosthesis')}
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
          
          {tabValue === 1 && (
            <Box>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  size="small"
                  placeholder="새 재료 입력"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleAddOption('material');
                    }
                  }}
                />
                <Button 
                  variant="contained" 
                  startIcon={<AddIcon />}
                  onClick={() => handleAddOption('material')}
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
          <Button onClick={() => setOptionsDialogOpen(false)}>닫기</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}

export default SimplifiedToothChart;
