import React, { useState } from 'react';
import {
  Box, Typography, Button, Alert, Chip, Card, CardContent,
  ToggleButton, ToggleButtonGroup, IconButton, Tooltip
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import LinkIcon from '@mui/icons-material/Link';
import { styled } from '@mui/material/styles';

// 치아 버튼 스타일 컴포넌트
const ToothButton = styled(Button)(({ theme, status, position }) => ({
  minWidth: position === 'molar' ? 45 : position === 'premolar' ? 40 : 35,
  height: position === 'molar' ? 45 : position === 'premolar' ? 40 : 35,
  margin: 2,
  padding: 0,
  borderRadius: position === 'molar' ? '30%' : position === 'incisor' ? '20%' : '25%',
  fontSize: '0.7rem',
  fontWeight: 'bold',
  border: '2px solid #333',
  position: 'relative',
  transition: 'all 0.3s',
  
  // 기본 상태
  backgroundColor: status?.selected 
    ? status.type === 'bridge' 
      ? '#ffa726'  // 브릿지 - 주황
      : status.type === 'implant'
      ? '#e91e63'  // 임플란트 - 분홍
      : status.type === 'crown'
      ? '#2196f3'  // 크라운 - 파랑
      : status.type === 'inlay'
      ? '#4caf50'  // 인레이 - 초록
      : '#9c27b0'  // 기타 - 보라
    : 'white',
    
  color: status?.selected ? 'white' : '#333',
  
  '&:hover': {
    backgroundColor: status?.selected 
      ? status.type === 'bridge' ? '#ff9100' : '#1976d2'
      : '#f5f5f5',
    transform: 'scale(1.1)',
  },
  
  // 치아 모양 표현
  '&::after': position === 'molar' ? {
    content: '""',
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: '60%',
    height: '60%',
    border: '1px solid',
    borderColor: status?.selected ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.1)',
    borderRadius: '30%',
  } : {},
}));

