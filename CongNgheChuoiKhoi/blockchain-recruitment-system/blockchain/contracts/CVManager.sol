// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./RoleManager.sol";
import "./JobPosting.sol";

/**
 * @title CVManager
 * @dev Quản lý CV của ứng viên và workflow ứng tuyển
 */
contract CVManager {
    RoleManager public roleManager;
    JobPosting public jobPosting;
    
    // Cấu trúc CV
    struct CV {
        uint256 id;
        address candidate;
        string ipfsHash;        // Hash của file CV trên IPFS
        string contentHash;     // Hash nội dung CV để xác minh tính toàn vẹn
        string title;
        string summary;
        uint256 uploadedAt;
        bool isVerified;
    }
    
    // Cấu trúc Application (Ứng tuyển)
    struct Application {
        uint256 id;
        uint256 cvId;
        uint256 jobId;
        address candidate;
        address employer;
        ApplicationStatus status;
        uint256 appliedAt;
        uint256 updatedAt;
        string employerNote;
    }
    
    // Trạng thái ứng tuyển
    enum ApplicationStatus {
        Pending,            // Đang chờ xử lý
        Reviewing,          // Đang xem xét
        VerificationRequested,  // Yêu cầu xác minh
        Verified,           // Đã xác minh
        Accepted,           // Được chấp nhận
        Rejected            // Bị từ chối
    }
    
    // Mappings
    mapping(uint256 => CV) public cvs;
    mapping(address => uint256[]) public candidateCVs;
    mapping(uint256 => Application) public applications;
    mapping(address => uint256[]) public candidateApplications;
    mapping(uint256 => uint256[]) public jobApplications;  // jobId => applicationIds
    
    // Counters
    uint256 public cvCounter;
    uint256 public applicationCounter;
    
    // Events
    event CVUploaded(uint256 indexed cvId, address indexed candidate, string ipfsHash);
    event CVUpdated(uint256 indexed cvId, string newIpfsHash);
    event CVVerified(uint256 indexed cvId, address indexed issuer);
    event ApplicationSubmitted(uint256 indexed applicationId, uint256 indexed jobId, address indexed candidate);
    event ApplicationStatusChanged(uint256 indexed applicationId, ApplicationStatus newStatus);
    event VerificationRequested(uint256 indexed applicationId, uint256 indexed cvId);
    
    modifier onlyCandidate() {
        require(roleManager.isCandidate(msg.sender), "Only candidates can perform this action");
        _;
    }
    
    modifier onlyEmployer() {
        require(roleManager.isEmployer(msg.sender), "Only employers can perform this action");
        _;
    }
    
    modifier onlyCVOwner(uint256 _cvId) {
        require(cvs[_cvId].candidate == msg.sender, "Not CV owner");
        _;
    }
    
    constructor(address _roleManagerAddress, address _jobPostingAddress) {
        roleManager = RoleManager(_roleManagerAddress);
        jobPosting = JobPosting(_jobPostingAddress);
    }
    
    /**
     * @dev Upload CV mới
     */
    function uploadCV(
        string memory _ipfsHash,
        string memory _contentHash,
        string memory _title,
        string memory _summary
    ) external onlyCandidate returns (uint256) {
        require(bytes(_ipfsHash).length > 0, "IPFS hash required");
        require(bytes(_contentHash).length > 0, "Content hash required");
        require(bytes(_title).length > 0, "Title required");
        
        cvCounter++;
        uint256 newCvId = cvCounter;
        
        cvs[newCvId] = CV({
            id: newCvId,
            candidate: msg.sender,
            ipfsHash: _ipfsHash,
            contentHash: _contentHash,
            title: _title,
            summary: _summary,
            uploadedAt: block.timestamp,
            isVerified: false
        });
        
        candidateCVs[msg.sender].push(newCvId);
        
        emit CVUploaded(newCvId, msg.sender, _ipfsHash);
        
        return newCvId;
    }
    
    /**
     * @dev Cập nhật CV
     */
    function updateCV(
        uint256 _cvId,
        string memory _ipfsHash,
        string memory _contentHash,
        string memory _title,
        string memory _summary
    ) external onlyCandidate onlyCVOwner(_cvId) {
        require(cvs[_cvId].id != 0, "CV does not exist");
        
        CV storage cv = cvs[_cvId];
        cv.ipfsHash = _ipfsHash;
        cv.contentHash = _contentHash;
        cv.title = _title;
        cv.summary = _summary;
        cv.isVerified = false;  // Reset verification sau khi cập nhật
        
        emit CVUpdated(_cvId, _ipfsHash);
    }
    
    /**
     * @dev Ứng tuyển vào một job
     */
    function applyToJob(uint256 _jobId, uint256 _cvId) external onlyCandidate returns (uint256) {
        require(cvs[_cvId].id != 0, "CV does not exist");
        require(cvs[_cvId].candidate == msg.sender, "Not your CV");
        
        JobPosting.Job memory job = jobPosting.getJob(_jobId);
        require(job.isActive, "Job is not active");
        
        // Kiểm tra đã ứng tuyển chưa
        uint256[] memory myApplications = candidateApplications[msg.sender];
        for (uint256 i = 0; i < myApplications.length; i++) {
            require(
                applications[myApplications[i]].jobId != _jobId,
                "Already applied to this job"
            );
        }
        
        applicationCounter++;
        uint256 newApplicationId = applicationCounter;
        
        applications[newApplicationId] = Application({
            id: newApplicationId,
            cvId: _cvId,
            jobId: _jobId,
            candidate: msg.sender,
            employer: job.employer,
            status: ApplicationStatus.Pending,
            appliedAt: block.timestamp,
            updatedAt: block.timestamp,
            employerNote: ""
        });
        
        candidateApplications[msg.sender].push(newApplicationId);
        jobApplications[_jobId].push(newApplicationId);
        
        // Tăng số lượng ứng tuyển của job
        jobPosting.incrementApplicationCount(_jobId);
        
        emit ApplicationSubmitted(newApplicationId, _jobId, msg.sender);
        
        return newApplicationId;
    }
    
    /**
     * @dev Employer cập nhật trạng thái ứng tuyển
     */
    function updateApplicationStatus(
        uint256 _applicationId,
        ApplicationStatus _newStatus,
        string memory _note
    ) external onlyEmployer {
        Application storage app = applications[_applicationId];
        require(app.id != 0, "Application does not exist");
        require(app.employer == msg.sender, "Not your job application");
        
        app.status = _newStatus;
        app.updatedAt = block.timestamp;
        app.employerNote = _note;
        
        emit ApplicationStatusChanged(_applicationId, _newStatus);
    }
    
    /**
     * @dev Employer yêu cầu xác minh CV
     */
    function requestVerification(uint256 _applicationId) external onlyEmployer {
        Application storage app = applications[_applicationId];
        require(app.id != 0, "Application does not exist");
        require(app.employer == msg.sender, "Not your job application");
        require(
            app.status == ApplicationStatus.Pending || app.status == ApplicationStatus.Reviewing,
            "Invalid status for verification"
        );
        
        app.status = ApplicationStatus.VerificationRequested;
        app.updatedAt = block.timestamp;
        
        emit VerificationRequested(_applicationId, app.cvId);
        emit ApplicationStatusChanged(_applicationId, ApplicationStatus.VerificationRequested);
    }
    
    /**
     * @dev Lấy thông tin CV
     */
    function getCV(uint256 _cvId) external view returns (CV memory) {
        require(cvs[_cvId].id != 0, "CV does not exist");
        return cvs[_cvId];
    }
    
    /**
     * @dev Lấy danh sách CV của một candidate
     */
    function getCandidateCVs(address _candidate) external view returns (uint256[] memory) {
        return candidateCVs[_candidate];
    }
    
    /**
     * @dev Lấy thông tin ứng tuyển
     */
    function getApplication(uint256 _applicationId) external view returns (Application memory) {
        require(applications[_applicationId].id != 0, "Application does not exist");
        return applications[_applicationId];
    }
    
    /**
     * @dev Lấy danh sách ứng tuyển của một candidate
     */
    function getCandidateApplications(address _candidate) external view returns (uint256[] memory) {
        return candidateApplications[_candidate];
    }
    
    /**
     * @dev Lấy danh sách ứng tuyển của một job
     */
    function getJobApplications(uint256 _jobId) external view returns (uint256[] memory) {
        return jobApplications[_jobId];
    }
    
    /**
     * @dev Lấy tất cả applications đang chờ xác minh
     */
    function getPendingVerifications() external view returns (Application[] memory) {
        uint256 count = 0;
        
        // Đếm số applications cần xác minh
        for (uint256 i = 1; i <= applicationCounter; i++) {
            if (applications[i].status == ApplicationStatus.VerificationRequested) {
                count++;
            }
        }
        
        // Tạo mảng kết quả
        Application[] memory pending = new Application[](count);
        uint256 index = 0;
        
        for (uint256 i = 1; i <= applicationCounter; i++) {
            if (applications[i].status == ApplicationStatus.VerificationRequested) {
                pending[index] = applications[i];
                index++;
            }
        }
        
        return pending;
    }
    
    /**
     * @dev Đánh dấu CV đã xác minh (được gọi từ VerificationManager)
     */
    function markCVVerified(uint256 _cvId) external {
        cvs[_cvId].isVerified = true;
        emit CVVerified(_cvId, msg.sender);
    }
    
    /**
     * @dev Cập nhật application status sau khi xác minh
     */
    function markApplicationVerified(uint256 _applicationId) external {
        applications[_applicationId].status = ApplicationStatus.Verified;
        applications[_applicationId].updatedAt = block.timestamp;
        emit ApplicationStatusChanged(_applicationId, ApplicationStatus.Verified);
    }
}
