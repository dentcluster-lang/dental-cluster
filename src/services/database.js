import {
  collection,
  doc,
  // setDoc,
  // getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  addDoc,
  limit,
  startAfter
} from 'firebase/firestore';
import { db } from './firebase';

// ============ 사용자 관리 ============
export const createUser = async (userId, userData) => {
  try {
    const userRef = doc(db, 'users', userId);
    await addDoc(userRef, {
      ...userData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return { success: true, userId };
  } catch (error) {
    console.error('Error creating user:', error);
    return { success: false, error: error.message };
  }
};

// ============ 기공 의뢰서 관리 ============

// 의뢰서 생성
export const createLabOrder = async (orderData) => {
  try {
    const ordersRef = collection(db, 'labOrders');
    const docRef = await addDoc(ordersRef, {
      ...orderData,
      status: 'pending', // pending, accepted, inProgress, completed, cancelled
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return { success: true, orderId: docRef.id };
  } catch (error) {
    console.error('Error creating lab order:', error);
    return { success: false, error: error.message };
  }
};

// 의뢰서 목록 조회
export const getLabOrders = async (clinicId = null, labId = null, statusFilter = null) => {
  try {
    let q = collection(db, 'labOrders');
    const constraints = [];
    
    if (clinicId) {
      constraints.push(where('clinicId', '==', clinicId));
    }
    if (labId) {
      constraints.push(where('labId', '==', labId));
    }
    if (statusFilter) {
      constraints.push(where('status', '==', statusFilter));
    }
    constraints.push(orderBy('createdAt', 'desc'));
    
    q = query(q, ...constraints);
    const querySnapshot = await getDocs(q);
    
    const orders = [];
    querySnapshot.forEach((doc) => {
      orders.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, orders };
  } catch (error) {
    console.error('Error getting lab orders:', error);
    return { success: false, error: error.message };
  }
};

// 의뢰서 상태 업데이트
export const updateOrderStatus = async (orderId, status, note = '') => {
  try {
    const orderRef = doc(db, 'labOrders', orderId);
    await updateDoc(orderRef, {
      status,
      statusNote: note,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error updating order status:', error);
    return { success: false, error: error.message };
  }
};

// 의뢰서 삭제
export const deleteLabOrder = async (orderId) => {
  try {
    await deleteDoc(doc(db, 'labOrders', orderId));
    return { success: true };
  } catch (error) {
    console.error('Error deleting lab order:', error);
    return { success: false, error: error.message };
  }
};

// 실시간 의뢰서 구독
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

// ============ 거래명세서 관리 ============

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

// ============ 기공소 관리 ============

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

// 기공소 등록
export const registerLab = async (labData) => {
  try {
    const labsRef = collection(db, 'labs');
    const docRef = await addDoc(labsRef, {
      ...labData,
      rating: 0,
      reviewCount: 0,
      verified: false,
      createdAt: serverTimestamp()
    });
    return { success: true, labId: docRef.id };
  } catch (error) {
    console.error('Error registering lab:', error);
    return { success: false, error: error.message };
  }
};

export default {
  createLabOrder,
  getLabOrders,
  updateOrderStatus,
  deleteLabOrder,
  subscribeToLabOrders,
  generateMonthlyStatement,
  getLabs,
  registerLab
};
