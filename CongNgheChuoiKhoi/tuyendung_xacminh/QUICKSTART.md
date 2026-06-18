# Hướng Dẫn Triển Khai Nhanh (5 Phút)

## Điều kiện tiên quyết

✓ Node.js v18+  
✓ MetaMask cài đặt  
✓ Token CRO test  

## Bước 1: Deploy Smart Contract (2 phút)

```bash
cd blockchain
npm install
cp .env.example .env

# ← Mở .env, nhập PRIVATE_KEY từ MetaMask
# ← Lưu file

npm run compile
npm run deploy:testnet

# ← Copy contractAddress từ console/deploymentAddress.json
```

**Kết quả:** 
```
✅ Triển khai thành công!
📝 Địa chỉ Contract: 0x...
```

## Bước 2: Chạy Backend (1 phút)

```bash
# Terminal mới
cd backend
npm install
cp .env.example .env

# ← Mở .env, nhập:
# CONTRACT_ADDRESS=0x... (từ Bước 1)

npm run dev

# ← Server sẽ chạy tại http://localhost:5000
```

## Bước 3: Chạy Frontend (1 phút)

```bash
# Terminal mới
cd frontend
npm install
cp .env.local.example .env.local

# ← Mở .env.local, nhập:
# VITE_CONTRACT_ADDRESS=0x... (từ Bước 1)

npm run dev

# ← Truy cập http://localhost:3000
```

## Bước 4: Test (1 phút)

1. Mở http://localhost:3000
2. Nhấn "Đăng nhập với MetaMask"
3. Phê duyệt yêu cầu
4. Chọn vai trò
5. Test chức năng

## Troubleshooting Nhanh

| Vấn đề | Giải pháp |
|--------|----------|
| "Metamask chưa cài" | Cài MetaMask extension |
| "Không đủ token CRO" | Xin tại https://cronos.org/explorer/testnet3/faucet |
| "Contract address sai" | Check deploymentAddress.json trong blockchain/ |
| "Backend không kết nối" | Kiểm tra CONTRACT_ADDRESS trong backend/.env |
| "Frontend không hiển thị" | Xóa browser cache (Ctrl+Shift+Delete) |

---

**Xong! Hệ thống đã sẵn sàng.**

Xem README.md để hướng dẫn chi tiết và README_HD.md để hiểu kiến trúc.
