# Hướng Dẫn Cài Đặt Chi Tiết - Blockchain Recruitment System

## Bước 1: Cài đặt Dependencies

### 1.1 Blockchain (Smart Contracts)
```bash
cd blockchain
npm install
```

### 1.2 Backend
```bash
cd backend
npm install
```

---

## Bước 2: Chạy Hardhat Local Network

Mở **Terminal 1** và chạy:

```bash
cd blockchain
npx hardhat node
```

Sau khi chạy, bạn sẽ thấy output như sau:

```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts
========

Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80

Account #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 (10000 ETH)
Private Key: 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d

Account #2: 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC (10000 ETH)
Private Key: 0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a

... (và 17 accounts khác, mỗi account có 10,000 ETH test)
```

**LƯU Ý QUAN TRỌNG:** 
- Đây là tiền TEST, hoàn toàn MIỄN PHÍ
- Mỗi account có sẵn 10,000 ETH để test
- Network chỉ chạy local trên máy bạn

---

## Bước 3: Thêm Hardhat Network vào MetaMask

### 3.1 Mở MetaMask và thêm Network mới

1. Click vào icon network (góc trái trên)
2. Click "Add network" hoặc "Thêm mạng"
3. Click "Add a network manually" hoặc "Thêm mạng thủ công"

### 3.2 Điền thông tin network

| Field | Giá trị |
|-------|---------|
| Network Name | Hardhat Local |
| New RPC URL | http://127.0.0.1:8545 |
| Chain ID | 31337 |
| Currency Symbol | ETH |
| Block Explorer URL | (để trống) |

4. Click "Save" hoặc "Lưu"

---

## Bước 4: Import Test Accounts vào MetaMask

### 4.1 Import Account #0 (Dùng làm Admin/Deployer)

1. Trong MetaMask, click vào avatar account (góc phải trên)
2. Click "Import account" hoặc "Nhập tài khoản"
3. Paste Private Key:
```
0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```
4. Click "Import"

**Bạn sẽ thấy account với ~10,000 ETH!**

### 4.2 Import thêm accounts để test các roles khác nhau

**Account #1 - Dùng cho Candidate:**
```
0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d
```

**Account #2 - Dùng cho Employer:**
```
0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a
```

**Account #3 - Dùng cho Issuer:**
```
0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6
```

---

## Bước 5: Deploy Smart Contracts

Mở **Terminal 2** (giữ Terminal 1 chạy Hardhat node):

```bash
cd blockchain
npx hardhat run scripts/deploy.js --network localhost
```

### Output sẽ hiển thị các Contract Addresses:

```
Deploying contracts with account: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266

Deploying RoleManager...
RoleManager deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3

Deploying JobPosting...
JobPosting deployed to: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512

Deploying CVManager...
CVManager deployed to: 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0

Deploying VerificationManager...
VerificationManager deployed to: 0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9

Deploying RecruitmentSystem...
RecruitmentSystem deployed to: 0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9

========================================
COPY THESE ADDRESSES TO YOUR .env FILES:
========================================
ROLE_MANAGER_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
JOB_POSTING_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
CV_MANAGER_ADDRESS=0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
VERIFICATION_MANAGER_ADDRESS=0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9
RECRUITMENT_SYSTEM_ADDRESS=0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9
```

---

## Bước 6: Cấu hình Environment Variables

### 6.1 Giải thích các giá trị trong .env

| Biến | Giá trị | Giải thích |
|------|---------|------------|
| `PORT` | `5000` | Cổng chạy backend server. Bạn có thể đổi thành 3001, 8080, v.v. |
| `NODE_ENV` | `development` | Môi trường chạy. Giữ nguyên `development` khi test local |
| `NETWORK` | `localhost` | Tên mạng blockchain. Giữ nguyên `localhost` vì chạy Hardhat local |
| `RPC_URL` | `http://127.0.0.1:8545` | Địa chỉ kết nối đến Hardhat node. Giữ nguyên |
| `CHAIN_ID` | `31337` | ID của mạng Hardhat. Không đổi |
| `*_ADDRESS` | `0x...` | Địa chỉ contract - **COPY TỪ OUTPUT KHI DEPLOY** |
| `BACKEND_PRIVATE_KEY` | `0xac09...` | Private key Account #0 để backend gửi transactions |

