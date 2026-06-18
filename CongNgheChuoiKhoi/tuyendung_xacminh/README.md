# Hệ thống Xác minh Chứng chỉ Blockchain cho Tuyển dụng

Ứng dụng blockchain full-stack xác minh chứng chỉ trong quy trình tuyển dụng, triển khai trên Cronos Testnet.

## Giới thiệu

Hệ thống này giải quyết vấn đề xác thực giả mạo chứng chỉ trong tuyển dụng bằng cách:

- **Nhà phát hành**: Cấp chứng chỉ kỹ thuật số với mã QR
- **Ứng viên**: Nộp hồ sơ với chứng chỉ QR
- **Nhà tuyển dụng**: Xác minh chứng chỉ trực tiếp trên blockchain
- **Kết quả**: Ghi lên blockchain, bất biến, minh bạch

## Cấu trúc Dự án

```
tuyendung_xacminh/
├── blockchain/       # Smart Contracts (Hardhat v3 + Solidity)
│   ├── contracts/    # File Solidity
│   ├── scripts/      # Scripts deploy
│   └── hardhat.config.ts
├── backend/          # API Server (Express + Node.js)
│   ├── routes/       # API routes
│   ├── utils/        # Utilities blockchain
│   ├── abis/         # ABI của contract
│   └── server.js
├── frontend/         # UI React + TypeScript
│   ├── src/
│   │   ├── components/  # Components React
│   │   ├── services/    # Services (blockchain, MetaMask)
│   │   └── App.tsx
│   └── vite.config.ts
├── README.md         # File này
└── README_HD.md      # Hướng dẫn xây dựng chi tiết
```

## Yêu cầu Hệ thống

### Môi trường

- **Node.js**: v18+ 
- **npm** hoặc **yarn**
- **Git**
- **MetaMask**: Extension trình duyệt
- **VS Code**: Editor (tuỳ chọn)

### Mạng Blockchain

- **Cronos Testnet**: Chain ID 338
- **RPC URL**: https://evm-t0.cronos.org:8545
- **Token Test**: CRO từ faucet

## Hướng dẫn Cài đặt

### Bước 1: Chuẩn bị Môi trường

#### 1.1 Cài đặt Node.js

```bash
# Tải từ https://nodejs.org/ (v18+)
node --version    # Kiểm tra phiên bản
npm --version
```

#### 1.2 Cài đặt MetaMask

1. Truy cập https://metamask.io/
2. Cài đặt extension cho Chrome/Firefox/Edge
3. Tạo ví hoặc nhập ví hiện có
4. Ghi lại seed phrase an toàn

#### 1.3 Thêm Cronos Testnet vào MetaMask

1. Mở MetaMask
2. Click vào nút chọn mạng (góc trên bên phải)
3. Click "Add Network"
4. Nhập thông tin:
   - **Network Name**: Cronos Testnet
   - **RPC URL**: https://evm-t0.cronos.org:8545
   - **Chain ID**: 338
   - **Currency Symbol**: CRO
   - **Block Explorer**: https://cronos.org/explorer/testnet3

#### 1.4 Xin Token Test CRO

1. Truy cập https://cronos.org/explorer/testnet3/faucet
2. Nhập địa chỉ ví Cronos
3. Nhận token test (mất vài phút)

### Bước 2: Clone và Cài đặt Dự án

```bash
# Clone repository
git clone <repository-url>
cd tuyendung_xacminh

# Cài đặt toàn bộ dependencies
npm install
```

### Bước 3: Triển khai Smart Contract

```bash
# Chuyển vào thư mục blockchain
cd blockchain

# Cài đặt dependencies
npm install

# Tạo file .env từ .env.example
cp .env.example .env

# Mở .env và nhập Private Key của bạn
# PRIVATE_KEY=your_private_key_here
```

**Lấy Private Key từ MetaMask:**
1. Mở MetaMask
2. Click vào tài khoản
3. Chọn "Account details"
4. Click "Export Private Key"
5. Nhập password
6. Copy Private Key vào file .env

**Tiếp tục:**

```bash
# Compile Smart Contract
npm run compile

# Triển khai lên Cronos Testnet
npm run deploy:testnet

# Lưu ý: Lệnh này sẽ:
# 1. Compile contract Solidity
# 2. Deploy lên Cronos Testnet
# 3. In ra địa chỉ contract
# 4. Lưu vào file deploymentAddress.json
```

**Kết quả:**
```
✅ Triển khai thành công!
📝 Địa chỉ Contract: 0x...
🔗 Link xem trên explorer: https://cronos.org/explorer/testnet3/address/0x...
```

