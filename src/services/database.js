import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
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

// 기공소 정보 가져오기
export const getLabInfo = async (labId) => {
  try {
    const docRef = doc(db, 'labs', labId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { success: true, data: docSnap.data() };
    }
    return { success: false, error: 'Lab not found' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// 환자 정보 검색
export const searchPatient = async (searchTerm) => {
  try {
    const q = query(
      collection(db, 'patients'),
      where('name', '>=', searchTerm),
      where('name', '<=', searchTerm + '\uf8ff')
    );
    const querySnapshot = await getDocs(q);
    const patients = [];
    querySnapshot.forEach((doc) => {
      patients.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, patients };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// 기공 의뢰서 생성
export const createLabOrder = async (orderData) => {
  try {
    const ordersRef = collection(db, 'labOrders');
    const docRef = await addDoc(ordersRef, {
      ...orderData,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return { success: true, orderId: docRef.id };
  } catch (error) {
    console.error('Error creating lab order:', error);
    return { success: false, error: error.message };
  }
};

// 기공소 목록 조회
export const getLabs = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'labs'));
    const labs = [];
    querySnapshot.forEach((doc) => {
      labs.push({ id: doc.id, ...doc.data() });
    });
    return { success: true, labs };
  } catch (error) {
    console.error('Error getting labs:', error);
    return { success: false, error: error.message };
  }
};

// 의뢰서 실시간 구독
export const subscribeToLabOrders = (callback, clinicId = null) => {
  let q = collection(db, 'labOrders');
  
  if (clinicId) {
    q = query(q, where('clinicId', '==', clinicId), orderBy('createdAt', 'desc'));
  } else {
    q = query(q, orderBy('createdAt', 'desc'));
  }
  
  return onSnapshot(q, (querySnapshot) => {
    const orders = [];
    querySnapshot.forEach((doc) => {
      orders.push({ id: doc.id, ...doc.data() });
    });
    callback(orders);
  });
};

// 월별 거래명세서 생성
export const generateMonthlyStatement = async (clinicId, labId, year, month) => {
  try {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);
    
    const q = query(
      collection(db, 'labOrders'),
      where('clinicId', '==', clinicId),
      where('labId', '==', labId),
      where('createdAt', '>=', startDate),
      where('createdAt', '<=', endDate),
      where('status', '==', 'completed')
    );
    
    const querySnapshot = await getDocs(q);
    const orders = [];
    let totalAmount = 0;
    
    querySnapshot.forEach((doc) => {
      const orderData = doc.data();
      orders.push({ id: doc.id, ...orderData });
      totalAmount += orderData.amount || 0;
    });
    
    const statement = {
      clinicId,
      labId,
      year,
      month,
      orders,
      totalAmount,
      createdAt: serverTimestamp()
    };
    
    const statementsRef = collection(db, 'statements');
    const docRef = await addDoc(statementsRef, statement);
    
    return { success: true, statementId: docRef.id, statement };
  } catch (error) {
    console.error('Error generating statement:', error);
    return { success: false, error: error.message };
  }
};

export default {
  getLabInfo,
  searchPatient,
  createLabOrder,
  getLabs,
  subscribeToLabOrders,
  generateMonthlyStatement
};

// 주문 상태 업데이트
export const updateOrderStatus = async (orderId, newStatus) => {
  try {
    const orderRef = doc(db, 'labOrders', orderId);
    await updateDoc(orderRef, {
      status: newStatus,
      [`${newStatus}At`]: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error updating order status:', error);
    return { success: false, error: error.message };
  }
};
