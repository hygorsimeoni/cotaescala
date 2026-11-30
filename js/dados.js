// Camada de dados da Cota Escala Ateliê: Firebase (Auth + Firestore) ou modo demonstração local.
import { FIREBASE_CONFIG } from './config.js?v=20261201';

export const DEMO = !FIREBASE_CONFIG.apiKey;

export const STATUS = [
  'Recebido', 'Em análise', 'Aguardando aprovação', 'Aguardando pagamento',
  'Em produção', 'Acabamento', 'Pronto', 'Enviado', 'Entregue', 'Cancelado'
];
export const STATUS_TXT = {
  'Recebido': 'Recebemos sua solicitação e vamos analisar em breve.',
  'Em análise': 'Estamos analisando as referências e calculando o valor final.',
  'Aguardando aprovação': 'Enviamos a arte ou o modelo 3D para você aprovar.',
  'Aguardando pagamento': 'Aguardando o pagamento para seguir com o seu pedido.',
  'Em produção': 'Sua peça está sendo impressa.',
  'Acabamento': 'Fase de lixamento, pintura e montagem.',
  'Pronto': 'Sua peça está pronta! Combine a retirada ou o envio pelo WhatsApp.',
  'Enviado': 'Sua peça foi enviada.',
  'Entregue': 'Pedido entregue. Obrigada pela confiança!',
  'Cancelado': 'Este pedido foi cancelado. Fale conosco em caso de dúvida.'
};
export const CAT_ENTRADA = ['Venda', 'Sinal / entrada', 'Outras entradas'];
export const CAT_SAIDA = ['Filamento e resina', 'Tintas e materiais', 'Embalagens', 'Frete', 'Energia e internet', 'Equipamentos e manutenção', 'Marketing', 'Taxas e impostos', 'Outras saídas'];

export const so4 = f => String(f || '').replace(/\D/g, '').slice(-4);
export const agora = () => new Date().toISOString();
export const novoNumero = () => {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  const r = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `CE${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}-${r}`;
};

// ---------- Firebase ----------
const V = '10.12.2', CDN = `https://www.gstatic.com/firebasejs/${V}/`;
let fbP = null;
function fb() {
  if (!fbP) fbP = Promise.all([import(CDN + 'firebase-app.js'), import(CDN + 'firebase-auth.js'), import(CDN + 'firebase-firestore.js')])
    .then(([app, A, F]) => { const a = app.initializeApp(FIREBASE_CONFIG); return { auth: A.getAuth(a), A, db: F.getFirestore(a), F }; });
  return fbP;
}

