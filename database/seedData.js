const crypto = require('crypto');

function hashPassword(password) {
  return crypto.createHash('sha256').update(String(password)).digest('hex');
}

const seedUsers = [
  {
    id_usuario: 1,
    nomeUsuario: 'Administrador TaJoia',
    email: 'admin@tajoiagames.com',
    senha: hashPassword('admin123'),
    senha_plain_hint: 'admin123',
    administrador: 1,
    status: 'Ativo',
    data_cadastro: '2024-09-01 10:00:00'
  },
  {
    id_usuario: 2,
    nomeUsuario: 'Gabriel Brandão',
    email: 'gabriel@tajoiagames.com',
    senha: hashPassword('123456'),
    senha_plain_hint: '123456',
    administrador: 0,
    status: 'Ativo',
    data_cadastro: '2024-09-10 14:20:00'
  },
  {
    id_usuario: 3,
    nomeUsuario: 'Fabrício Feres',
    email: 'fabricio@tajoiagames.com',
    senha: hashPassword('123456'),
    senha_plain_hint: '123456',
    administrador: 0,
    status: 'Ativo',
    data_cadastro: '2024-09-12 16:45:00'
  },
  {
    id_usuario: 4,
    nomeUsuario: 'Gianlucca Fadiga',
    email: 'gianlucca@tajoiagames.com',
    senha: hashPassword('123456'),
    senha_plain_hint: '123456',
    administrador: 0,
    status: 'Ativo',
    data_cadastro: '2024-09-15 09:30:00'
  },
  {
    id_usuario: 5,
    nomeUsuario: 'Gustavo Heubel',
    email: 'gustavo@tajoiagames.com',
    senha: hashPassword('123456'),
    senha_plain_hint: '123456',
    administrador: 0,
    status: 'Ativo',
    data_cadastro: '2024-09-18 19:10:00'
  }
];

