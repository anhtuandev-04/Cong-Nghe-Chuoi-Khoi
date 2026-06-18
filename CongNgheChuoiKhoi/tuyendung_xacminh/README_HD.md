# Nhật Ký Xây Dựng Hệ Thống Blockchain Xác minh Chứng chỉ

Tài liệu chi tiết từng bước xây dựng hệ thống từ con số 0.

---

## Bước 0: Khởi tạo Cấu trúc Dự án

### Lý do chia 3 tầng

```
tuyendung_xacminh/
├── blockchain/    → Smart Contracts (Solidity)
├── backend/       → API Server (Express)
└── frontend/      → UI Web (React)
```

**Lý do:**

1. **Blockchain**: Lưu trữ dữ liệu chính (chứng chỉ, hồ sơ, vai trò)
2. **Backend**: Cơ sở xử lý, tạo mã QR, xác thực
3. **Frontend**: Giao diện người dùng, kết nối MetaMask

Cấu trúc này cho phép:
- Phát triển độc lập từng tầng
- Dễ bảo trì và nâng cấp
- Tái sử dụng backend API cho mobile sau
- Điều phối tốt giữa các team

---

## Bước 1: Xây dựng Tầng Blockchain

### 1.1 Khởi tạo Hardhat Project

```bash
mkdir blockchain
cd blockchain
npm init -y
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox typescript ts-node @openzeppelin/hardhat-upgrades dotenv ethers
npx hardhat
# Chọn: Create a TypeScript project
```

**File được tạo:**
- `hardhat.config.ts` - Cấu hình Hardhat
- `contracts/` - Thư mục Smart Contracts
- `scripts/` - Thư mục scripts deploy
- `test/` - Thư mục unit tests

### 1.2 Viết Smart Contract `XacMinhChungChi.sol`

**Cấu trúc contract:**

```
XacMinhChungChi (Main Contract)
├── Roles (3 vai trò)
│   ├── ROLE_NHA_PHAT_HANH (Nhà phát hành)
│   ├── ROLE_UNG_VIEN (Ứng viên)
│   └── ROLE_NHA_TUYEN_DUNG (Nhà tuyển dụng)
├── Structs (Cấu trúc dữ liệu)
│   ├── ChungChi (Chứng chỉ)
│   ├── UngVien (Ứng viên)
│   ├── NhaTuyenDung (Nhà tuyển dụng)
│   ├── HoSoUngTuyen (Hồ sơ ứng tuyển)
│   └── KetQuaXacMinh (Kết quả xác minh)
├── Functions (Hàm chính)
│   ├── Đăng ký vai trò (3 hàm)
│   ├── Quản lý chứng chỉ (3 hàm)
│   ├── Quản lý hồ sơ (2 hàm)
│   └── Xác minh (1 hàm)
└── Events (9 sự kiện)
```

**Hàm chính:**

```solidity
// Đăng ký vai trò
dangKyNhaPhatHanh(hoTen, email) → event DangKyNhaPhatHanhThanhCong
dangKyUngVien(hoTen, email, soDienThoai) → event DangKyUngVienThanhCong
dangKyNhaTuyenDung(tenCongTy, email) → event DangKyNhaTuyenDungThanhCong

// Quản lý chứng chỉ
capChungChi(...) → event CapChungChiThanhCong
thuHoiChungChi(id) → event ThuHoiChungChiThanhCong

// Hồ sơ ứng tuyển
nopHoSoUngTuyen(addr, id) → event NopHoSoUngTuyenThanhCong

// Xác minh
xacMinhChungChi(hoSoId) → event XacMinhChungChiThanhCong
                        → event LuuKetQuaXacMinh

// Truy vấn
layThongTinChungChi(id) → ChungChi
layThongTinHoSo(id) → HoSoUngTuyen
layVaiTro(addr) → bool[]
```

### 1.3 Cấu hình Hardhat cho Cronos Testnet

**File: `hardhat.config.ts`**

Cấu hình:
- **Solidity version**: 0.8.20
- **Cronos Testnet RPC**: https://evm-t0.cronos.org:8545
- **Chain ID**: 338
- **Gas price**: 5 Gwei
- **Private key**: từ .env

