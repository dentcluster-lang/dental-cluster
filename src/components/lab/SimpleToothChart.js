import React, { useState } from 'react';
import { 
  Box, Paper, Typography, Chip, Button, 
  FormGroup, FormControlLabel, Checkbox, Divider 
} from '@mui/material';
import { styled } from '@mui/material/styles';

// 치아 번호 버튼 스타일
const ToothBox = styled(Box)(({ theme, selected, isBridge }) => ({
  width: 36,
  height: 42,
  border: '2px solid #ddd',
  borderRadius: '6px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  fontSize: '13px',
  fontWeight: 'bold',
  transition: 'all 0.2s',
  userSelect: 'none',
  position: 'relative',
  backgroundColor: selected ? '#667eea' : 'white',
  color: selected ? 'white' : '#666',
  borderColor: selected ? '#667eea' : '#ddd',
  
  // 브릿지 연결선 표시
  ...(isBridge && {
    '&::after': {
      content: '""',
      position: 'absolute',
      top: '50%',
      right: '-8px',
      width: '8px',
      height: '2px',
      backgroundColor: '#ff9800',
      zIndex: 1,
    }
  }),
  
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    borderColor: selected ? '#667eea' : '#999',
  },
  '&:active': {
    transform: 'translateY(0)',
  }
}));

// 구분선
const VerticalDivider = styled(Box)({
  width: 2,
  height: 42,
  backgroundColor: '#e0e0e0',
  margin: '0 16px',
});

const HorizontalDivider = styled(Box)({
  height: 2,
  backgroundColor: '#e0e0e0',
  margin: '16px 0',
  width: '100%',
});