const seedGames = [
  {
    id_jogo: 1,
    nome: 'GTA VI',
    descricao: 'Grand Theft Auto VI segue para o estado de Leonida, lar das ruas iluminadas por neon de Vice City e arredores, na maior e mais imersiva evolução da franquia Grand Theft Auto.',
    desenvolvedor: 'Rockstar Games',
    editora: 'Rockstar Games',
    data_lancamento: '2025-10-15',
    preco: 360.00,
    Categorias: 'Ação, Aventura, Mundo Aberto',
    Plataforma: 'PlayStation, Xbox',
    Modo_de_jogo: 'Um jogador, Multiplayer Online',
    Idioma: 'Português (BR), Inglês, Espanhol',
    Sobre: 'Explore Vice City e Leonida em uma narrativa criminal épica com gráficos de nova geração.',
    Requisitos_de_Sistema: 'Console PlayStation 5 ou Xbox Series X|S. 150 GB de espaço livre em SSD.',
    imagem: 'images/game_card-1.png'
  },
  {
    id_jogo: 2,
    nome: 'Elden Ring',
    descricao: 'Levante-se, Maculado, e seja guiado pela graça para portar o poder do Anel Prístino e se tornar um Lorde Prístino nas Terras Intermédias.',
    desenvolvedor: 'FromSoftware',
    editora: 'Bandai Namco',
    data_lancamento: '2022-02-25',
    preco: 148.99,
    Categorias: 'RPG, Ação, Soulslike',
    Plataforma: 'PC, PlayStation, Xbox',
    Modo_de_jogo: 'Um jogador, Cooperativo Online, PvP',
    Idioma: 'Português (BR), Inglês, Japonês',
    Sobre: 'Um vasto mundo conectado onde campos abertos e masmorras imensas se cruzam perfeitamente.',
    Requisitos_de_Sistema: 'SO: Windows 10 | CPU: Intel Core i5-8400 / AMD Ryzen 3 3300X | RAM: 12 GB | GPU: GTX 1060 3GB / RX 580 4GB | 60 GB livres.',
    imagem: 'images/game_card-2.png'
  },
  {
    id_jogo: 3,
    nome: 'Mortal Kombat 1',
    descricao: 'Descubra um Universo renascido de Mortal Kombat criado pelo Deus do Fogo Liu Kang. Mortal Kombat 1 inaugura uma nova era da franquia icônica com um novo sistema de luta, modos de jogo e fatalities!',
    desenvolvedor: 'NetherRealm Studios',
    editora: 'Warner Bros. Games',
    data_lancamento: '2023-09-19',
    preco: 79.99,
    Categorias: 'Luta, Ação',
    Plataforma: 'PC, PlayStation, Xbox, Nintendo',
    Modo_de_jogo: 'Um jogador, Multiplayer Local e Online',
    Idioma: 'Português (BR), Inglês, Espanhol',
    Sobre: 'Combates viscerais com o novo sistema de Lutadores Kameo e campanha cinematográfica.',
    Requisitos_de_Sistema: 'SO: Windows 10 64-bit | CPU: Intel Core i5-6600 | RAM: 8 GB | GPU: GTX 980 / RX 470 | 100 GB SSD.',
    imagem: 'images/game_card-3.png'
  },
  {
    id_jogo: 4,
    nome: 'God of War Ragnarök',
    descricao: 'Kratos e Atreus devem viajar pelos Nove Reinos em busca de respostas enquanto as forças asgardianas se preparam para uma batalha profetizada que causará o fim do mundo.',
    desenvolvedor: 'Santa Monica Studio',
    editora: 'PlayStation Publishing',
    data_lancamento: '2022-11-09',
    preco: 224.89,
    Categorias: 'Ação, Aventura, Mitologia',
    Plataforma: 'PC, PlayStation',
    Modo_de_jogo: 'Um jogador',
    Idioma: 'Português (BR), Inglês, Espanhol',
    Sobre: 'Embarque em uma jornada épica e emocionante onde Kratos e Atreus enfrentam deuses nórdicos.',
    Requisitos_de_Sistema: 'SO: Windows 10 64-bit | CPU: Intel i5-4670k / Ryzen 3 1200 | RAM: 8 GB | GPU: GTX 1060 / RX 5500 XT | 190 GB SSD.',
    imagem: 'images/game_card-4.png'
  },
  {
    id_jogo: 5,
    nome: 'Black Myth: Wukong',
    descricao: 'Black Myth: Wukong é um RPG de ação enraizado na mitologia chinesa. Você partirá como o Predestinado para se aventurar nos desafios e maravilhas que estão por vir.',
    desenvolvedor: 'Game Science',
    editora: 'Game Science',
    data_lancamento: '2024-08-19',
    preco: 200.00,
    Categorias: 'RPG, Ação, Aventura',
    Plataforma: 'PC, PlayStation',
    Modo_de_jogo: 'Um jogador',
    Idioma: 'Português (BR), Inglês, Chinês',
    Sobre: 'Baseado em Jornada ao Oeste, domine feitiços, transformações e técnicas de bastão.',
    Requisitos_de_Sistema: 'SO: Windows 10 64-bit | CPU: Intel Core i5-8400 / AMD Ryzen 5 1600 | RAM: 16 GB | GPU: GTX 1060 6GB / RX 580 8GB | 130 GB livres.',
    imagem: 'images/game_card-5.png'
  },
  {
    id_jogo: 6,
    nome: 'Cyberpunk 2077',
    descricao: 'Cyberpunk 2077 é um RPG de ação e aventura em mundo aberto ambientado em Night City, uma megalópole obcecada por poder, glamour e modificações corporais.',
    desenvolvedor: 'CD PROJEKT RED',
    editora: 'CD PROJEKT RED',
    data_lancamento: '2020-12-10',
    preco: 120.00,
    Categorias: 'RPG, Ação, Mundo Aberto',
    Plataforma: 'PC, PlayStation, Xbox',
    Modo_de_jogo: 'Um jogador',
    Idioma: 'Português (BR), Inglês, Espanhol',
    Sobre: 'Assuma o papel de V, um mercenário fora da lei atrás de um implante único que carrega a chave da imortalidade.',
    Requisitos_de_Sistema: 'SO: Windows 10 64-bit | CPU: Core i7-6700 / Ryzen 5 1600 | RAM: 12 GB | GPU: GTX 1060 6GB / Radeon RX 580 8GB | 70 GB SSD.',
    imagem: 'images/game_card-6.png'
  },
  {
    id_jogo: 7,
    nome: 'Minecraft',
    descricao: 'Explore mundos gerados aleatoriamente e construa coisas incríveis, desde a casa mais simples até o mais grandioso dos castelos. Jogue no modo criativo com recursos ilimitados ou minere fundo no modo sobrevivência.',
    desenvolvedor: 'Mojang Studios',
    editora: 'Xbox Game Studios',
    data_lancamento: '2011-11-18',
    preco: 120.00,
    Categorias: 'Aventura, Sandbox, Sobrevivência',
    Plataforma: 'PC, PlayStation, Xbox, Nintendo',
    Modo_de_jogo: 'Um jogador, Multiplayer Cooperativo e Competitivo',
    Idioma: 'Português (BR), Inglês, Espanhol',
    Sobre: 'O jogo sandbox definitivo de construção, exploração e sobrevivência em blocos.',
    Requisitos_de_Sistema: 'SO: Windows 10 | CPU: Intel Core i3-3210 / AMD A8-7600 | RAM: 4 GB | GPU: Intel HD Graphics 4000 / GeForce 400 Series | 4 GB livres.',
    imagem: 'images/game_card-7.png'
  },
  {
    id_jogo: 8,
    nome: 'Zelda Breath of The Wild',
    descricao: 'Esqueça tudo o que você sabe sobre os jogos da série The Legend of Zelda. Entre em um mundo de descobertas, exploração e aventura em The Legend of Zelda: Breath of the Wild.',
    desenvolvedor: 'Nintendo EPD',
    editora: 'Nintendo',
    data_lancamento: '2017-03-03',
    preco: 300.00,
    Categorias: 'Aventura, Ação, RPG',
    Plataforma: 'Nintendo',
    Modo_de_jogo: 'Um jogador',
    Idioma: 'Inglês, Espanhol, Japonês',
    Sobre: 'Viaje por vastos campos, florestas e picos de montanhas enquanto descobre o que aconteceu com o reino de Hyrule.',
    Requisitos_de_Sistema: 'Console Nintendo Switch. 15 GB de armazenamento livre.',
    imagem: 'images/game_card-8.png'
  },
  {
    id_jogo: 9,
    nome: 'The Last of Us',
    descricao: 'Em uma civilização devastada, onde infectados e sobreviventes endurecidos correm soltos, Joel, um protagonista abatido, é contratado para contrabandear Ellie, de 14 anos, para fora de uma zona de quarentena militar.',
    desenvolvedor: 'Naughty Dog',
    editora: 'PlayStation Publishing',
    data_lancamento: '2023-03-28',
    preco: 50.00,
    Categorias: 'Ação, Aventura, Sobrevivência',
    Plataforma: 'PC, PlayStation',
    Modo_de_jogo: 'Um jogador',
    Idioma: 'Português (BR), Inglês, Espanhol',
    Sobre: 'Vencedor de mais de 200 prêmios de Jogo do Ano, reconstruído do zero com fidelidade visual impressionante.',
    Requisitos_de_Sistema: 'SO: Windows 10 64-bit | CPU: AMD Ryzen 5 1500X / Intel Core i7-4770K | RAM: 16 GB | GPU: AMD Radeon RX 470 / GTX 970 | 100 GB SSD.',
    imagem: 'images/game_card-9.png'
  },
  {
    id_jogo: 10,
    nome: 'Terraria',
    descricao: 'Cave, lute, explore, construa! Nada é impossível neste jogo de aventura cheio de ação. O mundo é a sua tela e o próprio solo é a sua tinta.',
    desenvolvedor: 'Re-Logic',
    editora: 'Re-Logic',
    data_lancamento: '2011-05-16',
    preco: 28.00,
    Categorias: 'Aventura, Sandbox, RPG',
    Plataforma: 'PC, PlayStation, Xbox, Nintendo',
    Modo_de_jogo: 'Um jogador, Multiplayer Online',
    Idioma: 'Português (BR), Inglês, Espanhol',
    Sobre: 'Explore cavernas profundas, enfrente dezenas de chefes e construa sua cidade em 2D.',
    Requisitos_de_Sistema: 'SO: Windows 7/8/10 | CPU: Dual Core 2.0 Ghz | RAM: 2.5 GB | GPU: 128mb Video Memory, Shader Model 2.0+ | 200 MB livres.',
    imagem: 'images/game_card-10.png'
  },
  {
    id_jogo: 11,
    nome: 'Stardew Valley',
    descricao: 'Você herdou a antiga fazenda do seu avô em Stardew Valley. Armado com ferramentas de segunda mão e algumas moedas, você parte para começar sua nova vida.',
    desenvolvedor: 'ConcernedApe',
    editora: 'ConcernedApe',
    data_lancamento: '2016-02-26',
    preco: 20.00,
    Categorias: 'RPG, Simulação, Indie',
    Plataforma: 'PC, PlayStation, Xbox, Nintendo',
    Modo_de_jogo: 'Um jogador, Cooperativo Online (até 4 jogadores)',
    Idioma: 'Português (BR), Inglês, Espanhol',
    Sobre: 'Transforme campos cobertos de mato em uma fazenda próspera, crie animais, pesque e faça amizade com os moradores.',
    Requisitos_de_Sistema: 'SO: Windows Vista ou superior | CPU: 2 Ghz | RAM: 2 GB | GPU: 256 MB memória de vídeo | 500 MB livres.',
    imagem: 'images/game_card-11.png'
  },
  {
    id_jogo: 12,
    nome: 'Spiderman: Remastered',
    descricao: 'Em Marvel’s Spider-Man Remasterizado, os mundos de Peter Parker e Spider-Man entram em conflito em uma história original cheia de ação. Jogue como um Peter Parker experiente que combate grandes crimes na Nova York da Marvel.',
    desenvolvedor: 'Insomniac Games',
    editora: 'PlayStation Publishing',
    data_lancamento: '2022-08-12',
    preco: 125.00,
    Categorias: 'Ação, Aventura, Mundo Aberto',
    Plataforma: 'PC, PlayStation',
    Modo_de_jogo: 'Um jogador',
    Idioma: 'Português (BR), Inglês, Espanhol',
    Sobre: 'Balance pelas ruas de Nova York e enfrente vilões icônicos em combates acrobáticos.',
    Requisitos_de_Sistema: 'SO: Windows 10 64-bit | CPU: Intel Core i3-4160 | RAM: 8 GB | GPU: NVIDIA GTX 950 / AMD Radeon RX 470 | 75 GB livres.',
    imagem: 'images/game_card-12.png'
  },
  {
    id_jogo: 13,
    nome: 'The Witcher 3: Wild Hunt',
    descricao: 'Você é Geralt de Rívia, mercenário matador de monstros. Diante de você está um continente devastado pela guerra e infestado de monstros para você explorar à vontade.',
    desenvolvedor: 'CD PROJEKT RED',
    editora: 'CD PROJEKT RED',
    data_lancamento: '2015-05-18',
    preco: 32.49,
    Categorias: 'RPG, Aventura, Mundo Aberto',
    Plataforma: 'PC, PlayStation, Xbox, Nintendo',
    Modo_de_jogo: 'Um jogador',
    Idioma: 'Português (BR), Inglês, Polonês',
    Sobre: 'Seu contrato atual? Rastrear Ciri — a Criança da Profecia, uma arma viva que pode alterar a forma do mundo.',
    Requisitos_de_Sistema: 'SO: Windows 10 64-bit | CPU: Intel CPU Core i5-2500K 3.3GHz | RAM: 6 GB | GPU: Nvidia GPU GeForce GTX 660 / AMD GPU Radeon HD 7870 | 50 GB livres.',
    imagem: 'images/game_card-13.png'
  },
  {
    id_jogo: 14,
    nome: 'Dark Souls III',
    descricao: 'À medida que o fogo se apaga e o mundo cai em ruínas, o desenvolvedor FROMSOFTWARE e o diretor Hidetaka Miyazaki continuam sua série aclamada pela crítica e definidora de gênero com DARK SOULS III.',
    desenvolvedor: 'FromSoftware',
    editora: 'Bandai Namco',
    data_lancamento: '2016-04-11',
    preco: 180.00,
    Categorias: 'RPG, Ação, Soulslike',
    Plataforma: 'PC, PlayStation, Xbox',
    Modo_de_jogo: 'Um jogador, Multiplayer Online',
    Idioma: 'Português (BR), Inglês, Japonês',
    Sobre: 'Prepare-se mais uma vez e abrace a escuridão em batalhas intensas e desafiadoras.',
    Requisitos_de_Sistema: 'SO: Windows 7/8.1/10 64-bit | CPU: Intel Core i3-2100 / AMD FX-6300 | RAM: 4 GB | GPU: NVIDIA GeForce GTX 750 Ti / ATI Radeon HD 7950 | 25 GB livres.',
    imagem: 'images/game_card-14.png'
  },
  {
    id_jogo: 15,
    nome: 'Hollow Knight',
    descricao: 'Forje seu próprio caminho em Hollow Knight! Uma aventura de ação épica em um vasto reino arruinado de insetos e heróis. Explore cavernas sinuosas, lute contra criaturas corrompidas e faça amizade com insetos bizarros.',
    desenvolvedor: 'Team Cherry',
    editora: 'Team Cherry',
    data_lancamento: '2017-02-24',
    preco: 46.99,
    Categorias: 'Aventura, Metroidvania, Indie',
    Plataforma: 'PC, PlayStation, Xbox, Nintendo',
    Modo_de_jogo: 'Um jogador',
    Idioma: 'Português (BR), Inglês, Espanhol',
    Sobre: 'Um clássico moderno estilo 2D desenhado à mão no misterioso mundo subterrâneo de Hallownest.',
    Requisitos_de_Sistema: 'SO: Windows 7/10 64-bit | CPU: Intel Core 2 Duo E5200 | RAM: 4 GB | GPU: GeForce 9800GTX+ (1GB) | 9 GB livres.',
    imagem: 'images/game_card-15.png'
  }
];

