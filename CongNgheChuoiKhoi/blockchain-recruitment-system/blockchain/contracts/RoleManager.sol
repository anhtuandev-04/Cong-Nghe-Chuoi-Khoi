// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title RoleManager
 * @dev Quản lý vai trò người dùng trong hệ thống tuyển dụng
 * Các vai trò: Candidate (Ứng viên), Employer (Nhà tuyển dụng), Issuer (Tổ chức xác minh)
 */
contract RoleManager {
    // Định nghĩa các vai trò
    enum Role { None, Candidate, Employer, Issuer }
    
    // Mapping địa chỉ => vai trò
    mapping(address => Role) public userRoles;
    
    // Mapping địa chỉ => thông tin người dùng
    mapping(address => string) public userNames;
    mapping(address => string) public userEmails;
    
    // Danh sách địa chỉ theo vai trò
    address[] public candidates;
    address[] public employers;
    address[] public issuers;
    
    // Owner của contract
    address public owner;
    
    // Events
    event RoleAssigned(address indexed user, Role role, string name, string email);
    event RoleRevoked(address indexed user, Role previousRole);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }
    
    modifier onlyRole(Role _role) {
        require(userRoles[msg.sender] == _role, "Unauthorized role");
        _;
    }
    
    constructor() {
        owner = msg.sender;
    }
    
    /**
     * @dev Đăng ký vai trò cho người dùng
     * @param _role Vai trò muốn đăng ký (1: Candidate, 2: Employer, 3: Issuer)
     * @param _name Tên người dùng
     * @param _email Email người dùng
     */
    function registerRole(Role _role, string memory _name, string memory _email) external {
        require(_role != Role.None, "Invalid role");
        require(userRoles[msg.sender] == Role.None, "User already has a role");
        require(bytes(_name).length > 0, "Name required");
        require(bytes(_email).length > 0, "Email required");
        
        userRoles[msg.sender] = _role;
        userNames[msg.sender] = _name;
        userEmails[msg.sender] = _email;
        
        if (_role == Role.Candidate) {
            candidates.push(msg.sender);
        } else if (_role == Role.Employer) {
            employers.push(msg.sender);
        } else if (_role == Role.Issuer) {
            issuers.push(msg.sender);
        }
        
        emit RoleAssigned(msg.sender, _role, _name, _email);
    }
    
    /**
     * @dev Lấy vai trò của một địa chỉ
     */
    function getRole(address _user) external view returns (Role) {
        return userRoles[_user];
    }
    
    /**
     * @dev Lấy thông tin người dùng
     */
    function getUserInfo(address _user) external view returns (
        Role role,
        string memory name,
        string memory email
    ) {
        return (userRoles[_user], userNames[_user], userEmails[_user]);
    }
    
    /**
     * @dev Kiểm tra xem địa chỉ có phải Candidate không
     */
    function isCandidate(address _user) external view returns (bool) {
        return userRoles[_user] == Role.Candidate;
    }
    
    /**
     * @dev Kiểm tra xem địa chỉ có phải Employer không
     */
    function isEmployer(address _user) external view returns (bool) {
        return userRoles[_user] == Role.Employer;
    }
    
    /**
     * @dev Kiểm tra xem địa chỉ có phải Issuer không
     */
    function isIssuer(address _user) external view returns (bool) {
        return userRoles[_user] == Role.Issuer;
    }
    
    /**
     * @dev Lấy danh sách tất cả Candidates
     */
    function getAllCandidates() external view returns (address[] memory) {
        return candidates;
    }
    
    /**
     * @dev Lấy danh sách tất cả Employers
     */
    function getAllEmployers() external view returns (address[] memory) {
        return employers;
    }
    
    /**
     * @dev Lấy danh sách tất cả Issuers
     */
    function getAllIssuers() external view returns (address[] memory) {
        return issuers;
    }
    
    /**
     * @dev Thu hồi vai trò (chỉ owner)
     */
    function revokeRole(address _user) external onlyOwner {
        Role previousRole = userRoles[_user];
        require(previousRole != Role.None, "User has no role");
        
        userRoles[_user] = Role.None;
        delete userNames[_user];
        delete userEmails[_user];
        
        emit RoleRevoked(_user, previousRole);
    }
}
