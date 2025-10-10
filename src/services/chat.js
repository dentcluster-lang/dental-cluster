import {
  collection,
  doc,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  getDoc,
  setDoc,
  limit
} from 'firebase/firestore';
import { db } from './firebase';

// ============ 채팅방 관리 ============

// 채팅방 생성 또는 가져오기
export const getOrCreateChatRoom = async (clinicId, labId, orderId = null) => {
  try {
    // 기존 채팅방 확인
    const q = query(
      collection(db, 'chatRooms'),
      where('participants', 'array-contains', clinicId)
    );
    
    const querySnapshot = await getDocs(q);
    let existingRoom = null;
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      if (data.participants.includes(labId)) {
        if (!orderId || data.orderId === orderId) {
          existingRoom = { id: doc.id, ...data };
        }
      }
    });
    
    if (existingRoom) {
      return existingRoom;
    }
    
    // 새 채팅방 생성
    const newRoom = {
      participants: [clinicId, labId],
      orderId: orderId,
      createdAt: serverTimestamp(),
      lastMessage: null,
      lastMessageTime: null,
      unreadCount: {
        [clinicId]: 0,
        [labId]: 0
      }
    };
    
    const docRef = await addDoc(collection(db, 'chatRooms'), newRoom);
    return { id: docRef.id, ...newRoom };
  } catch (error) {
    console.error('Error creating chat room:', error);
    return null;
  }
};

// 메시지 전송
export const sendMessage = async (roomId, senderId, message, senderName, type = 'text') => {
  try {
    // 메시지 추가
    const messageData = {
      roomId,
      senderId,
      senderName,
      message,
      type,
      createdAt: serverTimestamp(),
      read: false
    };
    
    await addDoc(collection(db, 'messages'), messageData);
    
    // 채팅방 업데이트
    const roomRef = doc(db, 'chatRooms', roomId);
    await updateDoc(roomRef, {
      lastMessage: message,
      lastMessageTime: serverTimestamp(),
      [`unreadCount.${senderId}`]: 0
    });
    
    return { success: true };
  } catch (error) {
    console.error('Error sending message:', error);
    return { success: false, error: error.message };
  }
};

// 메시지 실시간 구독
export const subscribeToMessages = (roomId, callback) => {
  const q = query(
    collection(db, 'messages'),
    where('roomId', '==', roomId),
    orderBy('createdAt', 'asc')
  );
  
  return onSnapshot(q, (querySnapshot) => {
    const messages = [];
    querySnapshot.forEach((doc) => {
      messages.push({ id: doc.id, ...doc.data() });
    });
    callback(messages);
  });
};

// 채팅방 목록 구독
export const subscribeToChatRooms = (userId, callback) => {
  const q = query(
    collection(db, 'chatRooms'),
    where('participants', 'array-contains', userId),
    orderBy('lastMessageTime', 'desc')
  );
  
  return onSnapshot(q, (querySnapshot) => {
    const rooms = [];
    querySnapshot.forEach((doc) => {
      rooms.push({ id: doc.id, ...doc.data() });
    });
    callback(rooms);
  });
};

// 읽음 표시 업데이트
export const markMessagesAsRead = async (roomId, userId) => {
  try {
    const roomRef = doc(db, 'chatRooms', roomId);
    const roomDoc = await getDoc(roomRef);
    
    if (roomDoc.exists()) {
      const otherUserId = roomDoc.data().participants.find(p => p !== userId);
      await updateDoc(roomRef, {
        [`unreadCount.${otherUserId}`]: 0
      });
    }
  } catch (error) {
    console.error('Error marking messages as read:', error);
  }
};

// ============ 알림 관리 ============

// 알림 생성
export const createNotification = async (userId, notification) => {
  try {
    const notificationData = {
      userId,
      title: notification.title,
      message: notification.message,
      type: notification.type, // 'order', 'chat', 'delivery', 'system'
      link: notification.link || null,
      read: false,
      createdAt: serverTimestamp()
    };
    
    const docRef = await addDoc(collection(db, 'notifications'), notificationData);
    return { success: true, notificationId: docRef.id };
  } catch (error) {
    console.error('Error creating notification:', error);
    return { success: false, error: error.message };
  }
};

// 알림 구독
export const subscribeToNotifications = (userId, callback) => {
  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  
  return onSnapshot(q, (querySnapshot) => {
    const notifications = [];
    querySnapshot.forEach((doc) => {
      notifications.push({ id: doc.id, ...doc.data() });
    });
    callback(notifications);
  });
};

// 알림 읽음 처리
export const markNotificationAsRead = async (notificationId) => {
  try {
    const notificationRef = doc(db, 'notifications', notificationId);
    await updateDoc(notificationRef, {
      read: true,
      readAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error marking notification as read:', error);
    return { success: false, error: error.message };
  }
};

// 모든 알림 읽음 처리
export const markAllNotificationsAsRead = async (userId) => {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      where('read', '==', false)
    );
    
    const querySnapshot = await getDocs(q);
    const updatePromises = [];
    
    querySnapshot.forEach((doc) => {
      updatePromises.push(
        updateDoc(doc.ref, {
          read: true,
          readAt: serverTimestamp()
        })
      );
    });
    
    await Promise.all(updatePromises);
    return { success: true };
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    return { success: false, error: error.message };
  }
};

export default {
  getOrCreateChatRoom,
  sendMessage,
  subscribeToMessages,
  subscribeToChatRooms,
  markMessagesAsRead,
  createNotification,
  subscribeToNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead
};
