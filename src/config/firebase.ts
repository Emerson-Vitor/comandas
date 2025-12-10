import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase Configuration
// Você precisará definir essas variáveis de ambiente ou criar um arquivo .env
// Para desenvolvimento, você pode usar valores padrão ou definir no código
declare global {
  interface Window {
    __firebase_config?: string;
    __app_id?: string;
    __initial_auth_token?: string;
  }
}

const getFirebaseConfig = () => {
  if (typeof window !== 'undefined' && window.__firebase_config) {
    return JSON.parse(window.__firebase_config);
  }
  
  // Configuração padrão para desenvolvimento
  // IMPORTANTE: Substitua pelos valores reais do seu projeto Firebase
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "your-api-key",
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "your-auth-domain",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "your-project-id",
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "your-storage-bucket",
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "your-messaging-sender-id",
    appId: import.meta.env.VITE_FIREBASE_APP_ID || "your-app-id"
  };
};

const firebaseConfig = getFirebaseConfig();
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export const appId = typeof window !== 'undefined' && window.__app_id 
  ? window.__app_id 
  : import.meta.env.VITE_APP_ID || 'default-app-id';

export const initialAuthToken = typeof window !== 'undefined' && window.__initial_auth_token
  ? window.__initial_auth_token
  : undefined;

