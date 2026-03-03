const { ethers } = require("hardhat");

async function main() {
  // Replace these with the actual deployed CLT token addresses on each chain
  const CLT_ADDRESS =process.env.CLT_SEPOLIA; 

  // Replace these with the LayerZero endpoint for the chain
  // Sepolia: 0x[Sepolia endpoint address], Amoy: 0x[Amoy endpoint address]
  const ENDPOINT_ADDRESS = process.env.LZ_ENDPOINT;

  console.log("Deploying CrossChainPool...");
  const Pool = await ethers.getContractFactory("CrossChainPool");
  const pool = await Pool.deploy(CLT_ADDRESS, ENDPOINT_ADDRESS);

  await pool.waitForDeployment();

  console.log("CrossChainPool deployed to:", await pool.getAddress());
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});