require("dotenv").config();
const { ethers } = require("hardhat");

async function main() {

  // ---- Sepolia connection ----
  const providerSepolia = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC);
  const walletSepolia = new ethers.Wallet(process.env.PRIVATE_KEY, providerSepolia);

  const poolA = await ethers.getContractAt(
    "CrossChainPool",
    process.env.POOL_A_ADDRESS.trim(),
    walletSepolia
  );

  const token = await ethers.getContractAt(
    "IERC20",
    process.env.CLT_SEPOLIA.trim(),
    walletSepolia
  );

  const amount = ethers.parseUnits("100", 18);
  const CHAIN_ID_AMOY = Number(process.env.CHAIN_ID_AMOY);

  const network = await providerSepolia.getNetwork();
  console.log("Connected chain:", network.chainId.toString());

  // ---- Check balance ----
  const balance = await token.balanceOf(walletSepolia.address);
  console.log("Token balance:", ethers.formatUnits(balance, 18));

  // ---- Approve ----
  console.log("Approving CLT on Sepolia...");
  await (await token.approve(process.env.POOL_A_ADDRESS.trim(), amount)).wait();
  console.log("Approved!");

  // ---- Prepare payload manually (same as contract) ----
  const payload = ethers.AbiCoder.defaultAbiCoder().encode(
    ["address", "uint256"],
    [walletSepolia.address, amount]
  );

  const remoteAddressPacked = ethers.solidityPacked(
    ["address"],
    [process.env.POOL_B_ADDRESS.trim()]
  );

  // ---- Estimate LayerZero fee ----
  const endpoint = await ethers.getContractAt(
    "ILayerZeroEndpoint",
    process.env.LZ_ENDPOINT.trim(),
    walletSepolia
  );

  const feeData = await endpoint.estimateFees(
    CHAIN_ID_AMOY,
    process.env.POOL_A_ADDRESS.trim(),
    payload,
    false,
    "0x"
  );

  const nativeFee = feeData[0];

  console.log("Estimated LayerZero Fee:", ethers.formatEther(nativeFee));

  // ---- Send deposit with exact fee ----
  console.log("Sending cross-chain deposit...");

  const tx = await poolA.depositAndSend(
    amount,
    CHAIN_ID_AMOY,
    {
      value: nativeFee
    }
  );

  await tx.wait();

  console.log("Deposit sent successfully!");
}

main().catch((err) => {
  console.error("FULL ERROR:", err);
  process.exit(1);
});