function SimpleToothChart({ selections = [], onUpdate }) {
  const [selectedProsthesis, setSelectedProsthesis] = useState([]);
  const [selectedTeeth, setSelectedTeeth] = useState([]);
  const [bridgeMode, setBridgeMode] = useState(false);
  const [bridgeStart, setBridgeStart] = useState(null);
  const [bridges, setBridges] = useState([]);
  
  // FDI 치아 번호 시스템
  const upperRight = [18, 17, 16, 15, 14, 13, 12, 11];
  const upperLeft = [21, 22, 23, 24, 25, 26, 27, 28];
  const lowerRight = [48, 47, 46, 45, 44, 43, 42, 41];
  const lowerLeft = [31, 32, 33, 34, 35, 36, 37, 38];

  // 보철물 옵션
  const prosthesisOptions = [
    { value: 'crown', label: 'Crown', color: '#2196f3' },
    { value: 'implant', label: 'Implant', color: '#e91e63' },
    { value: 'inlay', label: 'Inlay', color: '#4caf50' },
    { value: 'denture', label: 'Denture', color: '#9c27b0' },
    { value: 'orthodontic', label: 'Orthodontic', color: '#00bcd4' },
  ];

  // 보철물 선택 핸들러
  const handleProsthesisChange = (prosthesis) => {
    setSelectedProsthesis(prev => {
      if (prev.includes(prosthesis)) {
        return prev.filter(p => p !== prosthesis);
      } else {
        return [...prev, prosthesis];
      }
    });
  };

  // 치아 선택 핸들러
  const handleToothClick = (toothNumber) => {
    if (bridgeMode) {
      // 브릿지 모드
      if (!bridgeStart) {
        setBridgeStart(toothNumber);
      } else {
        // 브릿지 범위 설정
        const allTeeth = [...upperRight, ...upperLeft, ...lowerRight, ...lowerLeft];
        const startIdx = allTeeth.indexOf(bridgeStart);
        const endIdx = allTeeth.indexOf(toothNumber);
        
        if (startIdx !== -1 && endIdx !== -1 && Math.abs(startIdx - endIdx) <= 5) {
          const minIdx = Math.min(startIdx, endIdx);
          const maxIdx = Math.max(startIdx, endIdx);
          const bridgeTeeth = allTeeth.slice(minIdx, maxIdx + 1);
          
          setBridges(prev => [...prev, {
            id: Date.now(),
            teeth: bridgeTeeth,
            type: 'bridge'
          }]);
          
          setBridgeStart(null);
        }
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

  // 치아가 선택되었는지 확인
  const isToothSelected = (toothNumber) => {
    return selectedTeeth.includes(toothNumber);
  };

  // 치아가 브릿지에 포함되는지 확인
  const isToothInBridge = (toothNumber) => {
    return bridges.some(bridge => bridge.teeth.includes(toothNumber));
  };

  // 선택 완료
  const handleConfirmSelection = () => {
    const newSelections = [];
    
    // 일반 보철물 선택
    if (selectedTeeth.length > 0 && selectedProsthesis.length > 0) {
      selectedTeeth.forEach(tooth => {
        selectedProsthesis.forEach(prosthesis => {
          newSelections.push({
            id: Date.now() + Math.random(),
            tooth,
            type: prosthesis
          });
        });
      });
    }
    
    // 브릿지 추가
    bridges.forEach(bridge => {
      newSelections.push(bridge);
    });
    
    onUpdate(newSelections);
    
    // 초기화
    setSelectedTeeth([]);
    setSelectedProsthesis([]);
    setBridges([]);
  };

  // 전체 초기화
  const handleClearAll = () => {
    setSelectedTeeth([]);
    setSelectedProsthesis([]);
    setBridges([]);
    setBridgeStart(null);
    onUpdate([]);
  };

  // 치아 렌더링
  const renderTooth = (toothNumber) => {
    const isSelected = isToothSelected(toothNumber);
    const inBridge = isToothInBridge(toothNumber);
    const isBridgeStartTooth = bridgeStart === toothNumber;
    
    return (
      <ToothBox
        key={toothNumber}
        selected={isSelected || inBridge || isBridgeStartTooth}
        isBridge={inBridge}
        onClick={() => handleToothClick(toothNumber)}
        sx={{
          backgroundColor: isBridgeStartTooth ? '#ff9800' : 
                         inBridge ? '#ffb74d' : 
                         isSelected ? '#667eea' : 'white',
          borderColor: isBridgeStartTooth ? '#ff9800' :
                      inBridge ? '#ff9800' :
                      isSelected ? '#667eea' : '#ddd',
        }}
      >
        {toothNumber}
      </ToothBox>
    );
  };

  return (
    <Paper elevation={0} sx={{ p: 3, backgroundColor: '#fafafa', borderRadius: 2 }}>
      {/* 헤더 */}
      <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
        Select Teeth and Prosthesis Type
      </Typography>

      {/* 보철물 선택 (중복 가능) */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
          Prosthesis Selection (Multiple Selection Available)
        </Typography>
        <FormGroup row>
          {prosthesisOptions.map(option => (
            <FormControlLabel
              key={option.value}
              control={
                <Checkbox
                  checked={selectedProsthesis.includes(option.value)}
                  onChange={() => handleProsthesisChange(option.value)}
                  sx={{
                    color: option.color,
                    '&.Mui-checked': {
                      color: option.color,
                    },
                  }}
                />
              }
              label={option.label}
              sx={{ mr: 3 }}
            />
          ))}
        </FormGroup>
      </Box>

      <Divider sx={{ mb: 3 }} />

      {/* 브릿지 선택 */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
          Bridge Selection
        </Typography>
        <Button
          variant={bridgeMode ? "contained" : "outlined"}
          onClick={() => {
            setBridgeMode(!bridgeMode);
            setBridgeStart(null);
          }}
          sx={{
            bgcolor: bridgeMode ? '#ff9800' : 'transparent',
            borderColor: '#ff9800',
            color: bridgeMode ? 'white' : '#ff9800',
            '&:hover': {
              bgcolor: bridgeMode ? '#f57c00' : 'rgba(255, 152, 0, 0.08)',
            }
          }}
        >
          {bridgeMode ? 'Bridge Mode ON - Select Start and End Teeth' : 'Enable Bridge Mode'}
        </Button>
        {bridgeStart && (
          <Typography variant="caption" sx={{ ml: 2, color: '#ff9800' }}>
            Start tooth: #{bridgeStart} - Now select end tooth
          </Typography>
        )}
      </Box>

      <Divider sx={{ mb: 3 }} />

      {/* 치아 차트 */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
          Tooth Selection
        </Typography>
        
        <Box sx={{ 
          backgroundColor: 'white', 
          borderRadius: 2, 
          p: 3,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}>
          {/* 상악 */}
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {upperRight.map(renderTooth)}
            </Box>
            <VerticalDivider />
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {upperLeft.map(renderTooth)}
            </Box>
          </Box>

          <HorizontalDivider />

          {/* 하악 */}
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {lowerRight.map(renderTooth)}
            </Box>
            <VerticalDivider />
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              {lowerLeft.map(renderTooth)}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* 선택 요약 */}
      <Box sx={{ p: 2, backgroundColor: 'white', borderRadius: 1, mb: 3 }}>
        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
          Current Selection Summary
        </Typography>
        
        {selectedProsthesis.length > 0 && selectedTeeth.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="textSecondary">
              Prosthesis: {selectedProsthesis.join(' + ')}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              Selected Teeth: {selectedTeeth.sort((a, b) => a - b).join(', ')}
            </Typography>
          </Box>
        )}
        
        {bridges.length > 0 && (
          <Box>
            <Typography variant="body2" color="textSecondary">
              Bridges:
            </Typography>
            {bridges.map((bridge, idx) => (
              <Chip
                key={bridge.id}
                label={`Bridge: ${bridge.teeth[0]}-${bridge.teeth[bridge.teeth.length - 1]}`}
                size="small"
                sx={{ mr: 1, mb: 1, bgcolor: '#ff9800', color: 'white' }}
                onDelete={() => setBridges(prev => prev.filter(b => b.id !== bridge.id))}
              />
            ))}
          </Box>
        )}
      </Box>

      {/* 액션 버튼 */}
      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
        <Button
          variant="outlined"
          onClick={handleClearAll}
          disabled={selectedTeeth.length === 0 && bridges.length === 0}
        >
          Clear All
        </Button>
        <Button
          variant="contained"
          onClick={handleConfirmSelection}
          disabled={
            (selectedTeeth.length === 0 || selectedProsthesis.length === 0) && 
            bridges.length === 0
          }
          sx={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          }}
        >
          Confirm Selection
        </Button>
      </Box>
    </Paper>
  );
}

export default SimpleToothChart;
