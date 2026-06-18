// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./RoleManager.sol";
import "./CVManager.sol";

/**
 * @title VerificationManager
 * @dev Quản lý quy trình xác minh CV bởi Issuer
 */
contract VerificationManager {
    RoleManager public roleManager;
    CVManager public cvManager;
    
    // Cấu trúc Verification Request
    struct VerificationRequest {
        uint256 id;
        uint256 applicationId;
        uint256 cvId;
        address candidate;
        address employer;
        address assignedIssuer;
        VerificationStatus status;
        string issuerNote;
        uint256 requestedAt;
        uint256 completedAt;
    }
    
    // Trạng thái xác minh
    enum VerificationStatus {
        Pending,        // Đang chờ xử lý
        InProgress,     // Đang xác minh
        Approved,       // Đã duyệt (hợp lệ)
        Rejected,       // Từ chối (không hợp lệ)
        Cancelled       // Đã hủy
    }
    
    // Mappings
    mapping(uint256 => VerificationRequest) public verificationRequests;
    mapping(uint256 => uint256) public applicationToVerification;  // applicationId => verificationId
    mapping(address => uint256[]) public issuerVerifications;
    
    // Counter
    uint256 public verificationCounter;
    
    // Events
    event VerificationCreated(uint256 indexed verificationId, uint256 indexed applicationId, uint256 indexed cvId);
    event VerificationAssigned(uint256 indexed verificationId, address indexed issuer);
    event VerificationCompleted(uint256 indexed verificationId, VerificationStatus status);
    event VerificationCancelled(uint256 indexed verificationId);
    
    modifier onlyEmployer() {
        require(roleManager.isEmployer(msg.sender), "Only employers can perform this action");
        _;
    }
    
    modifier onlyIssuer() {
        require(roleManager.isIssuer(msg.sender), "Only issuers can perform this action");
        _;
    }
    
    modifier onlyAssignedIssuer(uint256 _verificationId) {
        require(
            verificationRequests[_verificationId].assignedIssuer == msg.sender,
            "Not assigned to this verification"
        );
        _;
    }
    
    constructor(address _roleManagerAddress, address _cvManagerAddress) {
        roleManager = RoleManager(_roleManagerAddress);
        cvManager = CVManager(_cvManagerAddress);
    }
    
    /**
     * @dev Tạo yêu cầu xác minh mới (được gọi khi employer request verification)
     */
    function createVerificationRequest(uint256 _applicationId) external onlyEmployer returns (uint256) {
        require(
            applicationToVerification[_applicationId] == 0,
            "Verification already exists for this application"
        );
        
        CVManager.Application memory app = cvManager.getApplication(_applicationId);
        require(app.employer == msg.sender, "Not your application");
        
        verificationCounter++;
        uint256 newVerificationId = verificationCounter;
        
        verificationRequests[newVerificationId] = VerificationRequest({
            id: newVerificationId,
            applicationId: _applicationId,
            cvId: app.cvId,
            candidate: app.candidate,
            employer: msg.sender,
            assignedIssuer: address(0),
            status: VerificationStatus.Pending,
            issuerNote: "",
            requestedAt: block.timestamp,
            completedAt: 0
        });
        
        applicationToVerification[_applicationId] = newVerificationId;
        
        emit VerificationCreated(newVerificationId, _applicationId, app.cvId);
        
        return newVerificationId;
    }
    
    /**
     * @dev Issuer nhận yêu cầu xác minh
     */
    function claimVerification(uint256 _verificationId) external onlyIssuer {
        VerificationRequest storage request = verificationRequests[_verificationId];
        require(request.id != 0, "Verification does not exist");
        require(request.status == VerificationStatus.Pending, "Verification not pending");
        require(request.assignedIssuer == address(0), "Already assigned");
        
        request.assignedIssuer = msg.sender;
        request.status = VerificationStatus.InProgress;
        
        issuerVerifications[msg.sender].push(_verificationId);
        
        emit VerificationAssigned(_verificationId, msg.sender);
    }
    
    /**
     * @dev Issuer hoàn thành xác minh
     */
    function completeVerification(
        uint256 _verificationId,
        bool _isApproved,
        string memory _note
    ) external onlyIssuer onlyAssignedIssuer(_verificationId) {
        VerificationRequest storage request = verificationRequests[_verificationId];
        require(request.status == VerificationStatus.InProgress, "Not in progress");
        
        request.status = _isApproved ? VerificationStatus.Approved : VerificationStatus.Rejected;
        request.issuerNote = _note;
        request.completedAt = block.timestamp;
        
        // Nếu được duyệt, cập nhật CV và application
        if (_isApproved) {
            cvManager.markCVVerified(request.cvId);
            cvManager.markApplicationVerified(request.applicationId);
        }
        
        emit VerificationCompleted(_verificationId, request.status);
    }
    
    /**
     * @dev Hủy yêu cầu xác minh (chỉ employer)
     */
    function cancelVerification(uint256 _verificationId) external onlyEmployer {
        VerificationRequest storage request = verificationRequests[_verificationId];
        require(request.id != 0, "Verification does not exist");
        require(request.employer == msg.sender, "Not your verification");
        require(
            request.status == VerificationStatus.Pending || request.status == VerificationStatus.InProgress,
            "Cannot cancel"
        );
        
        request.status = VerificationStatus.Cancelled;
        
        emit VerificationCancelled(_verificationId);
    }
    
    /**
     * @dev Lấy thông tin verification request
     */
    function getVerificationRequest(uint256 _verificationId) external view returns (VerificationRequest memory) {
        require(verificationRequests[_verificationId].id != 0, "Verification does not exist");
        return verificationRequests[_verificationId];
    }
    
    /**
     * @dev Lấy verification ID từ application ID
     */
    function getVerificationByApplication(uint256 _applicationId) external view returns (uint256) {
        return applicationToVerification[_applicationId];
    }
    
    /**
     * @dev Lấy danh sách verifications của một issuer
     */
    function getIssuerVerifications(address _issuer) external view returns (uint256[] memory) {
        return issuerVerifications[_issuer];
    }
    
    /**
     * @dev Lấy tất cả pending verifications
     */
    function getPendingVerifications() external view returns (VerificationRequest[] memory) {
        uint256 count = 0;
        
        // Đếm số pending
        for (uint256 i = 1; i <= verificationCounter; i++) {
            if (verificationRequests[i].status == VerificationStatus.Pending) {
                count++;
            }
        }
        
        // Tạo mảng kết quả
        VerificationRequest[] memory pending = new VerificationRequest[](count);
        uint256 index = 0;
        
        for (uint256 i = 1; i <= verificationCounter; i++) {
            if (verificationRequests[i].status == VerificationStatus.Pending) {
                pending[index] = verificationRequests[i];
                index++;
            }
        }
        
        return pending;
    }
    
    /**
     * @dev Lấy statistics
     */
    function getStats() external view returns (
        uint256 totalRequests,
        uint256 pendingCount,
        uint256 completedCount,
        uint256 approvedCount,
        uint256 rejectedCount
    ) {
        totalRequests = verificationCounter;
        
        for (uint256 i = 1; i <= verificationCounter; i++) {
            VerificationStatus status = verificationRequests[i].status;
            if (status == VerificationStatus.Pending) {
                pendingCount++;
            } else if (status == VerificationStatus.Approved) {
                completedCount++;
                approvedCount++;
            } else if (status == VerificationStatus.Rejected) {
                completedCount++;
                rejectedCount++;
            }
        }
    }
}
