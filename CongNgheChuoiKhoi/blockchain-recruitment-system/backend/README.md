# Backend - Recruitment Verification API

Express.js API server for the recruitment verification system.

## Prerequisites

- Node.js v18+
- Running Hardhat node with deployed contracts

## Installation

npm install

## Configuration

1. Copy `.env.example` to `.env`
2. Update configuration as needed

## Running

### Development mode
npm run dev

### Production mode
npm start

## API Endpoints

### Roles
- `GET /api/roles/:address` - Get user role info
- `GET /api/roles/candidates/all` - List all candidates
- `GET /api/roles/employers/all` - List all employers
- `GET /api/roles/issuers/all` - List all issuers

### Jobs
- `GET /api/jobs` - List active jobs
- `GET /api/jobs/:id` - Get job details
- `GET /api/jobs/employer/:address` - List employer's jobs
- `GET /api/jobs/:id/applications` - List job applications

### CVs
- `POST /api/cvs/upload` - Upload CV file
- `GET /api/cvs/:id` - Get CV details
- `GET /api/cvs/candidate/:address` - List candidate's CVs
- `POST /api/cvs/verify-hash` - Verify file hash

### Applications
- `GET /api/applications/:id` - Get application details
- `GET /api/applications/candidate/:address` - List candidate's applications
- `GET /api/applications/pending/verification` - List pending verifications

### Verifications
- `GET /api/verifications/pending` - List pending verification requests
- `GET /api/verifications/:id` - Get verification details
- `GET /api/verifications/issuer/:address` - List issuer's verifications
- `GET /api/verifications/stats/overview` - Get verification statistics

## Note

This backend reads data from blockchain contracts. Write operations (register, create job, apply, etc.) should be performed directly through MetaMask on the frontend.
