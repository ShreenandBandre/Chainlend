require("dotenv").config();
const { ethers } = require("hardhat");

async function main() {
  // Connect to the Amoy network via RPC
  const provider = new ethers.JsonRpcProvider(process.env.AMOY_RPC);

  // Create a wallet from your private key (connect it to the provider)
  const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

  // Get balance via the provider
  const balance = await provider.getBalance(wallet.address);

  console.log("Wallet address:", wallet.address);
  console.log("Balance:", ethers.formatEther(balance), "MATIC");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});