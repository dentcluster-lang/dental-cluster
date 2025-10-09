import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import { auth } from './firebase';

// 회원가입 (Firestore 제외 버전)
export const registerUser = async (email, password, companyName) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    console.log('회원가입 성공:', userCredential.user.email);
    return { success: true, user: userCredential.user };
  } catch (error) {
    console.error('회원가입 에러:', error);
    return { success: false, error: error.message };
  }
};

// 로그인
export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    console.log('로그인 성공:', userCredential.user.email);
    return { success: true, user: userCredential.user };
  } catch (error) {
    console.error('로그인 에러:', error);
    return { success: false, error: error.message };
  }
};

// 로그아웃
export const logoutUser = async () => {
  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