**Lý do cấu hình này:**
- Solidity 0.8.20 hỗ trợ đầy đủ features
- Cronos là mạng test cụ thể
- Private key từ .env để bảo mật

### 1.4 Viết Script Deploy

**File: `scripts/trienkhai.ts`**

Quy trình deploy:
```
1. Lấy tài khoản từ private key
2. Kiểm tra kết nối mạng
3. Kiểm tra số dư tài khoản
4. Deploy contract XacMinhChungChi
5. Chờ transaction confirm
6. In ra địa chỉ contract
7. Lưu địa chỉ vào deploymentAddress.json
```

**Lợi ích:**
- Tự động hóa quá trình deploy
- In thông tin quan trọng
- Lưu địa chỉ để dùng sau

### 1.5 Compile và Deploy

```bash
# Compile contract
npm run compile
# → Tạo folder artifacts/ với ABI

# Deploy lên Cronos Testnet
npm run deploy:testnet
# → Output: Địa chỉ contract
# → File: deploymentAddress.json
```

**Kết quả:**
```
deploymentAddress.json:
{
  "network": "cronosTestnet",
  "contractAddress": "0x...",
  "deployerAddress": "0x...",
  "deploymentTime": "2024-01-22T...",
  "chainId": 338
}
```

---

## Bước 2: Xây dựng Tầng Backend

### 2.1 Khởi tạo Express Project

```bash
mkdir backend
cd backend
npm init -y
npm install express cors dotenv ethers qrcode
npm install --save-dev nodemon
```

**Dependencies:**
- `express`: Web framework
- `cors`: Cho phép frontend gọi API
- `dotenv`: Quản lý biến môi trường
- `ethers`: Tương tác blockchain
- `qrcode`: Tạo mã QR

### 2.2 Cấu trúc Backend

```
backend/
├── server.js          # Server chính
├── routes/
│   ├── vaiTro.js      # Route vai trò
│   ├── chungChi.js    # Route chứng chỉ
│   ├── ungTuyen.js    # Route ứng tuyển
│   └── xacMinh.js     # Route xác minh
├── utils/
│   └── blockchain.js  # Hàm tương tác blockchain
├── abis/
│   └── XacMinhChungChi.json  # ABI contract
└── .env
```

### 2.3 Module `utils/blockchain.js`

**Hàm chính:**

```javascript
layContractReadOnly()        // Lấy contract để đọc
layContractWritable(key)     // Lấy contract để ghi
layProvider()                // Lấy RPC provider
kiemTraDiaChi(addr)          // Kiểm tra địa chỉ hợp lệ
chuyenDoiDiaChi(addr)        // Chuẩn hóa địa chỉ
layNgamTaiKhoan(addr)        // Lấy số dư
```

**Lý do:**
- Tập trung quản lý kết nối
- Dễ thay đổi provider/contract
- Tái sử dụng cho tất cả routes

### 2.4 Routes - Vai trò

**File: `routes/vaiTro.js`**

API:
```
GET /api/vai-tro/check-vai-tro?diaChi=0x...
→ Kiểm tra 3 roles của địa chỉ

GET /api/vai-tro/thong-tin/:diaChi
→ Lấy thông tin chi tiết (Ứng viên, Nhà tuyển dụng)
```

**Dữ liệu trả về:**
```json
{
  "diaChi": "0x...",
  "roles": {
    "nhaPhatHanh": false,
    "ungVien": true,
    "nhaTuyenDung": false
  }
}
```

### 2.5 Routes - Chứng chỉ

**File: `routes/chungChi.js`**

API:
```
GET /api/chung-chi/danh-sach/:nhaPhatHanh
→ Lấy danh sách chứng chỉ của Nhà phát hành

POST /api/chung-chi/tao-ma-qr
→ Tạo mã QR (backend tạo, frontend lưu)

POST /api/chung-chi/kiem-tra-qr
→ Kiểm tra/xác minh QR
```

**Tạo mã QR:**
```javascript
1. Nhận dữ liệu (maChungChi, tenChungChi, ngayHetHan)
2. Tạo JSON string
3. Hash dữ liệu bằng SHA256
4. Tạo mã QR từ JSON string
5. Trả về: mauHash + maQR
```

### 2.6 Routes - Ứng tuyển

**File: `routes/ungTuyen.js`**

