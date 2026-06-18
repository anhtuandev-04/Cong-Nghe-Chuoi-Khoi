# Blockchain - Recruitment Verification System

Smart contracts for decentralized recruitment and CV verification.

## Prerequisites

- Node.js v18+
- npm or yarn

## Installation

npm install

## Commands

### Start local Hardhat node
npm run node

### Compile contracts
npm run compile

### Deploy to local network
npm run deploy:local

### Run tests
npm run test

### Seed sample data (after deploy)
npx hardhat run scripts/seed.js --network localhost

## Contract Architecture

1. **RoleManager** - User role management (Candidate, Employer, Issuer)
2. **JobPosting** - Job listing management
3. **CVManager** - CV upload and application workflow
4. **VerificationManager** - CV verification by Issuers
5. **RecruitmentSystem** - Main entry point, deploys all contracts

## Deployment

Sau khi run `deploy:local`, contract address đã được lưu vào `deployments/localhost.json`