// 메인 치아 차트 컴포넌트
const ToothChart = ({ toothSelections, onToothSelect, onBridgeSelect, onDeleteSelection }) => {
  const [selectionMode, setSelectionMode] = useState('single');
  const [prosthesisType, setProsthesisType] = useState('crown');
  const [bridgeStart, setBridgeStart] = useState(null);

  // 치아 위치별 분류
  const upperTeeth = {
    right: {
      molars: [18, 17, 16],
      premolars: [15, 14],
      anteriors: [13, 12, 11]
    },
    left: {
      anteriors: [21, 22, 23],
      premolars: [24, 25],
      molars: [26, 27, 28]
    }
  };

  const lowerTeeth = {
    right: {
      molars: [48, 47, 46],
      premolars: [45, 44],
      anteriors: [43, 42, 41]
    },
    left: {
      anteriors: [31, 32, 33],
      premolars: [34, 35],
      molars: [36, 37, 38]
    }
  };

  // 치아 타입 결정
  const getToothType = (tooth) => {
    const toothStr = tooth.toString();
    const lastDigit = parseInt(toothStr[toothStr.length - 1]);
    if (lastDigit >= 6 && lastDigit <= 8) return 'molar';
    if (lastDigit >= 4 && lastDigit <= 5) return 'premolar';
    return 'incisor';
  };

  // 치아 상태 확인
  const getToothStatus = (tooth) => {
    for (let selection of toothSelections) {
      if (selection.teeth.includes(tooth)) {
        return {
          selected: true,
          type: selection.type,
          prosthesisType: selection.prosthesisType,
          groupId: selection.id,
        };
      }
    }
    return { selected: false };
  };

  // 치아 클릭 처리
  const handleToothClick = (tooth) => {
    if (selectionMode === 'single') {
      const status = getToothStatus(tooth);
      if (status.selected) {
        onDeleteSelection(status.groupId);
      } else {
        onToothSelect([tooth], prosthesisType);
      }
    } else if (selectionMode === 'bridge') {
      if (!bridgeStart) {
        setBridgeStart(tooth);
      } else {
        // 브릿지 범위 계산
        const allTeeth = [...Object.values(upperTeeth.right).flat(), 
                         ...Object.values(upperTeeth.left).flat(),
                         ...Object.values(lowerTeeth.right).flat(),
                         ...Object.values(lowerTeeth.left).flat()];
        
        const startIdx = allTeeth.indexOf(bridgeStart);
        const endIdx = allTeeth.indexOf(tooth);
        
        // 같은 악에서만 브릿지 가능
        const isUpperStart = bridgeStart <= 28;
        const isUpperEnd = tooth <= 28;
        
        if (isUpperStart === isUpperEnd && startIdx !== -1 && endIdx !== -1) {
          const minIdx = Math.min(startIdx, endIdx);
          const maxIdx = Math.max(startIdx, endIdx);
          const bridgeTeeth = allTeeth.slice(minIdx, maxIdx + 1)
            .filter(t => isUpperStart ? t <= 28 : t > 28);
          onBridgeSelect(bridgeTeeth, 'bridge');
        }
        setBridgeStart(null);
      }
    }
  };

  // 치아 렌더링
  const renderTooth = (tooth) => {
    const status = getToothStatus(tooth);
    const type = getToothType(tooth);
    const isBridgeStart = bridgeStart === tooth;

    return (
      <Tooltip 
        key={tooth} 
        title={`#${tooth} ${status.selected ? `(${status.prosthesisType || status.type})` : ''}`}
        arrow
      >
        <ToothButton
          onClick={() => handleToothClick(tooth)}
          status={status}
          position={type}
          sx={{
            outline: isBridgeStart ? '3px solid #ff9800' : 'none',
            outlineOffset: '2px'
          }}
        >
          {tooth}
        </ToothButton>
      </Tooltip>
    );
  };

  return (
    <Box sx={{ my: 3, p: 3, border: '1px solid #e0e0e0', borderRadius: 2, backgroundColor: '#f9f9f9' }}>
      {/* 컨트롤 패널 */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6">치아 선택</Typography>
        
        <Box sx={{ display: 'flex', gap: 2 }}>
          {/* 선택 모드 */}
          <ToggleButtonGroup
            value={selectionMode}
            exclusive
            onChange={(e, value) => {
              if (value) {
                setSelectionMode(value);
                setBridgeStart(null);
              }
            }}
            size="small"
          >
            <ToggleButton value="single">싱글</ToggleButton>
            <ToggleButton value="bridge">
              <LinkIcon sx={{ mr: 0.5, fontSize: 18 }} />
              브릿지
            </ToggleButton>
          </ToggleButtonGroup>

          {/* 보철물 종류 선택 */}
          {selectionMode === 'single' && (
            <ToggleButtonGroup
              value={prosthesisType}
              exclusive
              onChange={(e, value) => value && setProsthesisType(value)}
              size="small"
            >
              <ToggleButton value="crown">크라운</ToggleButton>
              <ToggleButton value="implant">임플란트</ToggleButton>
              <ToggleButton value="inlay">인레이</ToggleButton>
            </ToggleButtonGroup>
          )}
        </Box>
      </Box>

      {/* 범례 */}
      <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
        <Chip label="크라운" size="small" sx={{ backgroundColor: '#2196f3', color: 'white' }} />
        <Chip label="브릿지" size="small" sx={{ backgroundColor: '#ffa726', color: 'white' }} />
        <Chip label="임플란트" size="small" sx={{ backgroundColor: '#e91e63', color: 'white' }} />
        <Chip label="인레이" size="small" sx={{ backgroundColor: '#4caf50', color: 'white' }} />
      </Box>

      {selectionMode === 'bridge' && (
        <Alert severity="info" sx={{ mb: 2 }}>
          브릿지 시작 치아와 끝 치아를 순서대로 클릭하세요
        </Alert>
      )}

      {/* 상악 */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', mb: 1 }}>
          상악 (Upper)
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {/* 우측 */}
          <Box sx={{ display: 'flex' }}>
            {upperTeeth.right.molars.map(renderTooth)}
            {upperTeeth.right.premolars.map(renderTooth)}
            {upperTeeth.right.anteriors.map(renderTooth)}
          </Box>
          <Box sx={{ width: 20 }} />
          {/* 좌측 */}
          <Box sx={{ display: 'flex' }}>
            {upperTeeth.left.anteriors.map(renderTooth)}
            {upperTeeth.left.premolars.map(renderTooth)}
            {upperTeeth.left.molars.map(renderTooth)}
          </Box>
        </Box>
      </Box>

      {/* 하악 */}
      <Box>
        <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', mb: 1 }}>
          하악 (Lower)
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {/* 우측 */}
          <Box sx={{ display: 'flex' }}>
            {lowerTeeth.right.molars.map(renderTooth)}
            {lowerTeeth.right.premolars.map(renderTooth)}
            {lowerTeeth.right.anteriors.map(renderTooth)}
          </Box>
          <Box sx={{ width: 20 }} />
          {/* 좌측 */}
          <Box sx={{ display: 'flex' }}>
            {lowerTeeth.left.anteriors.map(renderTooth)}
            {lowerTeeth.left.premolars.map(renderTooth)}
            {lowerTeeth.left.molars.map(renderTooth)}
          </Box>
        </Box>
      </Box>

      {/* 선택된 치아 목록 */}
      {toothSelections.length > 0 && (
        <Box sx={{ mt: 3, p: 2, backgroundColor: 'white', borderRadius: 1 }}>
          <Typography variant="subtitle2" gutterBottom>선택된 치아</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {toothSelections.map((selection) => (
              <Card key={selection.id} variant="outlined" 
                sx={{ 
                  backgroundColor: selection.type === 'bridge' ? '#fff3e0' : '#e3f2fd',
                  minWidth: 150 
                }}>
                <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                      <Chip 
                        label={selection.prosthesisType || selection.type} 
                        size="small"
                        color={selection.type === 'bridge' ? 'warning' : 'primary'}
                      />
                      <Typography variant="body2" sx={{ mt: 0.5, fontWeight: 'bold' }}>
                        #{selection.teeth.join(', #')}
                      </Typography>
                    </Box>
                    <IconButton 
                      size="small" 
                      onClick={() => onDeleteSelection(selection.id)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default ToothChart;