API:
```
GET /api/ung-tuyen/cua-ung-vien/:ungVien
→ Lấy hồ sơ của ứng viên

GET /api/ung-tuyen/cho-nha-tuyen-dung/:nhaTuyenDung
→ Lấy hồ sơ nhận được của Nhà tuyển dụng

GET /api/ung-tuyen/chi-tiet/:hoSoId
→ Chi tiết một hồ sơ

GET /api/ung-tuyen/thong-ke
→ Thống kê tổng hồ sơ
```

### 2.7 Routes - Xác minh

**File: `routes/xacMinh.js`**

API:
```
POST /api/xac-minh/kiem-tra-chung-chi
→ Kiểm tra 1 chứng chỉ có hợp lệ không

GET /api/xac-minh/lich-su/:hoSoId
→ Lịch sử xác minh 1 hồ sơ

GET /api/xac-minh/thong-ke-toan-he
→ Thống kê toàn hệ thống
```

**Tiêu chí xác minh:**
```
✓ Chứng chỉ tồn tại
✓ Chứng chỉ chưa bị thu hồi (daHuyHoi = false)
✓ Chứng chỉ trangThai = "active"
✓ Chứng chỉ ngayHetHan > block.timestamp
```

### 2.8 Server Chính

**File: `server.js`**

Cấu trúc:
```
1. Middleware CORS
2. Middleware JSON parser
3. Logger middleware
4. Routes (vai-tro, chung-chi, ung-tuyen, xac-minh)
5. Health check route
6. Error handler
7. 404 handler
8. Start server
```

**Lý do cấu trúc này:**
- Rõ ràng, dễ theo dõi
- Dễ thêm middleware mới
- Xử lý lỗi tập trung

---

## Bước 3: Xây dựng Tầng Frontend

### 3.1 Khởi tạo React + TypeScript + Vite

```bash
mkdir frontend
cd frontend
npm create vite@latest . -- --template react --add --typescript

npm install
npm install ethers axios qrcode.react lucide-react tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

**Packages:**
- `ethers`: Tương tác blockchain/MetaMask
- `axios`: HTTP client gọi API backend
- `qrcode.react`: Hiển thị QR
- `lucide-react`: Icons
- `tailwindcss`: Styling

### 3.2 Cấu trúc Frontend

```
frontend/src/
├── main.tsx              # Entry point
├── App.tsx               # Component chính
├── index.css             # Tailwind CSS
├── components/
│   ├── DangNhap.tsx      # Đăng nhập MetaMask
│   ├── ChonVaiTro.tsx    # Chọn vai trò
│   ├── NhaPhatHanh.tsx   # Dashboard Nhà phát hành
│   ├── UngVien.tsx       # Dashboard Ứng viên
│   └── NhaTuyenDung.tsx  # Dashboard Nhà tuyển dụng
└── services/
    ├── metaMask.ts       # Kết nối MetaMask
    └── blockchain.ts     # Tương tác Smart Contract
```

### 3.3 Service MetaMask (`services/metaMask.ts`)

**Hàm chính:**

```typescript
kiemTraMetaMask()              // Kiểm tra MetaMask cài chưa
ketNoiMetaMask()               // Kết nối ví
layTaiKhoanHienTai()           // Lấy tài khoản hiện tại
themCronosTestnet()            // Thêm mạng
chuyenSangCronosTestnet()      // Chuyển sang mạng
layProvider()                  // RPC provider
laySigner()                    // Signer để ghi blockchain
layNgamTaiKhoan(addr)          // Số dư
ngheThayDoiTaiKhoan(callback)  // Listener tài khoản
ngheThayDoiMang(callback)      // Listener mạng
```

**Workflow:**
```
1. Kiểm tra MetaMask
2. Kết nối ví (eth_requestAccounts)
3. Thêm Cronos Testnet (wallet_addEthereumChain)
4. Chuyển sang Cronos (wallet_switchEthereumChain)
5. Lấy signer để ghi blockchain
```

### 3.4 Service Blockchain (`services/blockchain.ts`)

**Hàm chính:**

```typescript
// Đăng ký
dangKyNhaPhatHanh(hoTen, email)
dangKyUngVien(hoTen, email, soDienThoai)
dangKyNhaTuyenDung(tenCongTy, email)

