// ===== CONFIGURAÇÃO DO FIREBASE =====
// Firebase Console > Configurações do projeto > Seus apps > App da Web > "SDK setup and configuration" > Config.
// Copie os valores para cá. Enquanto apiKey estiver vazio, o site e o painel funcionam em MODO DEMONSTRAÇÃO
// (dados de exemplo salvos só no navegador de quem está usando).
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDh5U0JMWnHHOdZmSDdMtIng1EZ3FaVv4s',
  authDomain: 'cotaescala.firebaseapp.com',
  projectId: 'cotaescala',
  storageBucket: 'cotaescala.firebasestorage.app',
  messagingSenderId: '1039827358109',
  appId: '1:1039827358109:web:4624a100b2c13da6635f74',
  measurementId: 'G-L40S13SWHV'
};

// Número do WhatsApp do ateliê (DDI + DDD + número, só dígitos)
export const WHATSAPP_ATELIE = '5511970840075';

// Dados do Pix (usados para gerar o QR Code com valor). Nome e cidade sem acento, como no cadastro do banco.
export const PIX = {
  chave: 'hygorsimeoni@gmail.com',
  nome: 'Hygor Simeoni Paulino',
  cidade: 'Sao Paulo'
};
