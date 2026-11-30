const multer = require('multer');
const path = require('path');

const imagesDir = path.join(__dirname, '..', '..', 'public', 'images');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, imagesDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '.png').toLowerCase() || '.png';
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e4)}`;
    cb(null, `game_card-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp|gif/;
  const extOk = allowed.test(path.extname(file.originalname || '').toLowerCase());
  const mimeOk = allowed.test(file.mimetype || '');
  if (extOk || mimeOk) {
    return cb(null, true);
  }
  cb(new Error('Apenas arquivos de imagem (PNG, JPG, WEBP) são permitidos.'));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 8 * 1024 * 1024 } // 8 MB
});

module.exports = { upload };