// ---------- Demonstração ----------
const mem = {};
const ler = (k, d) => { if (k in mem) return mem[k]; try { const v = JSON.parse(localStorage.getItem(k)); mem[k] = v ?? d; } catch (e) { mem[k] = d; } return mem[k]; };
const gravar = (k, v) => { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
function semente() {
  if (ler('ce-demo-ok', false)) return;
  const hoje = new Date(), dia = (n, h = 10) => { const d = new Date(hoje); d.setDate(d.getDate() - n); d.setHours(h); return d.toISOString(); };
  const ymd = n => dia(n).slice(0, 10);
  const base = (num, nome, fone, peca, status, valorF, pago, n, extra = {}) => ({
    num, rastreioId: `${num}-${so4(fone)}`, tipo: 'Pedido', criadoEm: dia(n), atualizadoEm: dia(Math.max(0, n - 2)), status,
    nome, fone, email: '', doc: '', entrega: 'Retirada no ateliê', endereco: '', pagamento: 'Pix: 50% de entrada e 50% na entrega',
    peca, tamanho: '15 × 8 cm', acabamento: 'Pintura simples', adicionais: '', qtd: 1, prazo: 'Normal (10 a 20 dias)', dataDesejada: '',
    ocasiao: 'Aniversário / festa', obs: '', arquivos: '', valorEstimado: valorF, valorFinal: valorF, valorPago: pago, previsao: ymd(-7), notas: '',
    historico: [{ status: 'Recebido', em: dia(n) }].concat(status !== 'Recebido' ? [{ status, em: dia(Math.max(0, n - 2)) }] : []), ...extra
  });
  const ped = [
    base('CE-DEMO-A1', 'Mariana Lopes', '(11) 98888-1234', 'Topo de bolo', 'Em produção', 180, 90, 6, { obs: 'Tema fundo do mar, nome Helena, 5 anos.', dataDesejada: ymd(-10) }),
    base('CE-DEMO-B2', 'Rafael Souza', '(11) 97777-4321', 'Personagem', 'Aguardando aprovação', 320, 0, 3, { acabamento: 'Pintura artística', obs: 'Miniatura do cachorro, 12 cm.' }),
    base('CE-DEMO-C3', 'Construtora Horizonte', '(11) 3333-0001', 'Maquete arquitetônica', 'Acabamento', 2400, 1200, 18, { tamanho: '60 × 40 × 20 cm (1:100)', acabamento: 'Premium', ocasiao: 'Lançamento imobiliário' }),
    base('CE-DEMO-D4', 'Patrícia Gomes', '(21) 96666-5555', 'Brinde / lembrancinha', 'Recebido', 0, 0, 0, { qtd: 60, valorEstimado: 1150, valorFinal: 0, tipo: 'Orçamento', obs: 'Chaveiros para chá de bebê.' }),
    base('CE-DEMO-E5', 'Lucas Andrade', '(11) 95555-2222', 'Miniatura decorativa', 'Entregue', 210, 210, 25)
  ];
  gravar('ce-demo-pedidos', ped);
  const r = {}; for (const p of ped) r[p.rastreioId] = { num: p.num, status: p.status, peca: p.peca, previsao: p.previsao, atualizadoEm: p.atualizadoEm, historico: p.historico };
  gravar('ce-demo-rastreio', r);
  const L = (id, tipo, n, descricao, categoria, valor, pedido = '') => ({ id, tipo, data: ymd(n), descricao, categoria, valor, pedido });
  gravar('ce-demo-lanc', [
    L('l1', 'entrada', 2, 'Sinal topo de bolo Mariana', 'Sinal / entrada', 90, 'CE-DEMO-A1'),
    L('l2', 'entrada', 12, 'Sinal maquete Horizonte', 'Sinal / entrada', 1200, 'CE-DEMO-C3'),
    L('l3', 'entrada', 20, 'Miniatura Lucas (total)', 'Venda', 210, 'CE-DEMO-E5'),
    L('l4', 'saida', 4, 'Filamento PLA 3 kg', 'Filamento e resina', 270),
    L('l5', 'saida', 8, 'Tintas acrílicas e pincéis', 'Tintas e materiais', 145),
    L('l6', 'saida', 9, 'Caixas para presente', 'Embalagens', 68),
    L('l7', 'saida', 15, 'Conta de luz (parte do ateliê)', 'Energia e internet', 120),
    L('l8', 'saida', 40, 'Resina 1 L', 'Filamento e resina', 190),
    L('l9', 'entrada', 38, 'Venda brindes empresa', 'Venda', 980)
  ]);
  gravar('ce-demo-cupons', [
    { codigo: 'BEMVINDO10', tipo: 'percentual', valor: 10, ativo: true, validade: '', usoMax: 0, usos: 3, minimo: 0, descricao: 'Primeira compra', criadoEm: dia(30) },
    { codigo: 'NATAL20', tipo: 'valor', valor: 20, ativo: true, validade: ymd(-25), usoMax: 50, usos: 12, minimo: 150, descricao: 'Campanha de Natal', criadoEm: dia(5) }
  ]);
  gravar('ce-demo-ok', true);
}

// ---------- API pública (site) ----------
export async function criarPedido(p) {
  p.rastreioId = `${p.num}-${so4(p.fone)}`;
  const r = { num: p.num, status: p.status, peca: p.peca, previsao: p.previsao || '', atualizadoEm: p.criadoEm, historico: p.historico };
  if (p.pixValor > 0) r.pixValor = p.pixValor;
  if (DEMO) {
    semente();
    gravar('ce-demo-pedidos', [p, ...ler('ce-demo-pedidos', []).filter(x => x.num !== p.num)]);
    gravar('ce-demo-rastreio', { ...ler('ce-demo-rastreio', {}), [p.rastreioId]: r });
    if (p.cupom) gravar('ce-demo-cupons', ler('ce-demo-cupons', []).map(c => c.codigo === p.cupom ? { ...c, usos: (c.usos || 0) + 1 } : c));
    return p;
  }
  const { db, F } = await fb();
  const b = F.writeBatch(db);
  b.set(F.doc(db, 'pedidos', p.num), p);
  b.set(F.doc(db, 'rastreio', p.rastreioId), r);
  if (p.cupom) b.update(F.doc(db, 'cupons', p.cupom), { usos: F.increment(1) });
  await b.commit();
  return p;
}

export async function buscarRastreio(num, final4) {
  const id = `${String(num).trim().toUpperCase()}-${so4(final4)}`;
  if (DEMO) { semente(); return ler('ce-demo-rastreio', {})[id] || null; }
  const { db, F } = await fb();
  const s = await F.getDoc(F.doc(db, 'rastreio', id));
  return s.exists() ? s.data() : null;
}

// ---------- Login ----------
const ouvintes = new Set(); let demoUser = null;
export async function aoMudarLogin(cb) {
  if (DEMO) { try { demoUser = JSON.parse(sessionStorage.getItem('ce-demo-user')); } catch (e) {} ouvintes.add(cb); cb(demoUser); return; }
  const { auth, A } = await fb(); A.onAuthStateChanged(auth, cb);
}
export async function entrar(email, senha) {
  if (DEMO) {
    if (senha !== 'demo') throw new Error('Modo demonstração: use a senha demo.');
    demoUser = { email }; try { sessionStorage.setItem('ce-demo-user', JSON.stringify(demoUser)); } catch (e) {}
    semente(); ouvintes.forEach(f => f(demoUser)); return;
  }
  const { auth, A } = await fb(); await A.signInWithEmailAndPassword(auth, email, senha);
}
export async function sair() {
  if (DEMO) { demoUser = null; try { sessionStorage.removeItem('ce-demo-user'); } catch (e) {} ouvintes.forEach(f => f(null)); return; }
  const { auth, A } = await fb(); await A.signOut(auth);
}
export async function recuperarSenha(email) {
  if (DEMO) return;
  const { auth, A } = await fb(); await A.sendPasswordResetEmail(auth, email);
}

// ---------- Administração ----------
export async function listarPedidos() {
  if (DEMO) { semente(); return [...ler('ce-demo-pedidos', [])].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm)); }
  const { db, F } = await fb();
  const s = await F.getDocs(F.query(F.collection(db, 'pedidos'), F.orderBy('criadoEm', 'desc'), F.limit(1000)));
  return s.docs.map(d => d.data());
}
export async function salvarPedido(p, novo = false) {
  p.atualizadoEm = agora();
  if (novo) { p.historico = p.historico?.length ? p.historico : [{ status: p.status, em: p.atualizadoEm }]; return criarPedidoAdmin(p); }
  const r = { num: p.num, status: p.status, peca: p.peca, previsao: p.previsao || '', atualizadoEm: p.atualizadoEm, historico: p.historico,
    pixValor: ['Entregue', 'Cancelado'].includes(p.status) ? 0 : (+p.pixValor || 0) };
  if (DEMO) {
    gravar('ce-demo-pedidos', ler('ce-demo-pedidos', []).map(x => x.num === p.num ? p : x));
    gravar('ce-demo-rastreio', { ...ler('ce-demo-rastreio', {}), [p.rastreioId]: r });
    return p;
  }
  const { db, F } = await fb();
  const b = F.writeBatch(db);
  b.set(F.doc(db, 'pedidos', p.num), p);
  b.set(F.doc(db, 'rastreio', p.rastreioId), r);
  await b.commit();
  return p;
}
async function criarPedidoAdmin(p) { return criarPedido(p); }

