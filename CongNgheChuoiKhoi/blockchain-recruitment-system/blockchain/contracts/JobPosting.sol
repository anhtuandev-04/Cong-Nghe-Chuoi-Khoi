// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./RoleManager.sol";

/**
 * @title JobPosting
 * @dev Quản lý các tin tuyển dụng từ Employer
 */
contract JobPosting {
    RoleManager public roleManager;
    
    // Cấu trúc Job
    struct Job {
        uint256 id;
        address employer;
        string title;
        string description;
        string requirements;
        string location;
        uint256 salary;
        bool isActive;
        uint256 createdAt;
        uint256 applicationCount;
    }
    
    // Mapping jobId => Job
    mapping(uint256 => Job) public jobs;
    
    // Mapping employer => danh sách jobIds
    mapping(address => uint256[]) public employerJobs;
    
    // Danh sách tất cả jobIds
    uint256[] public allJobIds;
    
    // Counter cho job ID
    uint256 public jobCounter;
    
    // Events
    event JobCreated(uint256 indexed jobId, address indexed employer, string title);
    event JobUpdated(uint256 indexed jobId, string title);
    event JobDeactivated(uint256 indexed jobId);
    event JobActivated(uint256 indexed jobId);
    
    modifier onlyEmployer() {
        require(
            roleManager.isEmployer(msg.sender),
            "Only employers can perform this action"
        );
        _;
    }
    
    modifier onlyJobOwner(uint256 _jobId) {
        require(jobs[_jobId].employer == msg.sender, "Not job owner");
        _;
    }
    
    constructor(address _roleManagerAddress) {
        roleManager = RoleManager(_roleManagerAddress);
    }
    
    /**
     * @dev Tạo tin tuyển dụng mới
     */
    function createJob(
        string memory _title,
        string memory _description,
        string memory _requirements,
        string memory _location,
        uint256 _salary
    ) external onlyEmployer returns (uint256) {
        require(bytes(_title).length > 0, "Title required");
        require(bytes(_description).length > 0, "Description required");
        
        jobCounter++;
        uint256 newJobId = jobCounter;
        
        jobs[newJobId] = Job({
            id: newJobId,
            employer: msg.sender,
            title: _title,
            description: _description,
            requirements: _requirements,
            location: _location,
            salary: _salary,
            isActive: true,
            createdAt: block.timestamp,
            applicationCount: 0
        });
        
        employerJobs[msg.sender].push(newJobId);
        allJobIds.push(newJobId);
        
        emit JobCreated(newJobId, msg.sender, _title);
        
        return newJobId;
    }
    
    /**
     * @dev Cập nhật tin tuyển dụng
     */
    function updateJob(
        uint256 _jobId,
        string memory _title,
        string memory _description,
        string memory _requirements,
        string memory _location,
        uint256 _salary
    ) external onlyEmployer onlyJobOwner(_jobId) {
        require(jobs[_jobId].id != 0, "Job does not exist");
        
        Job storage job = jobs[_jobId];
        job.title = _title;
        job.description = _description;
        job.requirements = _requirements;
        job.location = _location;
        job.salary = _salary;
        
        emit JobUpdated(_jobId, _title);
    }
    
    /**
     * @dev Vô hiệu hóa tin tuyển dụng
     */
    function deactivateJob(uint256 _jobId) external onlyEmployer onlyJobOwner(_jobId) {
        require(jobs[_jobId].isActive, "Job already inactive");
        jobs[_jobId].isActive = false;
        emit JobDeactivated(_jobId);
    }
    
    /**
     * @dev Kích hoạt lại tin tuyển dụng
     */
    function activateJob(uint256 _jobId) external onlyEmployer onlyJobOwner(_jobId) {
        require(!jobs[_jobId].isActive, "Job already active");
        jobs[_jobId].isActive = true;
        emit JobActivated(_jobId);
    }
    
    /**
     * @dev Tăng số lượng ứng tuyển (được gọi từ CVManager)
     */
    function incrementApplicationCount(uint256 _jobId) external {
        jobs[_jobId].applicationCount++;
    }
    
    /**
     * @dev Lấy thông tin job
     */
    function getJob(uint256 _jobId) external view returns (Job memory) {
        require(jobs[_jobId].id != 0, "Job does not exist");
        return jobs[_jobId];
    }
    
    /**
     * @dev Lấy danh sách job của một employer
     */
    function getEmployerJobs(address _employer) external view returns (uint256[] memory) {
        return employerJobs[_employer];
    }
    
    /**
     * @dev Lấy tất cả job đang active
     */
    function getActiveJobs() external view returns (Job[] memory) {
        uint256 activeCount = 0;
        
        // Đếm số job active
        for (uint256 i = 0; i < allJobIds.length; i++) {
            if (jobs[allJobIds[i]].isActive) {
                activeCount++;
            }
        }
        
        // Tạo mảng kết quả
        Job[] memory activeJobs = new Job[](activeCount);
        uint256 index = 0;
        
        for (uint256 i = 0; i < allJobIds.length; i++) {
            if (jobs[allJobIds[i]].isActive) {
                activeJobs[index] = jobs[allJobIds[i]];
                index++;
            }
        }
        
        return activeJobs;
    }
    
    /**
     * @dev Lấy tổng số job
     */
    function getTotalJobs() external view returns (uint256) {
        return allJobIds.length;
    }
}
