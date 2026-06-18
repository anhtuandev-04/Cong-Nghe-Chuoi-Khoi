// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./RoleManager.sol";
import "./JobPosting.sol";
import "./CVManager.sol";
import "./VerificationManager.sol";

/**
 * @title RecruitmentSystem
 * @dev Contract chính tích hợp tất cả các module
 * Đây là entry point cho hệ thống tuyển dụng blockchain
 */
contract RecruitmentSystem {
    RoleManager public roleManager;
    JobPosting public jobPosting;
    CVManager public cvManager;
    VerificationManager public verificationManager;
    
    address public owner;
    
    // Events
    event SystemInitialized(
        address roleManager,
        address jobPosting,
        address cvManager,
        address verificationManager
    );
    
    constructor() {
        owner = msg.sender;
        
        // Deploy tất cả contracts
        roleManager = new RoleManager();
        jobPosting = new JobPosting(address(roleManager));
        cvManager = new CVManager(address(roleManager), address(jobPosting));
        verificationManager = new VerificationManager(address(roleManager), address(cvManager));
        
        emit SystemInitialized(
            address(roleManager),
            address(jobPosting),
            address(cvManager),
            address(verificationManager)
        );
    }
    
    /**
     * @dev Lấy tất cả địa chỉ contracts
     */
    function getContractAddresses() external view returns (
        address _roleManager,
        address _jobPosting,
        address _cvManager,
        address _verificationManager
    ) {
        return (
            address(roleManager),
            address(jobPosting),
            address(cvManager),
            address(verificationManager)
        );
    }
    
    /**
     * @dev Lấy thống kê tổng quan hệ thống
     */
    function getSystemStats() external view returns (
        uint256 totalJobs,
        uint256 totalCVs,
        uint256 totalApplications,
        uint256 totalVerifications,
        uint256 totalCandidates,
        uint256 totalEmployers,
        uint256 totalIssuers
    ) {
        totalJobs = jobPosting.getTotalJobs();
        totalCVs = cvManager.cvCounter();
        totalApplications = cvManager.applicationCounter();
        totalVerifications = verificationManager.verificationCounter();
        
        address[] memory candidates = roleManager.getAllCandidates();
        address[] memory employers = roleManager.getAllEmployers();
        address[] memory issuers = roleManager.getAllIssuers();
        
        totalCandidates = candidates.length;
        totalEmployers = employers.length;
        totalIssuers = issuers.length;
    }
}
