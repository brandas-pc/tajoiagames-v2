/**
 * Script do Painel do Cliente - TaJoia Games
 * Gerencia o carregamento dinâmico do histórico de pedidos e chaves digitais.
 */
(function () {
  'use strict';

  function formatBRL(val) {
    return Number(val || 0).toFixed(2).replace('.', ',');
  }

  function renderOrderItems(pedido) {
    if (Array.isArray(pedido.itens) && pedido.itens.length > 0) {
      return pedido.itens
        .map(function (it) {
          return (
            '<div class="d-flex flex-wrap align-items-center justify-content-between gap-2 py-1">' +
            '<strong class="text-white">' +
            it.nome +
            '</strong>' +
            '<code class="tajoia-key-code">' +
            it.chave_ativacao +
            '</code>' +
            '</div>'
          );
        })
        .join('');
    }
    return (
      '<span class="text-white-50">Licença Digital Entregue (Endereço #' +
      (pedido.id_endereco || 1) +
      ')</span>'
    );
  }

  function carregarMeusPedidos() {
    var container = document.getElementById('usuarios-container');
    var badgeCount = document.getElementById('pedidos-count');
    if (!container) return;

    fetch('/logar/mostrar-pedidos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      }
    })
      .then(function (response) {
        if (!response.ok) throw new Error('Erro ao buscar pedidos');
        return response.json();
      })
      .then(function (data) {
        container.innerHTML = '';
        var pedidos = data.pedidos || [];
        if (badgeCount) {
          badgeCount.innerText = pedidos.length + ' PEDIDO(S)';
        }

        if (pedidos.length === 0) {
          container.innerHTML =
            '<div class="text-center py-5">' +
            '<p class="text-white-50 fs-5 mb-3">Você ainda não realizou nenhum pedido.</p>' +
            '<a href="/#foodies" class="btn tajoia-panel-btn tajoia-btn-danger">Ver Catálogo de Jogos</a>' +
            '</div>';
          return;
        }

        var table = document.createElement('table');
        table.className = 'tajoia-table';
        table.innerHTML =
          '<thead>' +
          '<tr>' +
          '<th>ID Pedido</th>' +
          '<th>Data do Pedido</th>' +
          '<th>Pagamento</th>' +
          '<th>Status</th>' +
          '<th>Jogos & Chaves de Ativação</th>' +
          '<th class="text-end">Total</th>' +
          '</tr>' +
          '</thead>';

        var tbody = document.createElement('tbody');
        pedidos.forEach(function (pedido) {
          var row = document.createElement('tr');
          row.innerHTML =
            '<td class="fw-bold tajoia-text-gold">#' +
            pedido.id_pedido +
            '</td>' +
            '<td>' +
            pedido.data_pedido +
            '</td>' +
            '<td>' +
            (pedido.metodo_pagamento || 'PIX') +
            '</td>' +
            '<td><span class="tajoia-badge tajoia-badge-success">' +
            pedido.status +
            '</span></td>' +
            '<td>' +
            renderOrderItems(pedido) +
            '</td>' +
            '<td class="text-end fw-bold tajoia-text-accent fs-6">R$ ' +
            formatBRL(pedido.total) +
            '</td>';
          tbody.appendChild(row);
        });

        table.appendChild(tbody);
        container.appendChild(table);
      })
      .catch(function (error) {
        console.error('Erro ao carregar pedidos:', error);
        container.innerHTML =
          '<p class="text-danger">Não foi possível carregar seus pedidos.</p>';
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var btnRefresh = document.getElementById('mostrar-pedidos');
    if (btnRefresh) {
      btnRefresh.addEventListener('click', carregarMeusPedidos);
    }
    carregarMeusPedidos();
  });
})();
