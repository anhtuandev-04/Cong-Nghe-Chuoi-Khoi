# Kiến Trúc Hệ Thống

## Tổng Quan

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend Layer                        │
│  React + TypeScript + Vite + Tailwind CSS               │
│  - DangNhap.tsx        → Login with MetaMask            │
│  - ChonVaiTro.tsx      → Select role (3 options)        │
│  - NhaPhatHanh.tsx     → Certificate issuer dashboard   │
│  - UngVien.tsx         → Candidate dashboard            │
│  - NhaTuyenDung.tsx    → Recruiter dashboard            │
│  Port: 3000                                             │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ API Calls (HTTP/REST)
                     │
┌────────────────────▼────────────────────────────────────┐
│                   Backend Layer                          │
│     Express.js + Node.js + JavaScript                   │
│  - server.js          → Main server                      │
│  - routes/            → API endpoints                    │
│    ├── vaiTro.js      → Role management                  │
│    ├── chungChi.js    → Certificate management          │
│    ├── ungTuyen.js    → Application management          │
│    └── xacMinh.js     → Verification endpoints          │
│  - utils/blockchain.js → Smart contract interactions    │
│  - abis/              → Contract ABIs                    │
│  Port: 5000                                             │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ Contract Calls (ethers.js)
                     │
┌────────────────────▼────────────────────────────────────┐
│                 Blockchain Layer                         │
│    Solidity + Hardhat v3 + Cronos Testnet              │
│                                                          │
│  XacMinhChungChi.sol                                    │
│  ├── State Variables                                    │
│  │   ├── Roles (3 types)                               │
│  │   ├── Struct instances                              │
│  │   └── Mappings & arrays                             │
│  │                                                      │
│  ├── Functions (Write)                                 │
│  │   ├── dangKyNhaPhatHanh()                          │
│  │   ├── dangKyUngVien()                              │
│  │   ├── dangKyNhaTuyenDung()                         │
│  │   ├── capChungChi()                                │
│  │   ├── thuHoiChungChi()                             │
│  │   ├── nopHoSoUngTuyen()                            │
│  │   └── xacMinhChungChi()                            │
│  │                                                      │
│  ├── Functions (Read)                                  │
│  │   ├── layThongTinChungChi()                        │
│  │   ├── layThongTinHoSo()                            │
│  │   ├── layThongTinUngVien()                         │
│  │   ├── layThongTinNhaTuyenDung()                    │
│  │   └── ...các hàm lay...                            │
│  │                                                      │
│  └── Events (9 types)                                  │
│      ├── DangKyNhaPhatHanhThanhCong                   │
│      ├── CapChungChiThanhCong                         │
│      ├── XacMinhChungChiThanhCong                     │
│      └── ...các events khác                           │
│                                                         │
│  Network: Cronos Testnet (Chain ID: 338)              │
│  RPC: https://evm-t0.cronos.org:8545                  │
└────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Đăng Ký Vai Trò

```
User (MetaMask)
  │
  ├─→ Frontend: Click "Chọn vai trò"
  │
  ├─→ Smart Contract: dangKyNhaPhatHanh()
  │   ├─→ Validate (no duplicate roles)
  │   ├─→ grantRole()
  │   ├─→ Emit event
  │   └─→ Store on blockchain
  │
  └─→ Frontend: Show "✓ Thành công"
```

### 2. Cấp Chứng Chỉ

```
Nhà Phát Hành (NhaPhatHanh)
  │
  ├─→ Frontend: Form (maChungChi, tenChungChi, ngayHetHan)
  │
  ├─→ Backend: POST /api/chung-chi/tao-ma-qr
  │   ├─→ Create JSON string
  │   ├─→ Hash with SHA256
  │   ├─→ Generate QR code
  │   └─→ Return: {mauHash, maQR}
  │
  ├─→ Smart Contract: capChungChi()
  │   ├─→ Validate input
  │   ├─→ Create ChungChi struct
  │   ├─→ Store mapping
  │   ├─→ Add to array
  │   ├─→ Emit event
  │   └─→ Write to blockchain
  │
  └─→ Frontend: Show "✓ Tạo chứng chỉ thành công"
```

### 3. Nộp Hồ Sơ

```
Ứng Viên (UngVien)
  │
  ├─→ Frontend: Form (nhaTuyenDungAddr, chungChiId)
  │
  ├─→ Smart Contract: nopHoSoUngTuyen()
  │   ├─→ Validate (recruiter exists)
  │   ├─→ Create HoSoUngTuyen struct
  │   ├─→ Set status = "dang_kiem_tra"
  │   ├─→ Add to mappings & arrays
  │   ├─→ Emit event
  │   └─→ Write to blockchain
  │
  └─→ Frontend: Show "✓ Nộp hồ sơ thành công"
```

