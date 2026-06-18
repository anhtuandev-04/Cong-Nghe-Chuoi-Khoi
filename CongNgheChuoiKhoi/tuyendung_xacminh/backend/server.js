/**
 * Server chính cho Backend
 * Quản lý tất cả các API routes
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import các routes
const routeVaiTro = require('./routes/vaiTro');
const routeChungChi = require('./routes/chungChi');
const routeUngTuyen = require('./routes/ungTuyen');
const routeXacMinh = require('./routes/xacMinh');

const app = express();
const PORT = process.env.PORT || 5000;

// ===== MIDDLEWARE =====
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ===== LOGGER MIDDLEWARE =====
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ===== ROUTES =====
app.use('/api/vai-tro', routeVaiTro);
app.use('/api/chung-chi', routeChungChi);
app.use('/api/ung-tuyen', routeUngTuyen);
app.use('/api/xac-minh', routeXacMinh);

// ===== ROUTE TEST =====
app.get('/api/health', (req, res) => {
  res.json({
    trangThai: 'ok',
    thongDiep: 'Server đang chạy',
    thoiGian: new Date().toISOString()
  });
});

// ===== ERROR HANDLER =====
app.use((err, req, res, next) => {
  console.error('Lỗi:', err.message);
  res.status(500).json({
    thongBao: 'Lỗi server',
    chi_tiet: err.message
  });
});

// ===== ROUTE KHÔNG TỒN TẠI =====
app.use((req, res) => {
  res.status(404).json({
    thongBao: 'Không tìm thấy đường dẫn',
    duongDan: req.path
  });
});

// ===== KHỞI ĐỘNG SERVER =====
app.listen(PORT, () => {
  console.log('═══════════════════════════════════');
  console.log('🚀 Server đã khởi động thành công!');
  console.log(`📍 Địa chỉ: http://localhost:${PORT}`);
  console.log('═══════════════════════════════════');
  console.log('💡 Lệnh test:');
  console.log(`   curl http://localhost:${PORT}/api/health`);
  console.log('═══════════════════════════════════\n');
});

module.exports = app;
