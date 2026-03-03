const { ethers } = require("hardhat");

async function main() {
  const CLT_ADDRESS = "0xB220a5Fea1a2EAA47af33be40972ED33a393EBd6";

  const LendingPool = await ethers.getContractFactory("LendingPool");
  const pool = await LendingPool.deploy(CLT_ADDRESS);

  await pool.waitForDeployment();

  const address = await pool.getAddress();

  console.log("LendingPool deployed to:", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});