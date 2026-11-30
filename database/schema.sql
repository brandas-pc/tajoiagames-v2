-- ============================================================================
-- TAJOIA GAMES - SCHEMA SQL COMPLETO (MySQL / MariaDB)
-- Inclui: Tabelas, Relacionamentos, Stored Procedures e Dados Iniciais (Seed)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS tajoiagames
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE tajoiagames;

-- ----------------------------------------------------------------------------
-- 1. TABELA DE USUÁRIOS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Usuarios (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  nomeUsuario VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha VARCHAR(255) NOT NULL,
  administrador TINYINT(1) NOT NULL DEFAULT 0,
  status VARCHAR(30) NOT NULL DEFAULT 'Ativo',
  data_cadastro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------------------------------------------------------
-- 2. TABELA DE ENDEREÇOS / DADOS DE FATURAMENTO
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Enderecos (
  id_endereco INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  logradouro VARCHAR(200) NOT NULL DEFAULT 'Entrega Digital (E-mail)',
  cidade VARCHAR(100) NOT NULL DEFAULT 'Digital',
  estado VARCHAR(50) NOT NULL DEFAULT 'BR',
  cep VARCHAR(20) NOT NULL DEFAULT '00000-000',
  FOREIGN KEY (id_usuario) REFERENCES Usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------------------------------------------------------
-- 3. TABELA DE JOGOS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Jogos (
  id_jogo INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  descricao TEXT NOT NULL,
  desenvolvedor VARCHAR(120) NOT NULL,
  editora VARCHAR(120) NOT NULL,
  data_lancamento DATE NOT NULL,
  preco DECIMAL(10, 2) NOT NULL,
  Categorias VARCHAR(255) NOT NULL,
  Plataforma VARCHAR(255) NOT NULL,
  Modo_de_jogo VARCHAR(150) NOT NULL,
  Idioma VARCHAR(255) NOT NULL,
  Sobre TEXT NOT NULL,
  Requisitos_de_Sistema TEXT NOT NULL,
  imagem VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------------------------------------------------------
-- 4. TABELA DE AVALIAÇÕES (REVIEWS)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Reviews (
  id_review INT AUTO_INCREMENT PRIMARY KEY,
  id_jogo INT NOT NULL,
  id_usuario INT NOT NULL,
  rating INT NOT NULL DEFAULT 5,
  comentario TEXT NOT NULL,
  data_review DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_jogo) REFERENCES Jogos(id_jogo) ON DELETE CASCADE,
  FOREIGN KEY (id_usuario) REFERENCES Usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------------------------------------------------------
-- 5. TABELA DE ITENS DO CARRINHO
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS itens_carrinho (
  id_registro INT AUTO_INCREMENT PRIMARY KEY,
  id_item INT NOT NULL,
  id_carrinho INT NOT NULL,
  quantidade INT NOT NULL DEFAULT 1,
  data_adicionado DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_item) REFERENCES Jogos(id_jogo) ON DELETE CASCADE,
  FOREIGN KEY (id_carrinho) REFERENCES Usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------------------------------------------------------
-- 6. TABELA DE PEDIDOS E ITENS DO PEDIDO
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Pedidos (
  id_pedido INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  id_endereco INT NOT NULL DEFAULT 1,
  data_pedido DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(50) NOT NULL DEFAULT 'Aprovado',
  metodo_pagamento VARCHAR(50) NOT NULL DEFAULT 'PIX',
  total DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (id_usuario) REFERENCES Usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS itens_pedido (
  id_item_pedido INT AUTO_INCREMENT PRIMARY KEY,
  id_pedido INT NOT NULL,
  id_jogo INT NOT NULL,
  preco_unitario DECIMAL(10, 2) NOT NULL,
  chave_ativacao VARCHAR(50) NOT NULL,
  FOREIGN KEY (id_pedido) REFERENCES Pedidos(id_pedido) ON DELETE CASCADE,
  FOREIGN KEY (id_jogo) REFERENCES Jogos(id_jogo) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ----------------------------------------------------------------------------
-- 7. STORED PROCEDURES
-- ----------------------------------------------------------------------------
DROP PROCEDURE IF EXISTS procedure_usuarios_registrados;
DROP PROCEDURE IF EXISTS procedure_pedidos_geral;
DROP PROCEDURE IF EXISTS procedure_pedidos_cliente;

DELIMITER $$

CREATE PROCEDURE procedure_usuarios_registrados()
BEGIN
  SELECT id_usuario, email, nomeUsuario, status, administrador, data_cadastro
  FROM Usuarios
  WHERE administrador = 0
  ORDER BY id_usuario DESC;
END$$

CREATE PROCEDURE procedure_pedidos_geral()
BEGIN
  SELECT p.id_pedido, p.id_usuario, u.nomeUsuario, u.email, p.id_endereco,
         DATE_FORMAT(p.data_pedido, '%d/%m/%Y %H:%i') AS data_pedido,
         p.status, p.metodo_pagamento, p.total
  FROM Pedidos p
  LEFT JOIN Usuarios u ON p.id_usuario = u.id_usuario
  ORDER BY p.id_pedido DESC;
END$$

CREATE PROCEDURE procedure_pedidos_cliente(IN p_id_usuario INT)
BEGIN
  SELECT p.id_pedido, p.id_usuario, p.id_endereco,
         DATE_FORMAT(p.data_pedido, '%d/%m/%Y %H:%i') AS data_pedido,
         p.status, p.metodo_pagamento, p.total
  FROM Pedidos p
  WHERE p.id_usuario = p_id_usuario
  ORDER BY p.id_pedido DESC;
END$$

DELIMITER ;
