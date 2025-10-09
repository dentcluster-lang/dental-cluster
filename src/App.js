import React, { useState, useEffect } from 'react';
import './App.css';
import { auth } from './services/firebase';
import { loginUser, registerUser, logoutUser } from './services/auth';
import { onAuthStateChanged } from 'firebase/auth';
import * as dbService from './services/database';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRegister, setIsRegister] = useState(false);
  const [currentView, setCurrentView] = useState('calendar');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    companyName: ''
  });
  const [message, setMessage] = useState('');
  
  // 전역 상태 - Firestore에서 가져올 데이터
  const [companies, setCompanies] = useState([]);
  const [orders, setOrders] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);

  // Firebase Auth 상태 감지
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
      
      // 로그인한 경우 데이터 로드
      if (user) {
        loadUserData(user.uid);
        setupRealtimeListeners(user.uid);
      }
    });
    return unsubscribe;
  }, []);
  
  // 초기 데이터 로드
  const loadUserData = async (userId) => {
    setDataLoading(true);
    
    // 업체 목록 로드
    const companiesResult = await dbService.getCompanies(userId);
    if (companiesResult.success) {
      setCompanies(companiesResult.companies);
    }
    
    // 의뢰서 목록 로드
    const ordersResult = await dbService.getOrders(userId);
    if (ordersResult.success) {
      setOrders(ordersResult.orders);
    }
    
    setDataLoading(false);
  };
  
  // 실시간 업데이트 설정
  const setupRealtimeListeners = (userId) => {
    // 업체 실시간 업데이트
    const unsubscribeCompanies = dbService.subscribeToCompanies(userId, (updatedCompanies) => {
      setCompanies(updatedCompanies);
    });
    
    // 의뢰서 실시간 업데이트
    const unsubscribeOrders = dbService.subscribeToOrders(userId, (updatedOrders) => {
      setOrders(updatedOrders);
    });
    
    // 클린업 함수
    return () => {
      unsubscribeCompanies();
      unsubscribeOrders();
    };
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage('');
    const result = await loginUser(formData.email, formData.password);
    if (!result.success) {
      setMessage('로그인 실패: ' + result.error);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage('');
    const result = await registerUser(formData.email, formData.password, formData.companyName);
    if (result.success) {
      setMessage('회원가입 성공! 자동으로 로그인됩니다.');
    } else {
      setMessage('회원가입 실패: ' + result.error);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    setCurrentView('calendar');
    setCompanies([]);
    setOrders([]);
  };
  
  // 업체 추가 함수 - Firestore 연동
  const addCompany = async (email, name) => {
    const newCompany = {
      name: name || email.split('@')[0] + ' 치과',
      email: email,
      userId: user.uid,
      status: '대기중'
    };
    
    const result = await dbService.addCompany(newCompany);
    
    if (result.success) {
      // 3초 후 자동으로 "연결됨"으로 변경
      setTimeout(async () => {
        await dbService.updateCompanyStatus(result.id, '연결됨');
      }, 3000);
      
      alert('업체 추가 요청을 보냈습니다. 승인 대기중입니다.');
    } else {
      alert('업체 추가 실패: ' + result.error);
    }
  };
  
  // 업체 삭제 함수 - Firestore 연동
  const deleteCompany = async (id) => {
    const result = await dbService.deleteCompany(id);
    if (!result.success) {
      alert('업체 삭제 실패: ' + result.error);
    }
  };
  
  // 의뢰서 추가 함수 - Firestore 연동
  const addOrder = async (orderData) => {
    const newOrder = {
      ...orderData,
      userId: user.uid,
      type: 'sent',
      status: '진행중',
      date: new Date().toISOString().split('T')[0]
    };
    
    const result = await dbService.addOrder(newOrder);
    
    if (result.success) {
      alert('의뢰서가 성공적으로 발송되었습니다!');
      setCurrentView('order-list');
    } else {
      alert('의뢰서 발송 실패: ' + result.error);
    }
  };
  
  // 의뢰서 삭제 함수 - Firestore 연동
  const deleteOrder = async (id) => {
    if (window.confirm('정말 이 의뢰서를 삭제하시겠습니까?')) {
      const result = await dbService.deleteOrder(id);
      if (!result.success) {
        alert('의뢰서 삭제 실패: ' + result.error);
      }
    }
  };

  if (loading) {
    return <div style={{ padding: '50px', textAlign: 'center' }}>로딩중...</div>;
  }

  // 로그인하지 않은 경우
  if (!user) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(to bottom right, #e6fffa, #dbeafe)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}>
        <div style={{
          background: 'white',
          padding: '32px',
          borderRadius: '16px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
          width: '100%',
          maxWidth: '400px'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937' }}>
              🦷 Dental Cluster
            </h1>
            <p style={{ color: '#6b7280', marginTop: '8px' }}>
              {isRegister ? '새 계정 만들기' : '로그인'}
            </p>
          </div>
          
          {message && (
            <div style={{
              padding: '12px',
              marginBottom: '16px',
              background: message.includes('성공') ? '#d1fae5' : '#fee2e2',
              color: message.includes('성공') ? '#065f46' : '#991b1b',
              borderRadius: '8px',
              fontSize: '14px'
            }}>
              {message}
            </div>
          )}
          
          <form onSubmit={isRegister ? handleRegister : handleLogin}>
            {isRegister && (
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>
                  업체명
                </label>
                <input
                  type="text"
                  required
                  value={formData.companyName}
                  onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                  placeholder="○○치과기공소"
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '16px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            )}
            
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>
                이메일
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="email@company.com"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '16px',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>
                비밀번호
              </label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder="••••••••"
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '16px',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            
            <button
              type="submit"
              style={{
                width: '100%',
                padding: '12px',
                background: '#14b8a6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              {isRegister ? '회원가입' : '로그인'}
            </button>
          </form>
          
          <div style={{ textAlign: 'center', marginTop: '16px' }}>
            <button
              onClick={() => {
                setIsRegister(!isRegister);
                setMessage('');
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#14b8a6',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              {isRegister ? '이미 계정이 있으신가요? 로그인' : '계정이 없으신가요? 회원가입'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 로그인한 경우 - 대시보드
  return (
    <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>
      {/* 헤더 */}
      <header style={{
        background: 'white',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer'
            }}
          >
            ☰
          </button>
          <h1 style={{ fontSize: '20px', fontWeight: 'bold' }}>
            🦷 Dental Cluster
          </h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span>{user.email}</span>
          <button
            onClick={handleLogout}
            style={{
              padding: '8px 16px',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            로그아웃
          </button>
        </div>
      </header>

      <div style={{ display: 'flex' }}>
        {/* 사이드바 */}
        {sidebarOpen && (
          <aside style={{
            width: '250px',
            background: 'white',
            minHeight: 'calc(100vh - 70px)',
            boxShadow: '1px 0 3px rgba(0,0,0,0.1)',
            padding: '20px'
          }}>
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                onClick={() => setCurrentView('calendar')}
                style={{
                  padding: '12px 16px',
                  background: currentView === 'calendar' ? '#e6fffa' : 'transparent',
                  color: currentView === 'calendar' ? '#0d9488' : '#4b5563',
                  border: 'none',
                  borderRadius: '8px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontWeight: currentView === 'calendar' ? 'bold' : 'normal'
                }}
              >
                📅 일정 관리
              </button>
              <button
                onClick={() => setCurrentView('create-order')}
                style={{
                  padding: '12px 16px',
                  background: currentView === 'create-order' ? '#e6fffa' : 'transparent',
                  color: currentView === 'create-order' ? '#0d9488' : '#4b5563',
                  border: 'none',
                  borderRadius: '8px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontWeight: currentView === 'create-order' ? 'bold' : 'normal'
                }}
              >
                📝 의뢰서 작성
              </button>
              <button
                onClick={() => setCurrentView('order-list')}
                style={{
                  padding: '12px 16px',
                  background: currentView === 'order-list' ? '#e6fffa' : 'transparent',
                  color: currentView === 'order-list' ? '#0d9488' : '#4b5563',
                  border: 'none',
                  borderRadius: '8px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontWeight: currentView === 'order-list' ? 'bold' : 'normal'
                }}
              >
                📦 의뢰서 목록
              </button>
              <button
                onClick={() => setCurrentView('shopping')}
                style={{
                  padding: '12px 16px',
                  background: currentView === 'shopping' ? '#e6fffa' : 'transparent',
                  color: currentView === 'shopping' ? '#0d9488' : '#4b5563',
                  border: 'none',
                  borderRadius: '8px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontWeight: currentView === 'shopping' ? 'bold' : 'normal'
                }}
              >
                🛒 AI 치과쇼핑몰
              </button>
              <button
                onClick={() => setCurrentView('company')}
                style={{
                  padding: '12px 16px',
                  background: currentView === 'company' ? '#e6fffa' : 'transparent',
                  color: currentView === 'company' ? '#0d9488' : '#4b5563',
                  border: 'none',
                  borderRadius: '8px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontWeight: currentView === 'company' ? 'bold' : 'normal'
                }}
              >
                🏢 업체 관리
              </button>
            </nav>
            
            {/* 연결된 업체 수 표시 */}
            <div style={{
              marginTop: '40px',
              padding: '16px',
              background: '#f3f4f6',
              borderRadius: '8px',
              fontSize: '14px'
            }}>
              <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>📊 현황</div>
              {dataLoading ? (
                <div style={{ color: '#6b7280' }}>데이터 로딩중...</div>
              ) : (
                <>
                  <div style={{ color: '#6b7280' }}>
                    연결된 업체: {companies.filter(c => c.status === '연결됨').length}개
                  </div>
                  <div style={{ color: '#6b7280' }}>
                    진행중 의뢰서: {orders.filter(o => o.status === '진행중').length}건
                  </div>
                </>
              )}
            </div>
          </aside>
        )}

        {/* 메인 콘텐츠 */}
        <main style={{ flex: 1, padding: '24px' }}>
          {currentView === 'calendar' && <CalendarView orders={orders} />}
          {currentView === 'create-order' && <CreateOrderView companies={companies} addOrder={addOrder} />}
          {currentView === 'order-list' && <OrderListView orders={orders} deleteOrder={deleteOrder} />}
          {currentView === 'shopping' && <ShoppingView />}
          {currentView === 'company' && <CompanyView companies={companies} addCompany={addCompany} deleteCompany={deleteCompany} />}
        </main>
      </div>
    </div>
  );
}

// 달력 컴포넌트
function CalendarView({ orders }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  
  // 날짜별 의뢰서 그룹화
  const getOrdersForDate = (day) => {
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return orders.filter(order => order.date === dateStr || order.deliveryDate === dateStr);
  };
  
  return (
    <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold' }}>일정 관리</h2>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px' }}>◀</button>
          <span style={{ fontWeight: 'bold' }}>
            {currentMonth.getFullYear()}년 {currentMonth.getMonth() + 1}월
          </span>
          <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px' }}>▶</button>
        </div>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '1px', background: '#e5e7eb' }}>
        {days.map(day => (
          <div key={day} style={{ 
            padding: '12px', 
            textAlign: 'center', 
            background: '#f3f4f6', 
            fontWeight: 'bold' 
          }}>{day}</div>
        ))}
        
        {[...Array(firstDayOfMonth)].map((_, index) => (
          <div key={`empty-${index}`} style={{ background: 'white', padding: '12px', minHeight: '80px' }}></div>
        ))}
        
        {[...Array(daysInMonth)].map((_, index) => {
          const day = index + 1;
          const dayOrders = getOrdersForDate(day);
          
          return (
            <div key={day} style={{ 
              background: 'white', 
              padding: '12px', 
              minHeight: '80px',
              cursor: 'pointer',
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.background = '#f9fafb'}
            onMouseLeave={(e) => e.target.style.background = 'white'}>
              <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{day}</div>
              {dayOrders.map((order, idx) => (
                <div key={idx} style={{ 
                  fontSize: '11px', 
                  color: order.type === 'sent' ? '#14b8a6' : '#3b82f6', 
                  background: order.type === 'sent' ? '#e6fffa' : '#dbeafe', 
                  padding: '2px 4px', 
                  borderRadius: '4px', 
                  marginTop: '2px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}>
                  {order.patientName}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 의뢰서 작성 컴포넌트
function CreateOrderView({ companies, addOrder }) {
  const [orderData, setOrderData] = useState({
    patientName: '',
    receiverCompany: '',
    workType: '크라운',
    deliveryDate: '',
    details: ''
  });
  
  // 연결된 업체만 필터링
  const connectedCompanies = companies.filter(c => c.status === '연결됨');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!orderData.receiverCompany) {
      alert('수령 업체를 선택해주세요!');
      return;
    }
    
    addOrder(orderData);
    
    // 폼 초기화
    setOrderData({
      patientName: '',
      receiverCompany: '',
      workType: '크라운',
      deliveryDate: '',
      details: ''
    });
  };

  return (
    <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
      <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px' }}>의뢰서 작성</h2>
      
      {connectedCompanies.length === 0 && (
        <div style={{
          background: '#fef3c7',
          color: '#92400e',
          padding: '16px',
          borderRadius: '8px',
          marginBottom: '24px'
        }}>
          ⚠️ 연결된 업체가 없습니다. 먼저 업체 관리에서 업체를 추가해주세요.
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>환자명</label>
            <input
              type="text"
              required
              value={orderData.patientName}
              onChange={(e) => setOrderData({...orderData, patientName: e.target.value})}
              placeholder="환자 이름 입력"
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '16px',
                boxSizing: 'border-box'
              }}
            />
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
              수령 업체 
              <span style={{ color: '#14b8a6', marginLeft: '8px', fontSize: '14px' }}>
                ({connectedCompanies.length}개 업체 연결됨)
              </span>
            </label>
            <select
              required
              value={orderData.receiverCompany}
              onChange={(e) => setOrderData({...orderData, receiverCompany: e.target.value})}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '16px',
                boxSizing: 'border-box',
                cursor: 'pointer',
                background: connectedCompanies.length === 0 ? '#f3f4f6' : 'white'
              }}
              disabled={connectedCompanies.length === 0}
            >
              <option value="">업체를 선택하세요</option>
              {connectedCompanies.map(company => (
                <option key={company.id} value={company.name}>
                  {company.name} ({company.email})
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>작업 유형</label>
            <select
              value={orderData.workType}
              onChange={(e) => setOrderData({...orderData, workType: e.target.value})}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '16px',
                boxSizing: 'border-box',
                cursor: 'pointer'
              }}
            >
              <option>크라운</option>
              <option>브릿지</option>
              <option>인레이</option>
              <option>의치</option>
              <option>임플란트</option>
            </select>
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>납품 희망일</label>
            <input
              type="date"
              required
              value={orderData.deliveryDate}
              onChange={(e) => setOrderData({...orderData, deliveryDate: e.target.value})}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '16px',
                boxSizing: 'border-box'
              }}
            />
          </div>
        </div>
        
        <div style={{ marginTop: '24px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>상세 요청사항</label>
          <textarea
            value={orderData.details}
            onChange={(e) => setOrderData({...orderData, details: e.target.value})}
            placeholder="상세 요청사항을 입력하세요"
            rows="4"
            style={{
              width: '100%',
              padding: '12px',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '16px',
              boxSizing: 'border-box'
            }}
          />
        </div>
        
        <div style={{ marginTop: '24px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>파일 첨부</label>
          <div style={{
            border: '2px dashed #d1d5db',
            borderRadius: '8px',
            padding: '40px',
            textAlign: 'center',
            background: '#f9fafb'
          }}>
            <p>📁 X-ray, 스캔 파일 등을 업로드하세요</p>
            <p style={{ color: '#6b7280', fontSize: '14px', marginTop: '8px' }}>
              PDF, JPG, PNG, STL (최대 50MB) - 파일 업로드 기능 준비중
            </p>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '16px', marginTop: '32px' }}>
          <button
            type="button"
            style={{
              flex: 1,
              padding: '12px',
              background: '#e5e7eb',
              color: '#374151',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            임시 저장
          </button>
          <button
            type="submit"
            style={{
              flex: 1,
              padding: '12px',
              background: connectedCompanies.length > 0 ? '#14b8a6' : '#9ca3af',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: connectedCompanies.length > 0 ? 'pointer' : 'not-allowed'
            }}
            disabled={connectedCompanies.length === 0}
          >
            📤 의뢰서 발송
          </button>
        </div>
      </form>
    </div>
  );
}

// 의뢰서 목록 컴포넌트
function OrderListView({ orders, deleteOrder }) {
  const [activeTab, setActiveTab] = useState('sent');
  
  return (
    <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
      <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px' }}>의뢰서 목록</h2>
      
      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
        <button
          onClick={() => setActiveTab('sent')}
          style={{
            padding: '12px 24px',
            background: activeTab === 'sent' ? '#14b8a6' : '#e5e7eb',
            color: activeTab === 'sent' ? 'white' : '#374151',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          📤 보낸 의뢰서 ({orders.filter(o => o.type === 'sent').length})
        </button>
        <button
          onClick={() => setActiveTab('received')}
          style={{
            padding: '12px 24px',
            background: activeTab === 'received' ? '#14b8a6' : '#e5e7eb',
            color: activeTab === 'received' ? 'white' : '#374151',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          📥 받은 의뢰서 ({orders.filter(o => o.type === 'received').length})
        </button>
      </div>
      
      <div style={{ marginBottom: '24px' }}>
        <input
          type="text"
          placeholder="🔍 환자명 또는 업체명 검색..."
          style={{
            width: '100%',
            padding: '12px',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
            fontSize: '16px',
            boxSizing: 'border-box'
          }}
        />
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {orders
          .filter(order => activeTab === 'sent' ? order.type === 'sent' : order.type === 'received')
          .map(order => (
            <div key={order.id} style={{
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '4px' }}>
                  {order.patientName}
                </h3>
                <p style={{ color: '#6b7280', fontSize: '14px' }}>
                  업체: {order.receiverCompany} | 의뢰일: {order.date || order.deliveryDate}
                </p>
                <span style={{
                  display: 'inline-block',
                  marginTop: '8px',
                  padding: '4px 12px',
                  background: order.status === '완료' ? '#d1fae5' : '#fef3c7',
                  color: order.status === '완료' ? '#065f46' : '#92400e',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}>
                  {order.status}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button style={{
                  padding: '8px 16px',
                  background: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}>
                  상세보기
                </button>
                <button 
                  onClick={() => deleteOrder(order.id)}
                  style={{
                    padding: '8px 16px',
                    background: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  삭제
                </button>
              </div>
            </div>
          ))}
          
        {orders.filter(order => activeTab === 'sent' ? order.type === 'sent' : order.type === 'received').length === 0 && (
          <div style={{
            padding: '40px',
            textAlign: 'center',
            color: '#6b7280'
          }}>
            {activeTab === 'sent' ? '보낸 의뢰서가 없습니다.' : '받은 의뢰서가 없습니다.'}
          </div>
        )}
      </div>
    </div>
  );
}

// AI 치과쇼핑몰 컴포넌트
function ShoppingView() {
  const products = [
    { id: 1, name: 'CAD/CAM 블록', price: '45,000원', category: '재료' },
    { id: 2, name: '인상재 세트', price: '28,000원', category: '재료' },
    { id: 3, name: '버 세트', price: '120,000원', category: '기구' },
    { id: 4, name: '아티큘레이터', price: '85,000원', category: '기구' }
  ];
  
  return (
    <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
      <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px' }}>AI 치과쇼핑몰</h2>
      
      <div style={{
        background: 'linear-gradient(to right, #14b8a6, #3b82f6)',
        color: 'white',
        padding: '24px',
        borderRadius: '12px',
        marginBottom: '24px'
      }}>
        <h3 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '8px' }}>
          🤖 AI 추천 상품
        </h3>
        <p>귀하의 주문 패턴을 분석하여 필요한 재료를 추천해드립니다</p>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
        {products.map(product => (
          <div key={product.id} style={{
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            padding: '16px',
            transition: 'box-shadow 0.2s',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 10px 25px rgba(0,0,0,0.1)'}
          onMouseLeave={(e) => e.currentTarget.style.boxShadow = 'none'}>
            <div style={{
              height: '120px',
              background: '#f3f4f6',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '12px',
              fontSize: '48px'
            }}>
              📦
            </div>
            <h4 style={{ fontWeight: 'bold', marginBottom: '4px' }}>{product.name}</h4>
            <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '8px' }}>{product.category}</p>
            <p style={{ color: '#14b8a6', fontWeight: 'bold', fontSize: '18px', marginBottom: '12px' }}>
              {product.price}
            </p>
            <button style={{
              width: '100%',
              padding: '10px',
              background: '#14b8a6',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}>
              장바구니 담기
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// 업체 관리 컴포넌트
function CompanyView({ companies, addCompany, deleteCompany }) {
  const [newCompanyEmail, setNewCompanyEmail] = useState('');
  
  const handleAddCompany = () => {
    if (!newCompanyEmail) {
      alert('업체 이메일을 입력해주세요!');
      return;
    }
    
    if (companies.some(c => c.email === newCompanyEmail)) {
      alert('이미 등록된 이메일입니다!');
      return;
    }
    
    addCompany(newCompanyEmail);
    setNewCompanyEmail('');
  };
  
  return (
    <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
      <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px' }}>업체 관리</h2>
      
      <div style={{
        background: '#e6fffa',
        padding: '20px',
        borderRadius: '8px',
        marginBottom: '24px'
      }}>
        <h3 style={{ fontWeight: 'bold', marginBottom: '12px' }}>업체 추가</h3>
        <div style={{ display: 'flex', gap: '12px' }}>
          <input
            type="email"
            placeholder="업체 이메일 입력 (예: company@dental.com)"
            value={newCompanyEmail}
            onChange={(e) => setNewCompanyEmail(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddCompany()}
            style={{
              flex: 1,
              padding: '12px',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              fontSize: '16px'
            }}
          />
          <button 
            onClick={handleAddCompany}
            style={{
              padding: '12px 24px',
              background: '#14b8a6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontWeight: 'bold',
              cursor: 'pointer'
            }}
          >
            ➕ 추가
          </button>
        </div>
        <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '8px' }}>
          * 업체 추가 후 3초 뒤 자동으로 "연결됨" 상태로 변경됩니다 (테스트용)
        </p>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontWeight: 'bold' }}>연결된 업체 목록</h3>
          <span style={{ fontSize: '14px', color: '#6b7280' }}>
            총 {companies.length}개 업체 | 연결됨 {companies.filter(c => c.status === '연결됨').length}개
          </span>
        </div>
        
        {companies.length === 0 ? (
          <div style={{
            padding: '40px',
            textAlign: 'center',
            color: '#6b7280',
            background: '#f9fafb',
            borderRadius: '8px'
          }}>
            아직 연결된 업체가 없습니다. 위에서 업체를 추가해주세요.
          </div>
        ) : (
          companies.map(company => (
            <div key={company.id} style={{
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: company.status === '연결됨' ? 'white' : '#f9fafb'
            }}>
              <div>
                <h4 style={{ fontWeight: 'bold', marginBottom: '4px' }}>{company.name}</h4>
                <p style={{ color: '#6b7280', fontSize: '14px' }}>{company.email}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span style={{
                  color: company.status === '연결됨' ? '#10b981' : '#f59e0b',
                  fontWeight: 'bold'
                }}>
                  {company.status === '연결됨' ? '✅' : '⏳'} {company.status}
                </span>
                <button 
                  onClick={() => {
                    if (window.confirm(`${company.name}을(를) 삭제하시겠습니까?`)) {
                      deleteCompany(company.id);
                    }
                  }}
                  style={{
                    padding: '8px 16px',
                    background: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  삭제
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