// Chứng chỉ
capChungChi(ma, ten, hash, qr, ngayHetHan)
thuHoiChungChi(id)

// Hồ sơ
nopHoSoUngTuyen(nhaTuyenDungAddr, chungChiId)

// Xác minh
xacMinhChungChi(hoSoId)

// Truy vấn
layVaiTro(diaChi)
layThongTinChungChi(id)
layThongTinHoSo(id)
```

**Pattern:**
```typescript
// Read-only
const contract = layContractReadOnly()
const data = await contract.layThongTin...()

// Writable (cần ký)
const contract = await layContractWritable()
const tx = await contract.capChungChi(...)
await tx.wait()  // Chờ confirm
```

### 3.5 Component DangNhap

**Workflow:**
```
1. Kiểm tra MetaMask
2. Nếu có tài khoản → hiển thị nút Tiếp tục
3. Nếu không → hiển thị nút Đăng nhập
4. Khi click → ketNoiMetaMask() + chuyenSangCronosTestnet()
5. Callback → Truyền tài khoản cho App
```

**UI:**
- Nút "Đăng nhập với MetaMask"
- Hướng dẫn cài MetaMask
- Hiển thị tài khoản nếu đã kết nối

### 3.6 Component ChonVaiTro

**3 card chọn vai trò:**

1. **Nhà phát hành**
   - Icon: Award
   - Màu: Amber
   - Chức năng: Cấp chứng chỉ

2. **Ứng viên**
   - Icon: Users
   - Màu: Blue
   - Chức năng: Nộp hồ sơ

3. **Nhà tuyển dụng**
   - Icon: Building
   - Màu: Green
   - Chức năng: Xác minh

**Callback:** Gọi hàm `handleChonVaiTro()` với vai trò đã chọn

### 3.7 Component NhaPhatHanh

**Tab 1: Tạo chứng chỉ mới**

Form:
```
- Mã chứng chỉ (text)
- Tên chứng chỉ (text)
- Ngày hết hạn (date picker)
- Nút "Tạo chứng chỉ"
```

Process:
```
1. Validate dữ liệu
2. Gọi backend: POST /api/chung-chi/tao-ma-qr
   → Nhận: mauHash, maQR
3. Gọi blockchain: capChungChi(...)
   → Ký transaction
4. Chờ confirm
5. Hiển thị: "✓ Tạo chứng chỉ thành công!"
```

**Tab 2: Danh sách chứng chỉ**
- Tải danh sách từ blockchain
- Hiển thị bảng: ID, Mã, Tên, Ngày, Trạng thái

### 3.8 Component UngVien

**Tab 1: Nộp hồ sơ**

Form:
```
- Địa chỉ Nhà tuyển dụng (0x...)
- ID Chứng chỉ (number)
- Nút "Nộp hồ sơ"
```

Process:
```
1. Validate dữ liệu
2. Gọi blockchain: nopHoSoUngTuyen(...)
3. Ký transaction
4. Chờ confirm
5. Hiển thị: "✓ Nộp hồ sơ thành công!"
```

**Tab 2: Theo dõi hồ sơ**
- Tải hồ sơ của ứng viên
- Hiển thị trạng thái: Đang kiểm tra, Đã xác minh, Bị từ chối

### 3.9 Component NhaTuyenDung

**Tab 1: Hồ sơ nhận được**
- Tải danh sách hồ sơ
- Hiển thị: Ứng viên, Chứng chỉ, Trạng thái

**Tab 2: Xác minh chứng chỉ**

Form:
```
- ID Hồ sơ (number)
- Nút "Xác minh chứng chỉ"
```

Process:
```
1. Validate ID
2. Gọi blockchain: xacMinhChungChi(hoSoId)
   → Kiểm tra chứng chỉ
   → Trả về: true/false
3. Ký transaction
4. Chờ confirm
5. Hiển thị kết quả
```

### 3.10 Component App.tsx

**State Management:**

```typescript
type TrangThai = 'dang-nhap' | 'chon-vai-tro' | 
                 'nha-phat-hanh' | 'ung-vien' | 'nha-tuyen-dung'

state:
- trangThai: TrangThai
- taiKhoan: string
- dangTai: boolean
```

**Flow:**

```
Khởi động
  ↓
