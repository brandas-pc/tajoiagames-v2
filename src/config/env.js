const fs = require('fs');
const path = require('path');

// Carrega variáveis de ambiente de um arquivo .env na raiz, se existir
const envPath = path.join(__dirname, '..', '..', '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const idx = trimmed.indexOf('=');
    if (idx > 0) {
      const key = trimmed.slice(0, idx).trim();
      const val = trimmed.slice(idx + 1).trim();
      if (!process.env[key]) process.env[key] = val;
    }
  });
}

module.exports = {
  port: Number(process.env.PORT || 9999),
  sessionSecret:
    process.env.SESSION_SECRET ||
    '9b9112b921a5a738f118868099d178053358d588403f3015d45d7369bb469307',
  db: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'novo_usuario',
    password: process.env.DB_PASSWORD || 'senha_forte',
    database: process.env.DB_NAME || 'tajoiagames',
    port: Number(process.env.DB_PORT || 3306)
  }
};
