require("dotenv").config();
const { ethers } = require("hardhat");

async function main() {
  // Use the Amoy CLT token and LayerZero endpoint
  const CLT_ADDRESS = process.env.CLT_AMOY;            // deployed CLT on Amoy
  const ENDPOINT_ADDRESS = process.env.LZ_ENDPOINT_AMOY;

  if (!CLT_ADDRESS || !ENDPOINT_ADDRESS) {
    throw new Error("CLT_AMOY or LZ_ENDPOINT_AMOY missing in .env");
  }

  console.log("Deploying CrossChainPool on Amoy...");

  const Pool = await ethers.getContractFactory("CrossChainPool");
  const pool = await Pool.deploy(CLT_ADDRESS, ENDPOINT_ADDRESS);

  await pool.waitForDeployment();

  const address = await pool.getAddress();
  console.log("CrossChainPool on Amoy deployed to:", address);

  // Optionally, save the deployed address to .env or a file
  console.log("Add this to your .env as POOL_B_ADDRESS=", address);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});