### 6.2 Tạo file `.env.local` cho Frontend (thư mục gốc)

Tạo file mới tên `.env.local` trong thư mục gốc của project và copy nội dung sau:

```env
# ========================================
# FRONTEND ENVIRONMENT VARIABLES
# ========================================

# Địa chỉ các Smart Contracts
# >>> COPY TỪ OUTPUT KHI CHẠY: npx hardhat run scripts/deploy.js --network localhost <<<
NEXT_PUBLIC_ROLE_MANAGER_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
NEXT_PUBLIC_JOB_POSTING_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
NEXT_PUBLIC_CV_MANAGER_ADDRESS=0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
NEXT_PUBLIC_VERIFICATION_MANAGER_ADDRESS=0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9
NEXT_PUBLIC_RECRUITMENT_SYSTEM_ADDRESS=0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9

# Cấu hình Network - KHÔNG CẦN ĐỔI
NEXT_PUBLIC_CHAIN_ID=31337
NEXT_PUBLIC_RPC_URL=http://127.0.0.1:8545
```

### 6.3 Tạo file `.env` cho Backend

Tạo file mới tên `.env` trong thư mục `backend/` và copy nội dung sau:

```env
# ========================================
# BACKEND ENVIRONMENT VARIABLES  
# ========================================

# Cấu hình Server - CÓ THỂ ĐỔI PORT NẾU MUỐN
PORT=5000
NODE_ENV=development

# Cấu hình Blockchain - KHÔNG CẦN ĐỔI
NETWORK=localhost
RPC_URL=http://127.0.0.1:8545

# Địa chỉ các Smart Contracts
# >>> COPY TỪ OUTPUT KHI CHẠY: npx hardhat run scripts/deploy.js --network localhost <<<
RECRUITMENT_SYSTEM_ADDRESS=0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9
ROLE_MANAGER_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
JOB_POSTING_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
CV_MANAGER_ADDRESS=0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
VERIFICATION_MANAGER_ADDRESS=0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9

# Private Key của Account #0 - Dùng để backend gửi transactions
# Đây là key test từ Hardhat, HOÀN TOÀN MIỄN PHÍ
BACKEND_PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

### 6.4 Lưu ý quan trọng

1. **Các giá trị giữ nguyên (không cần đổi):**
   - `PORT=5000` - Cổng backend
   - `NODE_ENV=development` - Môi trường development
   - `NETWORK=localhost` - Mạng local
   - `RPC_URL=http://127.0.0.1:8545` - Địa chỉ Hardhat node
   - `CHAIN_ID=31337` - ID mạng Hardhat
   - `BACKEND_PRIVATE_KEY` - Private key test có sẵn

2. **Các giá trị CẦN COPY từ output deploy:**
   - `ROLE_MANAGER_ADDRESS`
   - `JOB_POSTING_ADDRESS`
   - `CV_MANAGER_ADDRESS`
   - `VERIFICATION_MANAGER_ADDRESS`
   - `RECRUITMENT_SYSTEM_ADDRESS`

3. **Địa chỉ contract sẽ KHÁC mỗi lần deploy!**
   - Ví dụ trên chỉ là mẫu
   - Bạn PHẢI copy địa chỉ thực tế từ Terminal khi deploy

---

## Bước 7: Chạy Backend

Mở **Terminal 3**:

```bash
cd backend
npm run dev
```

Output:
```
Server running on port 5000
Connected to blockchain network: localhost
```

---

## Bước 8: Chạy Frontend

Mở **Terminal 4**:

```bash
npm run dev
```