const seedReviews = [
  {
    id_review: 1,
    id_jogo: 2,
    id_usuario: 2,
    rating: 5,
    comentario: 'Obra-prima absoluta! A exploração de Limgrave e as lutas contra chefes são inesquecíveis. Chave entregue na hora pela TaJoia Games.',
    data_review: '2024-10-05 18:30:00'
  },
  {
    id_review: 2,
    id_jogo: 2,
    id_usuario: 3,
    rating: 5,
    comentario: 'Melhor RPG que já joguei. Mais de 150 horas de conteúdo fácil!',
    data_review: '2024-10-12 21:15:00'
  },
  {
    id_review: 3,
    id_jogo: 13,
    id_usuario: 4,
    rating: 5,
    comentario: 'Por esse preço é obrigatório! A história do Geralt e as DLCs valem cada centavo.',
    data_review: '2024-10-14 11:00:00'
  },
  {
    id_review: 4,
    id_jogo: 6,
    id_usuario: 5,
    rating: 4,
    comentario: 'Depois da atualização 2.0 o jogo ficou sensacional em Night City. Recomendo demais.',
    data_review: '2024-10-19 15:40:00'
  },
  {
    id_review: 5,
    id_jogo: 11,
    id_usuario: 2,
    rating: 5,
    comentario: 'Perfeito para relaxar e jogar em co-op com os amigos!',
    data_review: '2024-10-22 20:05:00'
  }
];