Hiển thị: DangNhap
  ↓
Kết nối MetaMask → taiKhoan
  ↓
Kiểm tra vai trò
  ├─ Có vai trò → Vào Dashboard
  └─ Không có → ChonVaiTro
  ↓
Chọn vai trò
  ↓
Gọi hàm đăng ký (blockchain)
  ↓
Vào Dashboard tương ứng
  ↓
Đăng xuất → Quay lại DangNhap
```

---

## Bước 4: Kết nối 3 Tầng

### 4.1 Luồng Dữ liệu - Tạo Chứng chỉ

```
Frontend (NhaPhatHanh)
  │
  ├─→ Form Input
  │   └─→ maChungChi, tenChungChi, ngayHetHan
  │
  ├─→ Backend: POST /api/chung-chi/tao-ma-qr
  │   ├─→ Tạo JSON string
  │   ├─→ Hash SHA256
  │   ├─→ Tạo QR code
  │   └─→ Return: mauHash, maQR
  │
  ├─→ Blockchain: capChungChi()
  │   ├─→ Lưu ChungChi struct
  │   ├─→ Emit: CapChungChiThanhCong
  │   └─→ Ghi trên blockchain
  │
  └─→ Frontend: Hiển thị "✓ Thành công"
```

### 4.2 Luồng Dữ liệu - Xác minh Chứng chỉ

```
Frontend (NhaTuyenDung)
  │
  ├─→ Form: hoSoId
  │
  ├─→ Blockchain: xacMinhChungChi(hoSoId)
  │   ├─→ Lấy HoSo
  │   ├─→ Lấy ChungChi
  │   ├─→ Kiểm tra:
  │   │   ├─ daHuyHoi = false?
  │   │   ├─ trangThai = "active"?
  │   │   └─ ngayHetHan > now?
  │   ├─→ Cập nhật HoSo.daXacMinh = true
  │   ├─→ Lưu KetQuaXacMinh
  │   ├─→ Emit: XacMinhChungChiThanhCong
  │   └─→ Return: true/false
  │
  └─→ Frontend: Hiển thị kết quả
```

### 4.3 Luồng Dữ liệu - Nộp Hồ sơ

```
Frontend (UngVien)
  │
  ├─→ Form: nhaTuyenDungAddr, chungChiId
  │
  ├─→ Blockchain: nopHoSoUngTuyen()
  │   ├─→ Tạo HoSoUngTuyen struct
  │   ├─→ Set trangThai = "dang_kiem_tra"
  │   ├─→ Lưu danh sách hồ sơ
  │   ├─→ Emit: NopHoSoUngTuyenThanhCong
  │   └─→ Ghi trên blockchain
  │
  └─→ Frontend: Hiển thị "✓ Nộp hồ sơ thành công"
