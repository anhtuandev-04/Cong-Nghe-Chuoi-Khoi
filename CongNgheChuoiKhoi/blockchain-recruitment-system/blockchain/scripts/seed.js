const hre = require("hardhat")
const fs = require("fs")

async function main() {
  console.log("Starting seed data...\n")

  // Đọc địa chỉ đã deploy
  const network = hre.network.name
  const deploymentPath = `./deployments/${network}.json`

  if (!fs.existsSync(deploymentPath)) {
    console.error("Deployment file not found. Please run deploy.js first.")
    process.exit(1)
  }

  const deployment = JSON.parse(fs.readFileSync(deploymentPath, "utf8"))
  const { RoleManager, JobPosting, CVManager } = deployment.contracts

  // Lấy signers
  const [owner, candidate1, candidate2, employer1, employer2, issuer1] = await hre.ethers.getSigners()

  console.log("Signers:")
  console.log("  Owner:", owner.address)
  console.log("  Candidate1:", candidate1.address)
  console.log("  Candidate2:", candidate2.address)
  console.log("  Employer1:", employer1.address)
  console.log("  Employer2:", employer2.address)
  console.log("  Issuer1:", issuer1.address)

  // Kết nối contracts
  const roleManager = await hre.ethers.getContractAt("RoleManager", RoleManager)
  const jobPosting = await hre.ethers.getContractAt("JobPosting", JobPosting)
  const cvManager = await hre.ethers.getContractAt("CVManager", CVManager)

  // 1. Đăng ký vai trò
  console.log("\n1. Registering roles...")

  await roleManager.connect(candidate1).registerRole(1, "Nguyen Van A", "candidate1@email.com")
  console.log("   Registered Candidate1: Nguyen Van A")

  await roleManager.connect(candidate2).registerRole(1, "Tran Thi B", "candidate2@email.com")
  console.log("   Registered Candidate2: Tran Thi B")

  await roleManager.connect(employer1).registerRole(2, "Tech Corp", "hr@techcorp.com")
  console.log("   Registered Employer1: Tech Corp")

  await roleManager.connect(employer2).registerRole(2, "Startup Inc", "jobs@startup.com")
  console.log("   Registered Employer2: Startup Inc")

  await roleManager.connect(issuer1).registerRole(3, "University XYZ", "verify@university.edu")
  console.log("   Registered Issuer1: University XYZ")

  // 2. Tạo job postings
  console.log("\n2. Creating job postings...")

  await jobPosting.connect(employer1).createJob(
    "Senior Blockchain Developer",
    "We are looking for an experienced blockchain developer to build DeFi applications.",
    "3+ years Solidity, Smart Contract, Web3.js",
    "Ho Chi Minh City",
    hre.ethers.parseEther("0.5"), // Salary in ETH representation
  )
  console.log("   Created Job 1: Senior Blockchain Developer")

  await jobPosting
    .connect(employer1)
    .createJob(
      "Frontend React Developer",
      "Join our team to build beautiful UI/UX for blockchain applications.",
      "2+ years React, TypeScript, Web3 integration",
      "Remote",
      hre.ethers.parseEther("0.3"),
    )
  console.log("   Created Job 2: Frontend React Developer")

  await jobPosting
    .connect(employer2)
    .createJob(
      "Smart Contract Auditor",
      "Security-focused role to audit and review smart contracts.",
      "5+ years security, audit experience, Solidity mastery",
      "Ha Noi",
      hre.ethers.parseEther("0.8"),
    )
  console.log("   Created Job 3: Smart Contract Auditor")

  // 3. Upload CVs
  console.log("\n3. Uploading CVs...")

  await cvManager.connect(candidate1).uploadCV(
    "QmExample1Hash123456789", // IPFS hash
    "0xabc123def456", // Content hash
    "CV - Nguyen Van A - Blockchain Developer",
    "5 years experience in blockchain development, Solidity expert",
  )
  console.log("   Uploaded CV 1 for Nguyen Van A")

  await cvManager
    .connect(candidate2)
    .uploadCV(
      "QmExample2Hash987654321",
      "0xdef789ghi012",
      "CV - Tran Thi B - Full Stack Developer",
      "3 years experience in web development, React and Node.js",
    )
  console.log("   Uploaded CV 2 for Tran Thi B")

  // 4. Apply to jobs
  console.log("\n4. Applying to jobs...")

  await cvManager.connect(candidate1).applyToJob(1, 1) // Job 1, CV 1
  console.log("   Candidate1 applied to Job 1")

  await cvManager.connect(candidate1).applyToJob(3, 1) // Job 3, CV 1
  console.log("   Candidate1 applied to Job 3")

  await cvManager.connect(candidate2).applyToJob(2, 2) // Job 2, CV 2
  console.log("   Candidate2 applied to Job 2")

  console.log("\n✓ Seed data complete!")
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