Truy cập: http://localhost:3000

---

## Bước 9: Test Ứng Dụng

### 9.1 Kết nối MetaMask
1. Truy cập http://localhost:3000
2. Click "Connect Wallet"
3. MetaMask popup -> Click "Connect"

### 9.2 Đăng ký Role
1. Chọn role bạn muốn (Candidate/Employer/Issuer)
2. Click "Register"
3. Confirm transaction trong MetaMask

### 9.3 Test theo từng Role

**Candidate (Account #1):**
- Switch sang Account #1 trong MetaMask
- Đăng ký role Candidate
- Truy cập /candidate
- Upload CV, Apply Jobs

**Employer (Account #2):**
- Switch sang Account #2 trong MetaMask
- Đăng ký role Employer
- Truy cập /employer
- Tạo Job Posting, Review Applications

**Issuer (Account #3):**
- Switch sang Account #3 trong MetaMask
- Đăng ký role Issuer
- Truy cập /issuer
- Verify CVs

---

## Xử Lý Lỗi Thường Gặp

### Lỗi 1: "Nonce too high"
Khi restart Hardhat node, MetaMask cache cũ sẽ conflict.

**Giải pháp:**
1. MetaMask -> Settings -> Advanced
2. Click "Clear activity tab data" hoặc "Reset account"

### Lỗi 2: "Chain ID mismatch"
MetaMask connect sai network.

**Giải pháp:**
1. Kiểm tra network trong MetaMask là "Hardhat Local"
2. Chain ID phải là 31337

### Lỗi 3: "Contract not deployed"
Deploy chưa hoàn thành hoặc địa chỉ sai.

**Giải pháp:**
1. Kiểm tra Hardhat node đang chạy
2. Chạy lại deploy.js
3. Copy chính xác addresses vào .env

### Lỗi 4: "Insufficient funds"
Account hết ETH test.

**Giải pháp:**
Import account khác từ danh sách 20 accounts Hardhat cung cấp.

---

## Tổng Kết - Các Terminal Cần Mở

| Terminal | Command | Mục đích |
|----------|---------|----------|
| 1 | `cd blockchain && npx hardhat node` | Chạy local blockchain |
| 2 | (Đã dùng để deploy) | - |
| 3 | `cd backend && npm run dev` | Chạy API server |
| 4 | `npm run dev` | Chạy Frontend |

---

## Danh Sách 10 Test Accounts (Tất cả có 10,000 ETH)

| # | Address | Private Key |
|---|---------|-------------|
| 0 | 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 | 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 |
| 1 | 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 | 0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d |
| 2 | 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC | 0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a |
| 3 | 0x90F79bf6EB2c4f870365E785982E1f101E93b906 | 0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6 |
| 4 | 0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65 | 0x47e179ec197488593b187f80a00eb0da91f1b9d0b13f8733639f19c30a34926a |
| 5 | 0x9965507D1a55bcC2695C58ba16FB37d8193d9955 | 0x8b3a350cf5c34c9194ca85829a2df0ec3153be0318b5e2d3348e872092edffba |
| 6 | 0x976EA74026E726554dB657fA54763abd0C3a0aa9 | 0x92db14e403b83dfe3df233f83dfa3a0d7096f21ca9b0d6d6b8d88b2b4ec1564e |
| 7 | 0x14dC79964da2C08b23698B3D3cc7Ca32193d9955 | 0x4bbbf85ce3377467afe5d46f804f221813b2bb87f24d81f60f1fcdbf7cbf4356 |
| 8 | 0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f | 0xdbda1821b80551c9d65939329250298aa3472ba22feea921c0cf5d620ea67b97 |
| 9 | 0xa0Ee7A142d267C1f36714E4a8F75612F20a79720 | 0x2a871d0798f97d79848a013d4936a73bf4cc922c825d33c1cf7073dff6d409c6 |

**Tất cả đều MIỄN PHÍ và chỉ hoạt động trên mạng local!**
