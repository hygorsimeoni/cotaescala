// Dados do ateliê exibidos no rodapé e nas páginas legais + aviso de armazenamento local.
// PREENCHA os campos vazios. Campos vazios não aparecem no site.
const EMPRESA = {
  marca: 'Cota & Escala Ateliê',
  razao: '',        // nome empresarial (ex.: razão social do MEI) ou nome completo do responsável
  doc: '',          // CNPJ (ou CPF, se ainda não houver CNPJ). Exigido pelo Decreto 7.962/2013, art. 2º
  endereco: '',     // endereço físico. Exigido pelo Decreto 7.962/2013, art. 2º
  email: '',        // e-mail de atendimento e de privacidade
  whatsapp: '(11) 97084-0075',
  cidade: 'São Paulo, SP',
  site: 'https://cotaescala.com.br'
};

(function () {
  const v = k => EMPRESA[k] || '';
  for (const el of document.querySelectorAll('[data-emp]')) {
    const k = el.dataset.emp;
    if (v(k)) {
      if (k === 'email' && el.tagName === 'A') el.href = 'mailto:' + v(k);
      el.textContent = v(k);
    }
  }
  for (const el of document.querySelectorAll('[data-emp-line]')) {
    if (!v(el.dataset.empLine)) el.remove();
  }

  // Aviso de armazenamento local. O site não usa cookies de publicidade nem de análise;
  // só guarda no navegador o rascunho do orçamento e o número do último pedido.
  let visto = false;
  try { visto = localStorage.getItem('ce-aviso') === '1'; } catch (e) { visto = true; }
  if (visto) return;
  const base = document.currentScript && document.currentScript.dataset.base || '';
  const bar = document.createElement('div');
  bar.className = 'aviso-ck';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Aviso sobre cookies e armazenamento');
  bar.innerHTML = '<p>Este site não usa cookies de publicidade nem de rastreamento. Guardamos no seu navegador apenas o rascunho do orçamento e o número do seu último pedido, para você não perder o que preencheu. <a href="' + base + 'cookies.html">Saiba mais</a>.</p><button type="button">Entendi</button>';
  bar.querySelector('button').addEventListener('click', () => {
    try { localStorage.setItem('ce-aviso', '1'); } catch (e) {}
    bar.remove();
  });
  const st = document.createElement('style');
  st.textContent = '.aviso-ck{position:fixed;left:16px;right:16px;bottom:16px;z-index:50;max-width:720px;margin:0 auto;display:flex;gap:16px;align-items:center;background:#1d1a17;color:#fff7ea;border-radius:20px;border:2px solid #fff7ea;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.25);font:14px/1.5 Archivo,system-ui,sans-serif}.aviso-ck p{margin:0;flex:1}.aviso-ck a{color:#ffb18f}.aviso-ck button{flex:none;min-height:44px;padding:0 18px;border-radius:999px;border:2px solid #fff7ea;background:#ff6b3d;color:#1d1a17;font:800 15px Archivo,system-ui,sans-serif;cursor:pointer}.aviso-ck button:focus-visible,.aviso-ck a:focus-visible{outline:3px solid #ff7a45;outline-offset:2px}@media(max-width:560px){.aviso-ck{flex-direction:column;align-items:stretch}}';
  document.head.appendChild(st);
  document.body.appendChild(bar);
})();
