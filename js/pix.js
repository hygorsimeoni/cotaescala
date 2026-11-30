// Gerador de Pix (BR Code estático do Banco Central) com QR Code — Cota Escala Ateliê
import { PIX } from './config.js?v=20261201';
import { qrSVG } from './qr.js';

const semAcento = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\x20-\x7E]/g, '');
const campo = (id, valor) => { const v = String(valor); return id + String(v.length).padStart(2, '0') + v; };

export function crc16(txt) {
  let crc = 0xFFFF;
  for (let i = 0; i < txt.length; i++) {
    crc ^= txt.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

// valor em reais (número); txid = número do pedido (só letras e números, até 25)
export function codigoPix({ valor, txid = '', descricao = '', chave = PIX.chave, nome = PIX.nome, cidade = PIX.cidade } = {}) {
  const desc = semAcento(descricao).slice(0, 40).trim();
  const conta = campo('00', 'br.gov.bcb.pix') + campo('01', String(chave).trim()) + (desc ? campo('02', desc) : '');
  const id = (semAcento(txid).replace(/[^A-Za-z0-9]/g, '').slice(0, 25)) || '***';
  let p = campo('00', '01')
    + campo('26', conta)
    + campo('52', '0000')
    + campo('53', '986')
    + (valor > 0 ? campo('54', (Math.round(valor * 100) / 100).toFixed(2)) : '')
    + campo('58', 'BR')
    + campo('59', semAcento(nome).toUpperCase().slice(0, 25))
    + campo('60', semAcento(cidade).toUpperCase().slice(0, 15))
    + campo('62', campo('05', id))
    + '6304';
  return p + crc16(p);
}

export const qrPix = codigo => qrSVG(codigo, { margem: 3 });
export const pixConfigurado = () => !!(PIX && PIX.chave);