const seedPedidos = [
  {
    id_pedido: 1001,
    id_usuario: 2,
    id_endereco: 1,
    data_pedido: '15/10/2024 14:32',
    status: 'Aprovado',
    metodo_pagamento: 'PIX',
    total: 181.48,
    itens: [
      { id_jogo: 2, nome: 'Elden Ring', preco_unitario: 148.99, chave_ativacao: 'TJGM-ELDN-9921-X84A' },
      { id_jogo: 13, nome: 'The Witcher 3: Wild Hunt', preco_unitario: 32.49, chave_ativacao: 'TJGM-WTC3-7741-B19C' }
    ]
  },
  {
    id_pedido: 1002,
    id_usuario: 3,
    id_endereco: 2,
    data_pedido: '18/10/2024 19:10',
    status: 'Aprovado',
    metodo_pagamento: 'Cartão de Crédito',
    total: 168.00,
    itens: [
      { id_jogo: 10, nome: 'Terraria', preco_unitario: 28.00, chave_ativacao: 'TJGM-TERR-3310-K22P' },
      { id_jogo: 7, nome: 'Minecraft', preco_unitario: 120.00, chave_ativacao: 'TJGM-MCFT-5591-M90Q' },
      { id_jogo: 11, nome: 'Stardew Valley', preco_unitario: 20.00, chave_ativacao: 'TJGM-STRD-8812-L04Z' }
    ]
  },
  {
    id_pedido: 1003,
    id_usuario: 4,
    id_endereco: 3,
    data_pedido: '21/10/2024 09:45',
    status: 'Aprovado',
    metodo_pagamento: 'PIX',
    total: 200.00,
    itens: [
      { id_jogo: 5, nome: 'Black Myth: Wukong', preco_unitario: 200.00, chave_ativacao: 'TJGM-WUKG-4418-Z77R' }
    ]
  }
];

module.exports = {
  hashPassword,
  seedUsers,
  seedGames,
  seedReviews,
  seedPedidos
};
