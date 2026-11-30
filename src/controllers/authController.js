const { connection } = require('../../database/database');
const { hashPassword, verifyPassword } = require('../utils/helpers');

/**
 * GET /login
 */
function renderLogin(req, res) {
  if (req.session.userId) {
    return res.redirect(Number(req.session.adm) === 1 ? '/admin' : '/painel-cliente');
  }
  return res.render('login.ejs');
}

/**
 * GET /painel-cliente
 */
function renderClientPanel(req, res) {
  return res.render('painel-cliente.ejs');
}

/**
 * POST /logar
 */
async function loginUser(req, res) {
  const email = (req.body.email || '').trim();
  const senha = req.body.senha || '';

  if (!email || !senha) {
    req.session.flash = { type: 'warning', message: 'Preencha seu e-mail e senha.' };
    return res.redirect('/login');
  }

  try {
    const results = await connection.queryAsync(
      'SELECT id_usuario, nomeUsuario, email, senha, administrador FROM Usuarios WHERE email = ?',
      [email]
    );

    const user = results && results[0];
    if (!user || !verifyPassword(senha, user.senha)) {
      req.session.flash = { type: 'error', message: 'E-mail ou senha incorretos.' };
      return res.redirect('/login');
    }

    req.session.userId = user.id_usuario;
    req.session.userName = user.nomeUsuario;
    req.session.userEmail = user.email;
    req.session.adm = Number(user.administrador);

    // Migra itens do carrinho de visitante para a conta do usuário autenticado
    if (Array.isArray(req.session.guestCart) && req.session.guestCart.length > 0) {
      for (const item of req.session.guestCart) {
        await connection.queryAsync(
          'INSERT INTO itens_carrinho(id_item, id_carrinho) VALUES(?, ?)',
          [item.id_item, user.id_usuario]
        );
      }
      req.session.guestCart = [];
    }

    req.session.flash = {
      type: 'success',
      message: `Bem-vindo(a) de volta, ${user.nomeUsuario}!`
    };

    return res.redirect(req.session.adm === 1 ? '/admin' : '/painel-cliente');
  } catch (err) {
    console.error('Erro ao realizar login:', err);
    req.session.flash = { type: 'error', message: 'Erro interno ao processar login.' };
    return res.redirect('/login');
  }
}

/**
 * POST /cadastrar
 */
async function registerUser(req, res) {
  const nome = (req.body.nome || req.body.nomeUsuario || '').trim() || 'Novo Jogador';
  const email = (req.body.email || '').trim().toLowerCase();
  const senha = req.body.senha || '';
  const confirmarSenha = req.body.confirmarSenha || senha;

  if (!email || !senha) {
    req.session.flash = { type: 'warning', message: 'Preencha todos os campos obrigatórios.' };
    return res.redirect('/login');
  }

  if (senha.length < 4) {
    req.session.flash = { type: 'warning', message: 'A senha deve ter pelo menos 4 caracteres.' };
    return res.redirect('/login');
  }

  if (senha !== confirmarSenha) {
    req.session.flash = { type: 'error', message: 'As senhas digitadas não coincidem.' };
    return res.redirect('/login');
  }

  try {
    const existing = await connection.queryAsync(
      'SELECT id_usuario FROM Usuarios WHERE email = ?',
      [email]
    );

    if (existing && existing.length > 0) {
      req.session.flash = {
        type: 'warning',
        message: 'Este e-mail já está cadastrado. Faça login!'
      };
      return res.redirect('/login');
    }

    const senhaHash = hashPassword(senha);
    const result = await connection.queryAsync(
      'INSERT INTO Usuarios (nomeUsuario, email, senha, administrador) VALUES (?, ?, ?, 0)',
      [nome, email, senhaHash]
    );

    req.session.userId = result.insertId;
    req.session.userName = nome;
    req.session.userEmail = email;
    req.session.adm = 0;

    req.session.flash = {
      type: 'success',
      message: `Conta criada com sucesso! Bem-vindo(a) à TaJoia Games, ${nome}!`
    };
    return res.redirect('/painel-cliente');
  } catch (err) {
    console.error('Erro ao cadastrar usuário:', err);
    req.session.flash = { type: 'error', message: 'Não foi possível concluir o cadastro.' };
    return res.redirect('/login');
  }
}

/**
 * GET /logout
 */
function logoutUser(req, res) {
  req.session.destroy(() => {
    res.redirect('/');
  });
}

/**
 * POST /logar/mostrar-pedidos
 */
async function listClientOrders(req, res) {
  try {
    const id_usuario = Number(req.session.userId);
    const results = await connection.queryAsync('CALL procedure_pedidos_cliente(?)', [id_usuario]);
    return res.json({ pedidos: results[0] || [] });
  } catch (err) {
    console.error('Erro ao buscar pedidos do cliente:', err);
    return res.status(500).json({ error: 'Erro ao buscar pedidos' });
  }
}

module.exports = {
  renderLogin,
  renderClientPanel,
  loginUser,
  registerUser,
  logoutUser,
  listClientOrders
};