export async function excluirPedido(p) {
  if (DEMO) {
    gravar('ce-demo-pedidos', ler('ce-demo-pedidos', []).filter(x => x.num !== p.num));
    const r = { ...ler('ce-demo-rastreio', {}) }; delete r[p.rastreioId]; gravar('ce-demo-rastreio', r);
    return;
  }
  const { db, F } = await fb();
  const b = F.writeBatch(db);
  b.delete(F.doc(db, 'pedidos', p.num));
  if (p.rastreioId) b.delete(F.doc(db, 'rastreio', p.rastreioId));
  await b.commit();
}

export async function listarLancamentos() {
  if (DEMO) { semente(); return [...ler('ce-demo-lanc', [])].sort((a, b) => b.data.localeCompare(a.data)); }
  const { db, F } = await fb();
  const s = await F.getDocs(F.query(F.collection(db, 'lancamentos'), F.orderBy('data', 'desc'), F.limit(5000)));
  return s.docs.map(d => ({ ...d.data(), id: d.id }));
}
export async function salvarLancamento(l) {
  const id = l.id || ('L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
  const dado = { tipo: l.tipo, data: l.data, descricao: l.descricao, categoria: l.categoria, valor: +l.valor || 0, pedido: l.pedido || '', criadoEm: agora() };
  if (DEMO) { gravar('ce-demo-lanc', [{ ...dado, id }, ...ler('ce-demo-lanc', []).filter(x => x.id !== id)]); return { ...dado, id }; }
  const { db, F } = await fb();
  await F.setDoc(F.doc(db, 'lancamentos', id), dado);
  return { ...dado, id };
}
export async function excluirLancamento(id) {
  if (DEMO) { gravar('ce-demo-lanc', ler('ce-demo-lanc', []).filter(x => x.id !== id)); return; }
  const { db, F } = await fb();
  await F.deleteDoc(F.doc(db, 'lancamentos', id));
}
// ---------- Cupons ----------
export const normCupom = c => String(c || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
const hojeISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
// situação do cupom: 'ok' | 'pausado' | 'expirado' | 'esgotado'
export function situacaoCupom(c) {
  if (!c.ativo) return 'pausado';
  if (c.validade && c.validade < hojeISO()) return 'expirado';
  if (c.usoMax > 0 && (c.usos || 0) >= c.usoMax) return 'esgotado';
  return 'ok';
}
export async function buscarCupom(codigo) {
  const id = normCupom(codigo); if (!id) return null;
  if (DEMO) { semente(); return ler('ce-demo-cupons', []).find(c => c.codigo === id) || null; }
  const { db, F } = await fb();
  const s = await F.getDoc(F.doc(db, 'cupons', id));
  return s.exists() ? s.data() : null;
}
export async function listarCupons() {
  if (DEMO) { semente(); return [...ler('ce-demo-cupons', [])].sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm))); }
  const { db, F } = await fb();
  const s = await F.getDocs(F.collection(db, 'cupons'));
  return s.docs.map(d => d.data()).sort((a, b) => String(b.criadoEm).localeCompare(String(a.criadoEm)));
}
export async function salvarCupom(c) {
  const dado = { codigo: normCupom(c.codigo), tipo: c.tipo === 'valor' ? 'valor' : 'percentual', valor: +c.valor || 0, ativo: !!c.ativo,
    validade: c.validade || '', usoMax: Math.max(0, parseInt(c.usoMax) || 0), usos: Math.max(0, parseInt(c.usos) || 0), minimo: +c.minimo || 0,
    descricao: String(c.descricao || '').slice(0, 120), criadoEm: c.criadoEm || agora() };
  if (DEMO) { gravar('ce-demo-cupons', [dado, ...ler('ce-demo-cupons', []).filter(x => x.codigo !== dado.codigo)]); return dado; }
  const { db, F } = await fb();
  await F.setDoc(F.doc(db, 'cupons', dado.codigo), dado);
  return dado;
}
export async function excluirCupom(codigo) {
  if (DEMO) { gravar('ce-demo-cupons', ler('ce-demo-cupons', []).filter(x => x.codigo !== codigo)); return; }
  const { db, F } = await fb();
  await F.deleteDoc(F.doc(db, 'cupons', codigo));
}

export function zerarDemo() { for (const k of ['ce-demo-ok', 'ce-demo-pedidos', 'ce-demo-rastreio', 'ce-demo-lanc', 'ce-demo-cupons']) { delete mem[k]; try { localStorage.removeItem(k); } catch (e) {} } }
