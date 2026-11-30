/**
 * Script do Painel Administrativo - TaJoia Games
 * Gerencia abas de catálogo, clientes, relatórios de pedidos e CRUD de jogos.
 */
(function () {
  'use strict';

  var SECTIONS = [
    'catalogo-container',
    'usuarios-container',
    'pedidos-container',
    'delete-container',
    'create-container',
    'edit-container'
  ];

  function formatBRL(val) {
    return Number(val || 0).toFixed(2).replace('.', ',');
  }

  function showSection(targetId) {
    SECTIONS.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) {
        el.style.display = id === targetId ? 'block' : 'none';
      }
    });
  }

  function carregarJogoParaEdicao(id) {
    if (!id) return;
    fetch('/painel-adm/buscar-jogo/' + id)
      .then(function (res) {
        if (!res.ok) throw new Error('Jogo não encontrado');
        return res.json();
      })
      .then(function (jogo) {
        showSection('edit-container');
        document.getElementById('idBuscaAlterar').value = jogo.id_jogo;
        document.getElementById('idJogoAlterar').value = jogo.id_jogo;
        document.getElementById('nomeJogoAlterar').value = jogo.nome || '';
        document.getElementById('desenvolvedoraAlterar').value = jogo.desenvolvedor || '';
        document.getElementById('editoraAlterar').value = jogo.editora || '';
        document.getElementById('dataLancamentoAlterar').value = (
          jogo.data_lancamento || ''
        ).slice(0, 10);
        document.getElementById('precoAlterar').value = jogo.preco || '';
        document.getElementById('categoriasAlterar').value = jogo.Categorias || '';
        document.getElementById('plataformasAlterar').value = jogo.Plataforma || '';
        document.getElementById('modoDeJogoAlterar').value = jogo.Modo_de_jogo || '';
        document.getElementById('idiomasAlterar').value = jogo.Idioma || '';
        document.getElementById('sobreAlterar').value = jogo.Sobre || '';
        document.getElementById('requisitosAlterar').value = jogo.Requisitos_de_Sistema || '';
        document.getElementById('descricaoAlterar').value = jogo.descricao || '';
      })
      .catch(function (err) {
        if (window.toastr) {
          toastr.error(err.message);
        } else {
          alert(err.message);
        }
      });
  }

  function buscarJogoParaExclusao() {
    var inputId = document.getElementById('idJogo');
    var nomeJogoEl = document.getElementById('nomeJogo');
    var btnConfirmar = document.getElementById('confirmarDelecao');
    var idJogo = inputId ? inputId.value : '';

    if (!idJogo) {
      if (window.toastr) toastr.warning('Por favor, insira o ID do jogo.');
      return;
    }

    fetch('/painel-adm/buscar-jogo/' + idJogo)
      .then(function (response) {
        if (!response.ok) throw new Error('Jogo não encontrado.');
        return response.json();
      })
      .then(function (data) {
        nomeJogoEl.innerText =
          'Jogo Selecionado: #' +
          data.id_jogo +
          ' - ' +
          data.nome +
          ' (R$ ' +
          formatBRL(data.preco) +
          ')';
        btnConfirmar.style.display = 'inline-flex';
      })
      .catch(function () {
        nomeJogoEl.innerText = 'Jogo não encontrado.';
        btnConfirmar.style.display = 'none';
      });
  }

  function confirmarExclusaoJogo() {
    var idJogo = document.getElementById('idJogo').value;
    if (!idJogo) return;
    if (!confirm('Tem certeza que deseja excluir este jogo permanentemente?')) return;

    fetch('/painel-adm/deletar-jogo', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({ idJogo: idJogo })
    })
      .then(function (response) {
        if (!response.ok) {
          return response.json().then(function (err) {
            throw new Error(err.message || 'Erro ao excluir jogo');
          });
        }
        window.location.reload();
      })
      .catch(function (error) {
        if (window.toastr) {
          toastr.error('Erro ao excluir jogo: ' + error.message);
        } else {
          alert('Erro ao excluir jogo: ' + error.message);
        }
      });
  }

  function carregarUsuarios() {
    showSection('usuarios-container');
    var container = document.getElementById('usuarios-container');
    container.innerHTML = '<p class="text-white-50">Carregando clientes...</p>';

    fetch('/painel-adm/mostrar-usuarios', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      }
    })
      .then(function (res) {
        return res.json();
      })
      .then(function (data) {
        var usuarios = data.usuarios || [];
        container.innerHTML =
          '<h3 class="text-white mb-3">Clientes Registrados (' + usuarios.length + ')</h3>';

        var table = document.createElement('table');
        table.className = 'tajoia-table';
        table.innerHTML =
          '<thead>' +
          '<tr>' +
          '<th>ID</th>' +
          '<th>Nome</th>' +
          '<th>E-mail</th>' +
          '<th>Data Cadastro</th>' +
          '<th>Status</th>' +
          '</tr>' +
          '</thead>' +
          '<tbody>' +
          usuarios
            .map(function (u) {
              return (
                '<tr>' +
                '<td class="fw-bold tajoia-text-gold">#' +
                u.id_usuario +
                '</td>' +
                '<td>' +
                u.nomeUsuario +
                '</td>' +
                '<td>' +
                u.email +
                '</td>' +
                '<td>' +
                (u.data_cadastro || '-') +
                '</td>' +
                '<td><span class="tajoia-badge tajoia-badge-success">' +
                (u.status || 'Ativo') +
                '</span></td>' +
                '</tr>'
              );
            })
            .join('') +
          '</tbody>';

        container.appendChild(table);
      })
      .catch(function () {
        container.innerHTML = '<p class="text-danger">Erro ao buscar usuários.</p>';
      });
  }

  function carregarPedidosGerais() {
    showSection('pedidos-container');
    var container = document.getElementById('pedidos-container');
    container.innerHTML = '<p class="text-white-50">Carregando pedidos...</p>';

    fetch('/painel-adm/mostrar-pedidos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      }
    })
      .then(function (res) {
        return res.json();
      })
      .then(function (data) {
        var pedidos = data.pedidos || [];
        var receitaTotal = pedidos.reduce(function (sum, p) {
          return sum + Number(p.total || 0);
        }, 0);

        container.innerHTML =
          '<div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">' +
          '<h3 class="text-white mb-0">Relatório Geral de Pedidos (' +
          pedidos.length +
          ')</h3>' +
          '<span class="tajoia-badge tajoia-badge-success">Receita Total: R$ ' +
          formatBRL(receitaTotal) +
          '</span>' +
          '</div>';

        var table = document.createElement('table');
        table.className = 'tajoia-table';
        table.innerHTML =
          '<thead>' +
          '<tr>' +
          '<th>ID Pedido</th>' +
          '<th>Cliente</th>' +
          '<th>Data</th>' +
          '<th>Pagamento</th>' +
          '<th>Status</th>' +
          '<th class="text-end">Total</th>' +
          '</tr>' +
          '</thead>' +
          '<tbody>' +
          pedidos
            .map(function (p) {
              return (
                '<tr>' +
                '<td class="fw-bold tajoia-text-gold">#' +
                p.id_pedido +
                '</td>' +
                '<td>' +
                (p.nomeUsuario || 'Usuário #' + p.id_usuario) +
                '</td>' +
                '<td>' +
                p.data_pedido +
                '</td>' +
                '<td>' +
                (p.metodo_pagamento || 'PIX') +
                '</td>' +
                '<td><span class="tajoia-badge tajoia-badge-success">' +
                p.status +
                '</span></td>' +
                '<td class="text-end fw-bold tajoia-text-accent">R$ ' +
                formatBRL(p.total) +
                '</td>' +
                '</tr>'
              );
            })
            .join('') +
          '</tbody>';

        container.appendChild(table);
      })
      .catch(function () {
        container.innerHTML = '<p class="text-danger">Erro ao buscar pedidos.</p>';
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var btnCatalogo = document.getElementById('btn-catalogo-jogos');
    var btnCadastrar = document.getElementById('cadastrar-jogo');
    var btnAlterar = document.getElementById('alterar-jogo');
    var btnDeletar = document.getElementById('deletar-jogo');
    var btnUsuarios = document.getElementById('mostrar-usuarios');
    var btnPedidos = document.getElementById('mostrar-pedidos');
    var btnCarregarAlterar = document.getElementById('btnCarregarDadosAlterar');
    var btnBuscarJogo = document.getElementById('buscarJogo');
    var btnConfirmarDelecao = document.getElementById('confirmarDelecao');

    if (btnCatalogo) {
      btnCatalogo.addEventListener('click', function () {
        showSection('catalogo-container');
      });
    }
    if (btnCadastrar) {
      btnCadastrar.addEventListener('click', function () {
        showSection('create-container');
      });
    }
    if (btnAlterar) {
      btnAlterar.addEventListener('click', function () {
        showSection('edit-container');
      });
    }
    if (btnDeletar) {
      btnDeletar.addEventListener('click', function () {
        showSection('delete-container');
        document.getElementById('nomeJogo').innerText = '';
        document.getElementById('confirmarDelecao').style.display = 'none';
      });
    }
    if (btnUsuarios) btnUsuarios.addEventListener('click', carregarUsuarios);
    if (btnPedidos) btnPedidos.addEventListener('click', carregarPedidosGerais);

    if (btnCarregarAlterar) {
      btnCarregarAlterar.addEventListener('click', function () {
        carregarJogoParaEdicao(document.getElementById('idBuscaAlterar').value);
      });
    }
    if (btnBuscarJogo) btnBuscarJogo.addEventListener('click', buscarJogoParaExclusao);
    if (btnConfirmarDelecao) btnConfirmarDelecao.addEventListener('click', confirmarExclusaoJogo);

    document.querySelectorAll('.btn-quick-edit').forEach(function (btn) {
      btn.addEventListener('click', function () {
        carregarJogoParaEdicao(btn.getAttribute('data-id'));
      });
    });

    document.querySelectorAll('.btn-quick-delete').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-id');
        showSection('delete-container');
        document.getElementById('idJogo').value = id;
        buscarJogoParaExclusao();
      });
    });
  });
})();
