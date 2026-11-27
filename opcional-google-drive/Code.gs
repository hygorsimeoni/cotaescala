/**
 * Cota Escala Ateliê — recebe orçamentos/pedidos do aplicativo e salva no Google Drive.
 * Cada pedido vira uma pasta "CEXXXXX - Nome da cliente" com o resumo e os arquivos enviados.
 * Opcional: registra cada pedido numa planilha Google.
 */

// ===== CONFIGURAÇÃO =====
const PASTA_ID = 'COLE_AQUI_O_ID_DA_PASTA';   // pasta do Drive onde os pedidos serão guardados
const PLANILHA_ID = '';                         // opcional: ID de uma planilha Google para registrar os pedidos
const EXT_OK = ['stl', 'skp', 'jpg', 'jpeg', 'png'];
const MAX_MB = 35;                              // tamanho máximo por arquivo
// ========================

function doGet() {
  return json({ ok: true, msg: 'Cota Escala Ateliê: recebimento de pedidos ativo.' });
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const raiz = DriveApp.getFolderById(PASTA_ID);

    if (d.acao === 'pedido') {
      const nomePasta = (limpa(d.num) + ' - ' + limpa(d.cliente)).slice(0, 90);
      const it = raiz.getFoldersByName(nomePasta);
      const pasta = it.hasNext() ? it.next() : raiz.createFolder(nomePasta);
      const nomeResumo = limpa(d.num) + ' - resumo.txt';
      const fr = pasta.getFilesByName(nomeResumo);
      if (fr.hasNext()) fr.next().setContent(String(d.resumo || ''));
      else pasta.createFile(nomeResumo, String(d.resumo || ''), MimeType.PLAIN_TEXT);
      registra(d.dados || {}, pasta.getUrl());
      return json({ ok: true, pasta: pasta.getId(), url: pasta.getUrl() });
    }

    if (d.acao === 'arquivo') {
      const nome = limpa(d.nome);
      const ext = nome.split('.').pop().toLowerCase();
      if (EXT_OK.indexOf(ext) < 0) return json({ ok: false, erro: 'Tipo de arquivo não aceito' });
      const bytes = Utilities.base64Decode(String(d.base64 || ''));
      if (bytes.length > MAX_MB * 1048576) return json({ ok: false, erro: 'Arquivo acima de ' + MAX_MB + ' MB' });
      const pasta = DriveApp.getFolderById(String(d.pasta));
      if (pasta.getParents().next().getId() !== PASTA_ID) return json({ ok: false, erro: 'Pasta inválida' });
      const mime = { stl: 'model/stl', skp: 'application/octet-stream', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png' }[ext];
      pasta.createFile(Utilities.newBlob(bytes, mime, nome));
      return json({ ok: true });
    }

    return json({ ok: false, erro: 'Ação desconhecida' });
  } catch (err) {
    return json({ ok: false, erro: String(err) });
  }
}

function registra(d, url) {
  if (!PLANILHA_ID) return;
  const aba = SpreadsheetApp.openById(PLANILHA_ID).getSheets()[0];
  const cols = ['Recebido em', 'Número', 'Tipo', 'Cliente', 'WhatsApp', 'E-mail', 'Peça', 'Tamanho', 'Acabamento', 'Adicionais', 'Quantidade', 'Prazo', 'Data desejada', 'Valor estimado', 'Pasta no Drive'];
  if (aba.getLastRow() === 0) aba.appendRow(cols);
  aba.appendRow([new Date(), d.num, d.tipo, d.cliente, d.fone, d.email, d.peca, d.tamanho, d.acabamento, d.adicionais, d.qtd, d.prazo, d.data, d.total, url]);
}

function limpa(s) {
  return String(s || '').replace(/[\\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) || 'sem nome';
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
