const express = require('express');
const session = require('express-session');
const path = require('path');

const env = require('./src/config/env');
const { connection } = require('./database/database');
const { attachViewLocals } = require('./src/middlewares/viewLocals');
const routes = require('./src/routes');

const app = express();

// Configuração do motor de templates EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Arquivos estáticos e parsers de corpo de requisição
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Configuração de sessão HTTP
app.use(
  session({
    secret: env.sessionSecret,
    resave: false,
    saveUninitialized: true,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 // 24 horas
    }
  })
);

// Inicialização do banco de dados (MySQL ou Store embarcado)
connection.connect((err) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados:', err);
    return;
  }
  console.log('Banco de dados TaJoia Games inicializado com sucesso!');
});

// Middleware global que injeta estado de sessão, carrinho e helpers nas views
app.use(attachViewLocals);

// Rotas da aplicação (Catálogo, Autenticação, Carrinho e Administração)
app.use(routes);

// Tratamento global de erros
app.use((err, req, res, next) => {
  console.error('Erro não tratado na aplicação:', err.message);
  req.session.flash = {
    type: 'error',
    message: err.message || 'Ocorreu um erro inesperado.'
  };
  res.redirect(req.get('Referer') || '/');
});

if (require.main === module) {
  app.listen(env.port, () => {
    console.log(`Servidor TaJoia Games funcionando em http://localhost:${env.port}`);
  });
}

module.exports = app;
