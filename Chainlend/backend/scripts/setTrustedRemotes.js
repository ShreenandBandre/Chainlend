require("dotenv").config();
const { ethers } = require("hardhat");

async function main() {
  // --- Sepolia setup ---
  const providerSepolia = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC);
  const walletSepolia = new ethers.Wallet(process.env.PRIVATE_KEY, providerSepolia);
  const poolA = await ethers.getContractAt("CrossChainPool", process.env.POOL_A_ADDRESS, walletSepolia);

  // --- Amoy setup ---
  const providerAmoy = new ethers.JsonRpcProvider(process.env.AMOY_RPC);
  const walletAmoy = new ethers.Wallet(process.env.PRIVATE_KEY, providerAmoy);
  const poolB = await ethers.getContractAt("CrossChainPool", process.env.POOL_B_ADDRESS, walletAmoy);

  // LayerZero chain IDs
  const CHAIN_ID_SEPOLIA = parseInt(process.env.CHAIN_ID_SEPOLIA); // 10121
  const CHAIN_ID_AMOY = parseInt(process.env.CHAIN_ID_AMOY);       // 10109

  const coder = new ethers.AbiCoder();
  const encodedPoolB = coder.encode(["address"], [process.env.POOL_B_ADDRESS]);
  const encodedPoolA = coder.encode(["address"], [process.env.POOL_A_ADDRESS]);

  // Set trusted remote on Sepolia -> Amoy
  console.log("Setting Sepolia trusted remote to Amoy...");
  await (await poolA.setTrustedRemote(CHAIN_ID_AMOY, encodedPoolB)).wait();
  console.log("Sepolia -> Amoy trusted remote set!");

  // Set trusted remote on Amoy -> Sepolia
  console.log("Setting Amoy trusted remote to Sepolia...");
  await (await poolB.setTrustedRemote(CHAIN_ID_SEPOLIA, encodedPoolA)).wait();
  console.log("Amoy -> Sepolia trusted remote set!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});