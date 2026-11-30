const { connection } = require('../../database/database');

/**
 * GET /
 * Renderiza a vitrine principal com suporte a busca por texto, categoria e faixa de preço.
 */
async function renderHome(req, res) {
  try {
    const termoBusca = (req.query.q || '').trim().toLowerCase();
    const filtroCategoria = (req.query.categoria || '').trim().toLowerCase();
    const filtroPrecoMax = req.query.ate ? Number(req.query.ate) : null;

    const results = await connection.queryAsync('SELECT * FROM Jogos');
    const todosJogos = Array.isArray(results) ? results : [];
    let jogosFiltrados = todosJogos;

    if (termoBusca) {
      jogosFiltrados = jogosFiltrados.filter(
        (j) =>
          (j.nome && j.nome.toLowerCase().includes(termoBusca)) ||
          (j.Categorias && j.Categorias.toLowerCase().includes(termoBusca)) ||
          (j.Plataforma && j.Plataforma.toLowerCase().includes(termoBusca)) ||
          (j.desenvolvedor && j.desenvolvedor.toLowerCase().includes(termoBusca))
      );
    }

    if (filtroCategoria && filtroCategoria !== 'todos') {
      jogosFiltrados = jogosFiltrados.filter(
        (j) =>
          (j.Categorias && j.Categorias.toLowerCase().includes(filtroCategoria)) ||
          (j.Plataforma && j.Plataforma.toLowerCase().includes(filtroCategoria)) ||
          (j.Modo_de_jogo && j.Modo_de_jogo.toLowerCase().includes(filtroCategoria))
      );
    }

    if (filtroPrecoMax && !Number.isNaN(filtroPrecoMax)) {
      jogosFiltrados = jogosFiltrados.filter((j) => Number(j.preco) <= filtroPrecoMax);
    }

    const maisVendidos = todosJogos.slice(0, 6);

    return res.render('index.ejs', {
      conteudo: 'inicial',
      jogos: jogosFiltrados,
      maisVendidos,
      todosJogosCount: todosJogos.length,
      filtroAtivo:
        termoBusca || filtroCategoria || (filtroPrecoMax ? `Até R$ ${filtroPrecoMax}` : '')
    });
  } catch (err) {
    console.error('Erro ao carregar catálogo de jogos:', err);
    return res.status(500).send('Erro ao carregar catálogo de jogos.');
  }
}

/**
 * GET /single-product/:nomeJogo
 * Exibe a página detalhada de um jogo, suas fotos, requisitos e avaliações.
 */
async function renderSingleProduct(req, res) {
  try {
    const nomeJogo = req.params.nomeJogo;
    const gameResults = await connection.queryAsync('SELECT * FROM Jogos WHERE nome = ?', [
      nomeJogo
    ]);

    if (!gameResults || gameResults.length === 0) {
      req.session.flash = { type: 'error', message: 'Jogo não encontrado no catálogo.' };
      return res.redirect('/');
    }

    const jogo = gameResults[0];

    const reviewSql = `
      SELECT r.id_review, r.id_jogo, r.id_usuario, r.rating, r.comentario, r.data_review, u.nomeUsuario
      FROM Reviews r
      LEFT JOIN Usuarios u ON r.id_usuario = u.id_usuario
      WHERE r.id_jogo = ?
      ORDER BY r.id_review DESC
    `;

    const reviewsResults = await connection.queryAsync(reviewSql, [jogo.id_jogo]);
    const reviews = Array.isArray(reviewsResults) ? reviewsResults : [];
    const mediaRating = reviews.length
      ? (reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / reviews.length).toFixed(1)
      : '5.0';

    const allGames = await connection.queryAsync('SELECT * FROM Jogos');
    const relacionados = Array.isArray(allGames)
      ? allGames.filter((g) => Number(g.id_jogo) !== Number(jogo.id_jogo)).slice(0, 4)
      : [];

    return res.render('index.ejs', {
      conteudo: 'single-product',
      jogo,
      reviews,
      mediaRating,
      relacionados,
      req
    });
  } catch (err) {
    console.error('Erro ao carregar página do jogo:', err);
    req.session.flash = { type: 'error', message: 'Não foi possível exibir o jogo solicitado.' };
    return res.redirect('/');
  }
}

/**
 * POST /single-product/avaliar
 * Registra uma nova avaliação com nota (1 a 5 estrelas) e comentário para o jogo.
 */
async function addReview(req, res) {
  const comentario = (req.body.comentario || '').trim();
  const id_usuario = req.session.userId;
  const id_jogo = Number(req.body.id_jogo);
  const nome = req.body.nome || '';
  const rating = Math.min(5, Math.max(1, Number(req.body.rating || 5)));

  if (!comentario) {
    req.session.flash = {
      type: 'warning',
      message: 'Escreva um comentário para enviar sua avaliação.'
    };
    return res.redirect(`/single-product/${encodeURIComponent(nome)}`);
  }

  try {
    await connection.queryAsync(
      'INSERT INTO Reviews(id_jogo, id_usuario, rating, comentario) VALUES(?, ?, ?, ?)',
      [id_jogo, id_usuario, rating, comentario]
    );
    req.session.flash = { type: 'success', message: 'Sua avaliação foi publicada com sucesso!' };
  } catch (err) {
    console.error('Falha ao adicionar a review:', err);
    req.session.flash = { type: 'error', message: 'Erro ao salvar sua avaliação.' };
  }

  return res.redirect(`/single-product/${encodeURIComponent(nome)}`);
}

module.exports = {
  renderHome,
  renderSingleProduct,
  addReview
};
