import {
  collection,
  doc,
  // setDoc, //사용하지 않음
  // getDoc, //사용하지 않음
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  addDoc
} from 'firebase/firestore';
import { db } from './firebase';

// ============ 업체 관리 ============

// 업체 추가
export const addCompany = async (companyData) => {
  try {
    const docRef = await addDoc(collection(db, 'companies'), {
      ...companyData,
      createdAt: serverTimestamp(),
      status: '대기중'
    });
    console.log('업체 추가 성공:', docRef.id);
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('업체 추가 실패:', error);
    return { success: false, error: error.message };
  }
};

// 업체 목록 가져오기
export const getCompanies = async (userId) => {
  try {
    const q = query(
      collection(db, 'companies'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    const companies = [];
    querySnapshot.forEach((doc) => {
      companies.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, companies };
  } catch (error) {
    console.error('업체 목록 가져오기 실패:', error);
    // orderBy 에러 시 인덱스 없이 다시 시도
    try {
      const q = query(
        collection(db, 'companies'),
        where('userId', '==', userId)
      );
      const querySnapshot = await getDocs(q);
      const companies = [];
      querySnapshot.forEach((doc) => {
        companies.push({ id: doc.id, ...doc.data() });
      });
      return { success: true, companies };
    } catch (error2) {
      return { success: false, error: error2.message, companies: [] };
    }
  }
};

// 업체 삭제
export const deleteCompany = async (companyId) => {
  try {
    await deleteDoc(doc(db, 'companies', companyId));
    console.log('업체 삭제 성공');
    return { success: true };
  } catch (error) {
    console.error('업체 삭제 실패:', error);
    return { success: false, error: error.message };
  }
};

// 업체 상태 업데이트
export const updateCompanyStatus = async (companyId, status) => {
  try {
    await updateDoc(doc(db, 'companies', companyId), {
      status: status,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('업체 상태 업데이트 실패:', error);
    return { success: false, error: error.message };
  }
};

// ============ 의뢰서 관리 ============

// 의뢰서 추가
export const addOrder = async (orderData) => {
  try {
    const docRef = await addDoc(collection(db, 'orders'), {
      ...orderData,
      createdAt: serverTimestamp(),
      status: '진행중'
    });
    console.log('의뢰서 추가 성공:', docRef.id);
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('의뢰서 추가 실패:', error);
    return { success: false, error: error.message };
  }
};

// 의뢰서 목록 가져오기
export const getOrders = async (userId) => {
  try {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    const orders = [];
    querySnapshot.forEach((doc) => {
      orders.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, orders };
  } catch (error) {
    console.error('의뢰서 목록 가져오기 실패:', error);
    // orderBy 에러 시 인덱스 없이 다시 시도
    try {
      const q = query(
        collection(db, 'orders'),
        where('userId', '==', userId)
      );
      const querySnapshot = await getDocs(q);
      const orders = [];
      querySnapshot.forEach((doc) => {
        orders.push({ id: doc.id, ...doc.data() });
      });
      return { success: true, orders };
    } catch (error2) {
      return { success: false, error: error2.message, orders: [] };
    }
  }
};

// 의뢰서 삭제
export const deleteOrder = async (orderId) => {
  try {
    await deleteDoc(doc(db, 'orders', orderId));
    console.log('의뢰서 삭제 성공');
    return { success: true };
  } catch (error) {
    console.error('의뢰서 삭제 실패:', error);
    return { success: false, error: error.message };
  }
};

// ============ 실시간 업데이트 ============

// 업체 실시간 리스너
export const subscribeToCompanies = (userId, callback) => {
  const q = query(
    collection(db, 'companies'),
    where('userId', '==', userId)
  );
  
  return onSnapshot(q, (querySnapshot) => {
    const companies = [];
    querySnapshot.forEach((doc) => {
      companies.push({ id: doc.id, ...doc.data() });
    });
    callback(companies);
  }, (error) => {
    console.error('업체 실시간 업데이트 에러:', error);
    callback([]);
  });
};

// 의뢰서 실시간 리스너
export const subscribeToOrders = (userId, callback) => {
  const q = query(
    collection(db, 'orders'),
    where('userId', '==', userId)
  );
  
  return onSnapshot(q, (querySnapshot) => {
    const orders = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      orders.push({ 
        id: doc.id, 
        ...data,
        // Firestore Timestamp를 일반 날짜 문자열로 변환
        date: data.deliveryDate || data.date || new Date().toISOString().split('T')[0]
      });
    });
    callback(orders);
  }, (error) => {
    console.error('의뢰서 실시간 업데이트 에러:', error);
    callback([]);
  });
};
