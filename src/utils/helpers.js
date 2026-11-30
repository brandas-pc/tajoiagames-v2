const crypto = require('crypto');

/**
 * Gera hash SHA-256 determinístico para senhas.
 */
function hashPassword(password) {
  return crypto.createHash('sha256').update(String(password)).digest('hex');
}

/**
 * Verifica se a senha em texto puro corresponde ao hash (ou texto legado).
 */
function verifyPassword(plainPassword, storedPassword) {
  if (!plainPassword || !storedPassword) return false;
  const hashed = hashPassword(plainPassword);
  return storedPassword === hashed || storedPassword === plainPassword;
}

/**
 * Gera uma chave de ativação digital no padrão TJGM-XXXX-XXXX-XXXX.
 */
function generateActivationKey(gameName) {
  const prefix = String(gameName || 'GAME')
    .replace(/[^A-Za-z0-9]/g, '')
    .toUpperCase()
    .slice(0, 4)
    .padEnd(4, 'X');
  const block = () => Math.random().toString(36).substring(2, 6).toUpperCase();
  return `TJGM-${prefix}-${block()}-${block()}`;
}

/**
 * Mapeia a string de plataformas de um jogo para classes CSS de filtro do Isotope.
 */
function getPlatformClasses(plataformaStr = '') {
  const s = String(plataformaStr).toLowerCase();
  const classes = [];
  if (s.includes('pc') || s.includes('steam') || s.includes('windows')) classes.push('pc');
  if (s.includes('xbox') || s.includes('x-box')) classes.push('xbox');
  if (s.includes('play') || s.includes('ps4') || s.includes('ps5')) classes.push('play');
  if (s.includes('nintendo') || s.includes('switch')) classes.push('nin');
  return classes.length ? classes.join(' ') : 'pc';
}

/**
 * Formata um valor numérico como moeda BRL (ex: "148,99").
 */
function formatCurrency(value) {
  return Number(value || 0).toFixed(2).replace('.', ',');
}

/**
 * Formata a data/hora atual no padrão DD/MM/YYYY HH:mm.
 */
function formatDateTimeNow() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(
    now.getHours()
  )}:${pad(now.getMinutes())}`;
}

/**
 * Verifica se a requisição espera retorno em JSON (AJAX / Fetch).
 */
function wantsJson(req) {
  return Boolean(
    req.xhr ||
      (req.headers.accept && req.headers.accept.includes('application/json')) ||
      (req.headers['content-type'] && req.headers['content-type'].includes('application/json'))
  );
}

module.exports = {
  hashPassword,
  verifyPassword,
  generateActivationKey,
  getPlatformClasses,
  formatCurrency,
  formatDateTimeNow,
  wantsJson
};