**Copy địa chỉ contract từ deploymentAddress.json cho bước tiếp theo!**

### Bước 4: Chạy Backend

```bash
# Chuyển vào thư mục backend
cd ../backend

# Cài đặt dependencies
npm install

# Tạo file .env
cp .env.example .env

# Mở .env và nhập thông tin:
# CONTRACT_ADDRESS=0x... (từ bước 3)
# RPC_URL=https://evm-t0.cronos.org:8545
# PORT=5000
# FRONTEND_URL=http://localhost:3000
```

**Chạy server:**

```bash
# Chế độ development (tự restart khi có thay đổi)
npm run dev

# Hoặc chế độ production
npm start

# Kết quả:
# 🚀 Server đã khởi động thành công!
# 📍 Địa chỉ: http://localhost:5000
```

**Kiểm tra:**
```bash
curl http://localhost:5000/api/health
```

### Bước 5: Chạy Frontend

```bash
# Chuyển vào thư mục frontend (terminal mới)
cd frontend

# Cài đặt dependencies
npm install

# Tạo file .env.local
cp .env.local.example .env.local

# Mở .env.local và nhập:
# VITE_CONTRACT_ADDRESS=0x... (từ bước 3)
# VITE_BACKEND_URL=http://localhost:5000
# VITE_RPC_URL=https://evm-t0.cronos.org:8545
# VITE_CHAIN_ID=338
```

**Chạy frontend:**

```bash
npm run dev

# Kết quả:
# ➜  Local:   http://localhost:3000/
# ➜  press h to show help
```

Truy cập http://localhost:3000 trong trình duyệt!

## Hướng dẫn Sử dụng

### Trang Đăng nhập

1. Nhấn nút "Đăng nhập với MetaMask"
2. Phê duyệt yêu cầu kết nối trong MetaMask
3. Chọn Cronos Testnet nếu được yêu cầu
4. Tài khoản sẽ được hiển thị

### Chọn Vai trò

Bạn sẽ được chọn một trong 3 vai trò:

#### 1. Nhà phát hành

**Chức năng:**
- Tạo chứng chỉ mới
- Tự động tạo mã QR
- Quản lý danh sách chứng chỉ
- Thu hồi chứng chỉ nếu cần

**Quy trình:**
1. Nhập mã chứng chỉ (ví dụ: CERT-2024-001)
2. Nhập tên chứng chỉ (ví dụ: Bằng cấp Thạc sĩ)
3. Chọn ngày hết hạn
4. Nhấn "Tạo chứng chỉ"
5. Ký phê duyệt trong MetaMask
6. Chứng chỉ sẽ được ghi lên blockchain

#### 2. Ứng viên

**Chức năng:**
- Upload chứng chỉ QR
- Nộp hồ sơ ứng tuyển
- Theo dõi trạng thái hồ sơ
- Xem kết quả xác minh

**Quy trình:**
1. Lấy ID chứng chỉ từ Nhà phát hành
2. Lấy địa chỉ ví của Nhà tuyển dụng
3. Nhập thông tin vào form
4. Nhấn "Nộp hồ sơ"
5. Ký phê duyệt trong MetaMask
6. Chờ Nhà tuyển dụng xác minh

#### 3. Nhà tuyển dụng

**Chức năng:**
- Nhận hồ sơ ứng tuyển
- Xác minh chứng chỉ trực tiếp trên blockchain
- Xem lịch sử xác minh
- Thống kê kết quả xác minh

**Quy trình xác minh:**
1. Lấy ID hồ sơ từ danh sách nhận được
2. Nhập ID hồ sơ vào form
3. Nhấn "Xác minh chứng chỉ"
4. Ký phê duyệt trong MetaMask
5. Hệ thống kiểm tra chứng chỉ:
   - Tồn tại trên blockchain?
   - Chưa bị thu hồi?
   - Còn trong thời hạn?
6. Kết quả được ghi lên blockchain

## API Backend

### Health Check

```bash
GET /api/health
```

Kiểm tra server có chạy không.

### Vai trò

```bash
GET /api/vai-tro/check-vai-tro?diaChi=0x...
```

Kiểm tra vai trò của một địa chỉ.

```bash
GET /api/vai-tro/thong-tin/:diaChi
```

Lấy thông tin chi tiết vai trò.

### Chứng chỉ

```bash
GET /api/chung-chi/danh-sach/:nhaPhatHanh
```

Lấy danh sách chứng chỉ của Nhà phát hành.