### 4. Xác Minh Chứng Chỉ

```
Nhà Tuyển Dụng (NhaTuyenDung)
  │
  ├─→ Frontend: Form (hoSoId)
  │
  ├─→ Smart Contract: xacMinhChungChi()
  │   ├─→ Get HoSo by ID
  │   ├─→ Get ChungChi by ID
  │   ├─→ Check criteria:
  │   │   ├─ Not revoked?
  │   │   ├─ Active status?
  │   │   └─ Not expired?
  │   ├─→ Update HoSo status
  │   ├─→ Create KetQuaXacMinh
  │   ├─→ Emit events
  │   └─→ Return true/false
  │
  └─→ Frontend: Show result (✓ Valid / ✗ Invalid)
```

## Database Schema (Blockchain)

### ChungChi (Certificate)

```solidity
struct ChungChi {
    uint256 id;              // Unique ID
    address nhaPhatHanh;     // Issuer address
    string maChungChi;       // Certificate code
    string tenChungChi;      // Certificate name
    string mauHash;          // SHA256 hash
    string maQR;             // QR code data
    uint256 ngayCapPhot;     // Issue date (timestamp)
    uint256 ngayHetHan;      // Expiry date (timestamp)
    bool daHuyHoi;           // Revoked?
    string trangThai;        // "active" or "revoked"
}
```

### UngVien (Candidate)

```solidity
struct UngVien {
    address diaChi;          // Wallet address
    string hoTen;            // Full name
    string email;            // Email
    string soDienThoai;      // Phone
    bool daDangKy;           // Registered?
    uint256 ngayDangKy;      // Registration date
}
```

### NhaTuyenDung (Recruiter)

```solidity
struct NhaTuyenDung {
    address diaChi;          // Wallet address
    string tenCongTy;        // Company name
    string email;            // Email
    bool daDangKy;           // Registered?
    uint256 ngayDangKy;      // Registration date
}
```

### HoSoUngTuyen (Application)

```solidity
struct HoSoUngTuyen {
    uint256 id;              // Unique ID
    address ungVien;         // Candidate address
    address nhaTuyenDung;    // Recruiter address
    uint256 chungChiId;      // Certificate ID
    string trangThai;        // Status
    bool daXacMinh;          // Verified?
    uint256 ngayNop;         // Submission date
    uint256 ngayXacMinh;     // Verification date
    string ketQua;           // "dung", "sai", or "chua_xac_minh"
}
```

### KetQuaXacMinh (Verification Result)

```solidity
struct KetQuaXacMinh {
    uint256 id;              // Unique ID
    uint256 hoSoId;          // Application ID
    address nhaTuyenDung;    // Recruiter address
    bool isValid;            // Valid certificate?
    string thongTin;         // Certificate name
    uint256 timestamp;       // Verification timestamp
}
```

## API Endpoints

### VAI TRÒ (Role Management)

```
GET /api/vai-tro/check-vai-tro?diaChi=0x...
    → Kiểm tra 3 roles của địa chỉ

GET /api/vai-tro/thong-tin/:diaChi
    → Lấy thông tin chi tiết vai trò
```

### CHỨNG CHỈ (Certificate Management)

```
GET /api/chung-chi/danh-sach/:nhaPhatHanh
    → Danh sách chứng chỉ của Nhà phát hành

GET /api/chung-chi/chi-tiet/:chungChiId
    → Chi tiết một chứng chỉ

POST /api/chung-chi/tao-ma-qr
    Body: {maChungChi, tenChungChi, ngayHetHan}
    → Tạo mã QR & hash

POST /api/chung-chi/kiem-tra-qr
    Body: {maQR, maChungChiCanKiem}
    → Kiểm tra/xác minh QR
```

### ỨNG TUYỂN (Application Management)

```
GET /api/ung-tuyen/cua-ung-vien/:ungVien
    → Hồ sơ của ứng viên

GET /api/ung-tuyen/cho-nha-tuyen-dung/:nhaTuyenDung
    → Hồ sơ nhận được của Nhà tuyển dụng

GET /api/ung-tuyen/chi-tiet/:hoSoId
    → Chi tiết một hồ sơ

GET /api/ung-tuyen/thong-ke
    → Thống kê tổng hồ sơ
```

### XÁC MINH (Verification)

```
POST /api/xac-minh/kiem-tra-chung-chi
    Body: {chungChiId}
    → Kiểm tra chứng chỉ hợp lệ

GET /api/xac-minh/lich-su/:hoSoId
    → Lịch sử xác minh hồ sơ

GET /api/xac-minh/thong-ke-toan-he
    → Thống kê toàn hệ thống
```

