const { ethers } = require("hardhat");

async function main() {
  const CLT = await ethers.getContractFactory("CLT");
  const clt = await CLT.deploy();

  await clt.waitForDeployment();   // ✅ ethers v6 fix

  const address = await clt.getAddress();

  console.log("CLT deployed to:", address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});