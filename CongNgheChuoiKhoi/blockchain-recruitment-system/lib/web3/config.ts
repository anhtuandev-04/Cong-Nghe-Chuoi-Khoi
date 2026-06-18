// Contract ABIs - simplified for frontend use
export const ROLE_MANAGER_ABI = [
  "function registerRole(uint8 _role, string memory _name, string memory _email) external",
  "function getRole(address _user) external view returns (uint8)",
  "function getUserInfo(address _user) external view returns (uint8 role, string name, string email)",
  "function isCandidate(address _user) external view returns (bool)",
  "function isEmployer(address _user) external view returns (bool)",
  "function isIssuer(address _user) external view returns (bool)",
  "function getAllCandidates() external view returns (address[])",
  "function getAllEmployers() external view returns (address[])",
  "function getAllIssuers() external view returns (address[])",
  "event RoleAssigned(address indexed user, uint8 role, string name, string email)",
] as const

export const JOB_POSTING_ABI = [
  "function createJob(string memory _title, string memory _description, string memory _requirements, string memory _location, uint256 _salary) external returns (uint256)",
  "function updateJob(uint256 _jobId, string memory _title, string memory _description, string memory _requirements, string memory _location, uint256 _salary) external",
  "function deactivateJob(uint256 _jobId) external",
  "function activateJob(uint256 _jobId) external",
  "function getJob(uint256 _jobId) external view returns (tuple(uint256 id, address employer, string title, string description, string requirements, string location, uint256 salary, bool isActive, uint256 createdAt, uint256 applicationCount))",
  "function getEmployerJobs(address _employer) external view returns (uint256[])",
  "function getActiveJobs() external view returns (tuple(uint256 id, address employer, string title, string description, string requirements, string location, uint256 salary, bool isActive, uint256 createdAt, uint256 applicationCount)[])",
  "function getTotalJobs() external view returns (uint256)",
  "event JobCreated(uint256 indexed jobId, address indexed employer, string title)",
] as const

export const CV_MANAGER_ABI = [
  "function uploadCV(string memory _ipfsHash, string memory _contentHash, string memory _title, string memory _summary) external returns (uint256)",
  "function updateCV(uint256 _cvId, string memory _ipfsHash, string memory _contentHash, string memory _title, string memory _summary) external",
  "function applyToJob(uint256 _jobId, uint256 _cvId) external returns (uint256)",
  "function updateApplicationStatus(uint256 _applicationId, uint8 _newStatus, string memory _note) external",
  "function requestVerification(uint256 _applicationId) external",
  "function getCV(uint256 _cvId) external view returns (tuple(uint256 id, address candidate, string ipfsHash, string contentHash, string title, string summary, uint256 uploadedAt, bool isVerified))",
  "function getCandidateCVs(address _candidate) external view returns (uint256[])",
  "function getApplication(uint256 _applicationId) external view returns (tuple(uint256 id, uint256 cvId, uint256 jobId, address candidate, address employer, uint8 status, uint256 appliedAt, uint256 updatedAt, string employerNote))",
  "function getCandidateApplications(address _candidate) external view returns (uint256[])",
  "function getJobApplications(uint256 _jobId) external view returns (uint256[])",
  "function getPendingVerifications() external view returns (tuple(uint256 id, uint256 cvId, uint256 jobId, address candidate, address employer, uint8 status, uint256 appliedAt, uint256 updatedAt, string employerNote)[])",
  "event CVUploaded(uint256 indexed cvId, address indexed candidate, string ipfsHash)",
  "event ApplicationSubmitted(uint256 indexed applicationId, uint256 indexed jobId, address indexed candidate)",
  "event ApplicationStatusChanged(uint256 indexed applicationId, uint8 newStatus)",
] as const