```bash
POST /api/chung-chi/tao-ma-qr
Body: {
  "maChungChi": "CERT-001",
  "tenChungChi": "Bằng cấp",
  "ngayHetHan": 1234567890000
}
```

Tạo mã QR.

### Ứng tuyển

```bash
GET /api/ung-tuyen/cua-ung-vien/:ungVien
```

Lấy danh sách hồ sơ của ứng viên.

```bash
GET /api/ung-tuyen/cho-nha-tuyen-dung/:nhaTuyenDung
```

Lấy danh sách hồ sơ nhận được của Nhà tuyển dụng.

### Xác minh

```bash
POST /api/xac-minh/kiem-tra-chung-chi
Body: { "chungChiId": 0 }
```

Kiểm tra chứng chỉ.

```bash
GET /api/xac-minh/thong-ke-toan-he
```

Lấy thống kê toàn hệ thống.

## Các Giao dịch Quan trọng

### Ghi lên Blockchain

Các giao dịch sau sẽ ghi dữ liệu lên blockchain:

- `dangKyNhaPhatHanh()` - Đăng ký Nhà phát hành
- `dangKyUngVien()` - Đăng ký Ứng viên
- `dangKyNhaTuyenDung()` - Đăng ký Nhà tuyển dụng
- `capChungChi()` - Cấp chứng chỉ (Nhà phát hành)
- `thuHoiChungChi()` - Thu hồi chứng chỉ (Nhà phát hành)
- `nopHoSoUngTuyen()` - Nộp hồ sơ (Ứng viên)
- `xacMinhChungChi()` - Xác minh chứng chỉ (Nhà tuyển dụng)

### Đọc từ Blockchain

Các hàm sau chỉ đọc dữ liệu, không tốn gas:

- `layThongTinChungChi()` - Lấy thông tin chứng chỉ
- `layThongTinHoSo()` - Lấy thông tin hồ sơ
- `layVaiTro()` - Kiểm tra vai trò
- Và các hàm `lay...` khác

## Khắc phục Lỗi

### Lỗi: "MetaMask chưa được cài đặt"

- Cài đặt MetaMask extension
- Tạo hoặc nhập ví

### Lỗi: "Mạng không được hỗ trợ"

- Thêm Cronos Testnet vào MetaMask
- Chuyển sang Cronos Testnet

### Lỗi: "Không có token test"

- Truy cập faucet https://cronos.org/explorer/testnet3/faucet
- Xin token CRO test

### Lỗi: "Private key không hợp lệ"

- Đảm bảo Private Key không có khoảng trắng
- Private Key phải bắt đầu với `0x`
- Kiểm tra file .env

### Lỗi: "Contract address không hợp lệ"

- Kiểm tra lại deploymentAddress.json
- Đảm bảo địa chỉ được copy đầy đủ
- Cập nhật file .env của backend và frontend

### Lỗi: "Giao dịch thất bại"

- Kiểm tra số dư CRO
- Kiểm tra gas price
- Đảm bảo kết nối mạng Cronos Testnet

## Công Nghệ Sử Dụng

### Blockchain
- **Hardhat v3**: Framework phát triển
- **Solidity 0.8.20**: Ngôn ngữ Smart Contract
- **OpenZeppelin**: Thư viện bảo mật
- **Cronos Testnet**: Mạng test

### Backend
- **Express.js**: Web framework
- **Node.js**: Runtime
- **ethers.js**: Thư viện blockchain
- **QRCode**: Tạo mã QR

### Frontend
- **React 18**: UI library
- **TypeScript**: Ngôn ngữ lập trình
- **Vite**: Build tool
- **Tailwind CSS**: Styling
- **ethers.js**: Tương tác blockchain

## Hỗ trợ

Nếu gặp vấn đề:

1. Kiểm tra lại các bước cài đặt
2. Đọc README_HD.md để hiểu chi tiết
3. Kiểm tra console log trong trình duyệt (F12)
4. Kiểm tra logs của backend
5. Kiểm tra trạng thái mạng Cronos Testnet

## Tài liệu Tham khảo

- [Hardhat Documentation](https://hardhat.org/)
- [Cronos Documentation](https://docs.cronos.org/)
- [MetaMask Documentation](https://docs.metamask.io/)
- [ethers.js Documentation](https://docs.ethers.org/)
- [React Documentation](https://react.dev/)
- [Express Documentation](https://expressjs.com/)

---

**Phiên bản**: 1.0.0  
**Ngày cập nhật**: 2024  
**Người phát triển**: Developer
