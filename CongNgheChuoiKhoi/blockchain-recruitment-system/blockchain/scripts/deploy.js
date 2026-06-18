//blockchain\scripts\deploy.js
const hre = require("hardhat")

async function main() {
  console.log("Starting deployment...\n")

  const [deployer] = await hre.ethers.getSigners()
  console.log("Deploying contracts with account:", deployer.address)
  console.log("Account balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString())

  // Deploy RecruitmentSystem (sẽ tự động deploy tất cả contracts con)
  console.log("\n1. Deploying RecruitmentSystem...")
  const RecruitmentSystem = await hre.ethers.getContractFactory("RecruitmentSystem")
  const recruitmentSystem = await RecruitmentSystem.deploy()
  await recruitmentSystem.waitForDeployment()

  const recruitmentSystemAddress = await recruitmentSystem.getAddress()
  console.log("   RecruitmentSystem deployed to:", recruitmentSystemAddress)

  // Lấy địa chỉ các contracts con
  const [roleManagerAddr, jobPostingAddr, cvManagerAddr, verificationManagerAddr] =
    await recruitmentSystem.getContractAddresses()

  console.log("\n2. Sub-contracts deployed:")
  console.log("   RoleManager:", roleManagerAddr)
  console.log("   JobPosting:", jobPostingAddr)
  console.log("   CVManager:", cvManagerAddr)
  console.log("   VerificationManager:", verificationManagerAddr)

  // Lưu địa chỉ vào file
  const fs = require("fs")
  const deployedAddresses = {
    network: hre.network.name,
    chainId: hre.network.config.chainId,
    deployedAt: new Date().toISOString(),
    contracts: {
      RecruitmentSystem: recruitmentSystemAddress,
      RoleManager: roleManagerAddr,
      JobPosting: jobPostingAddr,
      CVManager: cvManagerAddr,
      VerificationManager: verificationManagerAddr,
    },
  }

  const deploymentsDir = "./deployments"
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir)
  }

  fs.writeFileSync(`${deploymentsDir}/${hre.network.name}.json`, JSON.stringify(deployedAddresses, null, 2))

  console.log("\n3. Deployment addresses saved to:", `${deploymentsDir}/${hre.network.name}.json`)
  console.log("\n✓ Deployment complete!")

  return deployedAddresses
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