export const VERIFICATION_MANAGER_ABI = [
  "function createVerificationRequest(uint256 _applicationId) external returns (uint256)",
  "function claimVerification(uint256 _verificationId) external",
  "function completeVerification(uint256 _verificationId, bool _isApproved, string memory _note) external",
  "function cancelVerification(uint256 _verificationId) external",
  "function getVerificationRequest(uint256 _verificationId) external view returns (tuple(uint256 id, uint256 applicationId, uint256 cvId, address candidate, address employer, address assignedIssuer, uint8 status, string issuerNote, uint256 requestedAt, uint256 completedAt))",
  "function getVerificationByApplication(uint256 _applicationId) external view returns (uint256)",
  "function getIssuerVerifications(address _issuer) external view returns (uint256[])",
  "function getPendingVerifications() external view returns (tuple(uint256 id, uint256 applicationId, uint256 cvId, address candidate, address employer, address assignedIssuer, uint8 status, string issuerNote, uint256 requestedAt, uint256 completedAt)[])",
  "function getStats() external view returns (uint256 totalRequests, uint256 pendingCount, uint256 completedCount, uint256 approvedCount, uint256 rejectedCount)",
  "event VerificationCreated(uint256 indexed verificationId, uint256 indexed applicationId, uint256 indexed cvId)",
  "event VerificationAssigned(uint256 indexed verificationId, address indexed issuer)",
  "event VerificationCompleted(uint256 indexed verificationId, uint8 status)",
] as const

export const RECRUITMENT_SYSTEM_ABI = [
  "function getContractAddresses() external view returns (address _roleManager, address _jobPosting, address _cvManager, address _verificationManager)",
  "function getSystemStats() external view returns (uint256 totalJobs, uint256 totalCVs, uint256 totalApplications, uint256 totalVerifications, uint256 totalCandidates, uint256 totalEmployers, uint256 totalIssuers)",
] as const

// Default contract addresses for localhost
export const DEFAULT_CONTRACTS = {
  recruitmentSystem: process.env.NEXT_PUBLIC_RECRUITMENT_SYSTEM_ADDRESS || "",
  roleManager: process.env.NEXT_PUBLIC_ROLE_MANAGER_ADDRESS || "",
  jobPosting: process.env.NEXT_PUBLIC_JOB_POSTING_ADDRESS || "",
  cvManager: process.env.NEXT_PUBLIC_CV_MANAGER_ADDRESS || "",
  verificationManager: process.env.NEXT_PUBLIC_VERIFICATION_MANAGER_ADDRESS || "",
}

export const CHAIN_CONFIG = {
  localhost: {
    chainId: 31337,
    name: "Hardhat Local",
    rpcUrl: "http://127.0.0.1:8545",
  },
  sepolia: {
    chainId: 11155111,
    name: "Sepolia Testnet",
    rpcUrl: process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL || "",
  },
}

export const ROLES = {
  NONE: 0,
  CANDIDATE: 1,
  EMPLOYER: 2,
  ISSUER: 3,
} as const

export const ROLE_NAMES = {
  [ROLES.NONE]: "Chưa đăng ký",
  [ROLES.CANDIDATE]: "Ứng viên",
  [ROLES.EMPLOYER]: "Nhà tuyển dụng",
  [ROLES.ISSUER]: "Tổ chức xác minh",
} as const

export const APPLICATION_STATUS = {
  PENDING: 0,
  REVIEWING: 1,
  VERIFICATION_REQUESTED: 2,
  VERIFIED: 3,
  ACCEPTED: 4,
  REJECTED: 5,
} as const

export const APPLICATION_STATUS_NAMES = {
  [APPLICATION_STATUS.PENDING]: "Đang chờ",
  [APPLICATION_STATUS.REVIEWING]: "Đang xem xét",
  [APPLICATION_STATUS.VERIFICATION_REQUESTED]: "Yêu cầu xác minh",
  [APPLICATION_STATUS.VERIFIED]: "Đã xác minh",
  [APPLICATION_STATUS.ACCEPTED]: "Đã chấp nhận",
  [APPLICATION_STATUS.REJECTED]: "Đã từ chối",
} as const

export const VERIFICATION_STATUS = {
  PENDING: 0,
  IN_PROGRESS: 1,
  APPROVED: 2,
  REJECTED: 3,
  CANCELLED: 4,
} as const

export const VERIFICATION_STATUS_NAMES = {
  [VERIFICATION_STATUS.PENDING]: "Đang chờ",
  [VERIFICATION_STATUS.IN_PROGRESS]: "Đang xác minh",
  [VERIFICATION_STATUS.APPROVED]: "Đã duyệt",
  [VERIFICATION_STATUS.REJECTED]: "Từ chối",
  [VERIFICATION_STATUS.CANCELLED]: "Đã hủy",
} as const
