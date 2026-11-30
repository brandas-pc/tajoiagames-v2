const { wantsJson } = require('../utils/helpers');

/**
 * Exige que o usuário esteja autenticado na sessão.
 */
function requireAuth(req, res, next) {
  if (!req.session.userId) {
    if (wantsJson(req)) {
      return res.status(401).json({ error: 'Faça login para continuar.' });
    }
    req.session.flash = { type: 'warning', message: 'Faça login para acessar sua conta.' };
    return res.redirect('/login');
  }
  next();
}

/**
 * Exige que o usuário autenticado possua privilégio de administrador (adm === 1).
 */
function requireAdmin(req, res, next) {
  if (!req.session.userId || Number(req.session.adm) !== 1) {
    if (wantsJson(req)) {
      return res.status(403).json({ error: 'Acesso restrito a administradores.' });
    }
    req.session.flash = { type: 'error', message: 'Acesso restrito a administradores.' };
    return res.redirect('/admin');
  }
  next();
}

module.exports = {
  requireAuth,
  requireAdmin
};
