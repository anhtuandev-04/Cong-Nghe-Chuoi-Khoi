# Blockchain Recruitment System

Hệ thống tuyển dụng phi tập trung sử dụng blockchain để xác minh CV và quản lý quy trình tuyển dụng minh bạch.

## Tổng quan kiến trúc

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│    Frontend     │────▶│    Backend      │────▶│   Blockchain    │
│   (Next.js)     │     │   (Express)     │     │   (Hardhat)     │
└─────────────────┘     └─────────────────┘     └─────────────────┘
       │                        │                        │
       │   MetaMask             │   ethers.js           │
       └────────────────────────┴────────────────────────┘
```

## Module

### 1. Smart Contracts (`/blockchain`)

| Contract | Mô tả |
|----------|-------|
| `RoleManager.sol` | Quản lý vai trò: Candidate, Employer, Issuer |
| `JobPosting.sol` | CRUD tin tuyển dụng |
| `CVManager.sol` | Quản lý CV và ứng tuyển |
| `VerificationManager.sol` | Quy trình xác minh CV |
| `RecruitmentSystem.sol` | Contract chính tích hợp tất cả |

### 2. Backend API (`/backend`)

REST API với Express.js kết nối blockchain:
- `POST /api/roles/register` - Đăng ký vai trò
- `POST /api/jobs` - Tạo tin tuyển dụng
- `POST /api/cv/upload` - Upload CV
- `POST /api/applications/:id/apply` - Ứng tuyển
- `POST /api/verifications/:id/claim` - Claim verification request

### 3. Frontend (`/app`)

Dashboard cho 3 vai trò:
- `/candidate` - Upload CV, ứng tuyển, theo dõi đơn
- `/employer` - Đăng việc, xem ứng viên, yêu cầu xác minh
- `/issuer` - Claim và xác minh CV

## Cài đặt

### Blockchain (Hardhat Local)

```bash
cd blockchain
npm install
npx hardhat node                    # Terminal 1
npx hardhat run scripts/deploy.js --network localhost  # Terminal 2
npx hardhat run scripts/seed.js --network localhost    # Tạo dữ liệu mẫu
```

### Backend

```bash
cd backend
npm install
# Cập nhật contract addresses trong .env từ kết quả deploy
npm run dev
```

### Frontend

```bash
npm install
npm run dev
```

## Workflow

1. **Đăng ký vai trò** - User kết nối MetaMask và đăng ký làm Candidate/Employer/Issuer
2. **Candidate upload CV** - CV được hash và lưu trên blockchain
3. **Employer đăng việc** - Tin tuyển dụng lưu on-chain
4. **Candidate ứng tuyển** - Liên kết CV với job posting
5. **Employer review** - Yêu cầu xác minh CV nếu cần
6. **Issuer xác minh** - Claim request và approve/reject
7. **Hoàn tất** - Employer đưa ra quyết định tuyển dụng

## Testing

```bash
cd blockchain
npx hardhat test
```

## Công nghệ

- **Blockchain**: Solidity 0.8.20, Hardhat, ethers.js
- **Backend**: Express.js, Multer (upload)
- **Frontend**: Next.js 15, React, TailwindCSS, shadcn/ui
- **Web3**: MetaMask, ethers.js v6
```

```env file="" isHidden