```

---

## Bước 5: Triển khai Cronos Testnet

### 5.1 Chuẩn bị

1. **MetaMask setup:**
   - Thêm Cronos Testnet
   - Có token test CRO

2. **File .env blockchain:**
   ```
   PRIVATE_KEY=0x...
   ETHERSCAN_API_KEY=...
   ```

3. **Deploy contract:**
   ```bash
   cd blockchain
   npm run deploy:testnet
   # → deploymentAddress.json
   ```

4. **Cập nhật .env backend:**
   ```
   CONTRACT_ADDRESS=0x...
   RPC_URL=https://evm-t0.cronos.org:8545
   FRONTEND_URL=http://localhost:3000
   ```

5. **Cập nhật .env.local frontend:**
   ```
   VITE_CONTRACT_ADDRESS=0x...
   VITE_BACKEND_URL=http://localhost:5000
   VITE_RPC_URL=https://evm-t0.cronos.org:8545
   VITE_CHAIN_ID=338
   ```

### 5.2 Chạy Toàn Bộ Hệ Thống

**Terminal 1 - Backend:**
```bash
cd backend
npm install
npm run dev
# → Server chạy tại http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install
npm run dev
# → App chạy tại http://localhost:3000
```

**Terminal 3 - Deploy Contract (nếu cần):**
```bash
cd blockchain
npm install
npm run deploy:testnet
```

### 5.3 Kiểm tra Hoạt động

1. **Test API backend:**
   ```bash
   curl http://localhost:5000/api/health
   ```

2. **Test Frontend:**
   - Mở http://localhost:3000
   - Click "Đăng nhập với MetaMask"
   - Kết nối ví
   - Chọn vai trò
   - Test các chức năng

3. **Xem giao dịch:**
   - Block explorer: https://cronos.org/explorer/testnet3
   - Tìm địa chỉ contract
   - Xem transaction history

---

## Bước 6: Hiểu Code - Các Quyết định Thiết kế

### 6.1 Tại sao dùng Role-Based Access Control?

```solidity
bytes32 public constant ROLE_NHA_PHAT_HANH = keccak256("NHA_PHAT_HANH");
```

**Lợi ích:**
- Dễ kiểm soát quyền hạn
- Scalable khi thêm role mới
- Từ OpenZeppelin - đã audit bảo mật

### 6.2 Tại sao lưu trữ QR trong contract?

```solidity
string public maQR;
```

**Lý do:**
- QR là proof of certificate
- Lưu blockchain = bất biến
- Bất kỳ ai cũng có thể verify

### 6.3 Tại sao tách hash và QR?

```
mauHash  → SHA256 hash của dữ liệu (128 characters)
maQR     → QR code data (base64 string)
```

**Tách biệt:**
- Hash: Xác minh dữ liệu không bị thay đổi
- QR: Dễ share/scan với ứng viên

### 6.4 Tại sao dùng timestamps?

```solidity
uint256 public ngayCapPhot = block.timestamp;
uint256 public ngayHetHan = ngayHetHan;  // future
```

**Lý do:**
- Kiểm tra chứng chỉ còn hiệu lực
- Audit trail (lịch sử)
- Tính toán tuổi chứng chỉ

### 6.5 Tại sao dùng mapping + array?

```solidity
mapping(address => ChungChi) public chungChis;
mapping(address => uint256[]) public chungChiCuaNhaPhatHanh;
```

**Lợi ích:**
- Mapping: O(1) lookup
- Array: Dễ loop/list
- Kết hợp: Vừa nhanh vừa linh hoạt

---

## Bước 7: Troubleshooting & Best Practices

### 7.1 Lỗi Thường Gặp

| Lỗi | Nguyên nhân | Giải pháp |
|-----|------------|----------|
| "Gas limit exceeded" | Contract quá phức tạp | Tối ưu hóa logic, split transaction |
| "Nonce too low" | Giao dịch cũ | Reset MetaMask (Settings > Advanced > Reset) |
| "Contract not found" | Địa chỉ sai | Check deploymentAddress.json |
| "Insufficient balance" | Không đủ CRO | Xin token từ faucet |

### 7.2 Best Practices

1. **Security:**
   - Không hardcode private key
   - Validate input ở frontend + backend
   - Dùng OpenZeppelin contracts

2. **Performance:**
   - Batch read calls nếu lặp
   - Cache dữ liệu ở frontend
   - Tối ưu gas cost

3. **UX:**
   - Hiển thị transaction hash
   - Show loading state
   - Error messages rõ ràng

4. **Testing:**
   - Test trên local hardhat node
   - Test trên testnet trước mainnet
   - Kiểm tra edge cases

---

## Kết Luận

### Kiến Trúc Tổng Thể

```
User (MetaMask)
  ↓
Frontend (React + TypeScript)
  ↓ API Calls
Backend (Express + Node.js)
  ↓ Contract Calls
Blockchain (Cronos Testnet)
  ↓ Data Storage
Immutable Ledger
```

### Điểm Mạnh

✓ Blockchain: Bất biến, minh bạch, phi tập trung  
✓ Backend: Xử lý logic, tạo mã QR, API  
✓ Frontend: UX tốt, kết nối MetaMask  
✓ On-chain verification: Tự động, nhanh, an toàn  

### Hướng Phát Triển Tiếp Theo

- [ ] Thêm mobile app (React Native)
- [ ] Thêm email notification
- [ ] Thêm admin dashboard
- [ ] Thêm analytics
- [ ] Deploy lên mainnet
- [ ] Audit security

---

**Chúc bạn xây dựng thành công!**

---

**Phiên bản**: 1.0.0  
**Ngày cập nhật**: 2024-01-22  
**Người phát triển**: Developer