## Component Hierarchy (Frontend)

```
App.tsx (Main)
├── DangNhap.tsx
│   └── MetaMask Connection
│
├── ChonVaiTro.tsx
│   ├── Card: Nhà Phát Hành
│   ├── Card: Ứng Viên
│   └── Card: Nhà Tuyển Dụng
│
├── NhaPhatHanh.tsx
│   ├── Header (tài khoản + logout)
│   ├── Tabs
│   │   ├── Tab: Tạo chứng chỉ mới (Form)
│   │   └── Tab: Danh sách chứng chỉ (List)
│   └── Utilities
│       ├── capChungChi()
│       └── thuHoiChungChi()
│
├── UngVien.tsx
│   ├── Header (tài khoản + logout)
│   ├── Tabs
│   │   ├── Tab: Nộp hồ sơ (Form)
│   │   └── Tab: Theo dõi hồ sơ (List)
│   └── Utilities
│       └── nopHoSoUngTuyen()
│
└── NhaTuyenDung.tsx
    ├── Header (tài khoản + logout)
    ├── Tabs
    │   ├── Tab: Hồ sơ nhận được (List)
    │   └── Tab: Xác minh chứng chỉ (Form)
    └── Utilities
        └── xacMinhChungChi()
```

## File Structure

```
tuyendung_xacminh/
│
├── blockchain/
│   ├── contracts/
│   │   └── XacMinhChungChi.sol (408 lines)
│   ├── scripts/
│   │   └── trienkhai.ts (80 lines)
│   ├── hardhat.config.ts (54 lines)
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── backend/
│   ├── routes/
│   │   ├── vaiTro.js (112 lines)
│   │   ├── chungChi.js (213 lines)
│   │   ├── ungTuyen.js (194 lines)
│   │   └── xacMinh.js (179 lines)
│   ├── utils/
│   │   └── blockchain.js (129 lines)
│   ├── abis/
│   │   └── XacMinhChungChi.json (562 lines)
│   ├── server.js (78 lines)
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── DangNhap.tsx (129 lines)
│   │   │   ├── ChonVaiTro.tsx (125 lines)
│   │   │   ├── NhaPhatHanh.tsx (224 lines)
│   │   │   ├── UngVien.tsx (207 lines)
│   │   │   └── NhaTuyenDung.tsx (202 lines)
│   │   ├── services/
│   │   │   ├── metaMask.ts (187 lines)
│   │   │   └── blockchain.ts (238 lines)
│   │   ├── App.tsx (128 lines)
│   │   ├── main.tsx (11 lines)
│   │   └── index.css (51 lines)
│   ├── index.html
│   ├── vite.config.ts (16 lines)
│   ├── tsconfig.json (23 lines)
│   ├── tailwind.config.js (18 lines)
│   ├── postcss.config.js (7 lines)
│   ├── package.json
│   └── .env.local.example
│
├── README.md (458 lines - Hướng dẫn cài đặt & sử dụng)
├── README_HD.md (871 lines - Nhật ký xây dựng chi tiết)
├── QUICKSTART.md (86 lines - Triển khai nhanh 5 phút)
├── ARCHITECTURE.md (this file - Kiến trúc tổng quan)
├── .gitignore
└── deploymentAddress.json (sau khi deploy)
```

## Công Nghệ Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Blockchain | Solidity | 0.8.20 |
| | Hardhat | v3 |
| | OpenZeppelin | v5.0 |
| | ethers.js | v6.10 |
| Backend | Node.js | v18+ |
| | Express | v4.18 |
| | JavaScript | ES2020 |
| Frontend | React | v18.2 |
| | TypeScript | v5.2 |
| | Vite | v5.0 |
| | Tailwind CSS | v3.3 |
| Network | Cronos Testnet | 338 |

## Security Considerations

1. **Smart Contract:**
   - ✓ Role-based access control
   - ✓ Input validation
   - ✓ OpenZeppelin battle-tested
   - ✓ No external calls risk

2. **Backend:**
   - ✓ Environment variables for secrets
   - ✓ CORS configured
   - ✓ Input validation
   - ✓ Contract address verification

3. **Frontend:**
   - ✓ MetaMask wallet integration
   - ✓ Transaction signing
   - ✓ No private key storage
   - ✓ HTTPS ready

## Performance Optimization

1. **Blockchain:**
   - Batch reads when possible
   - Efficient storage with mappings
   - Proper event indexing

2. **Backend:**
   - QR generation cached
   - API response optimization
   - Connection pooling

3. **Frontend:**
   - Component lazy loading
   - Wallet listener optimization
   - Local state management

---

**Kiến trúc này đảm bảo: Bảo mật ✓ | Hiệu suất ✓ | Khả năng mở rộng ✓**
