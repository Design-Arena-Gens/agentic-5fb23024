const hre = require("hardhat");

async function main() {
  console.log("Deploying EnergyForecast contract...");

  // Get the contract factory
  const EnergyForecast = await hre.ethers.getContractFactory("EnergyForecast");

  // Deploy the contract
  const energyForecast = await EnergyForecast.deploy();

  await energyForecast.waitForDeployment();

  const address = await energyForecast.getAddress();

  console.log(`EnergyForecast deployed to: ${address}`);

  // Deploy initial model version
  const modelHash = hre.ethers.id("LSTM_v1.0_initial");
  const version = "1.0.0";
  const accuracy = 9830; // 98.30%

  console.log("\nDeploying initial model version...");
  const tx = await energyForecast.deployModelVersion(modelHash, version, accuracy);
  await tx.wait();

  console.log("Initial model version deployed");

  // Get and display statistics
  const stats = await energyForecast.getStatistics();
  console.log("\nContract Statistics:");
  console.log(`- Total Predictions: ${stats.totalPredictions}`);
  console.log(`- Total Models: ${stats.totalModels}`);
  console.log(`- Current Block: ${stats.currentBlock}`);
  console.log(`- Owner: ${stats.contractOwner}`);

  // Verification instructions
  console.log("\n=== Deployment Complete ===");
  console.log(`\nTo verify on Etherscan, run:`);
  console.log(`npx hardhat verify --network <network> ${address}`);

  console.log(`\nUpdate the contract address in your frontend:`);
  console.log(`lib/contracts.ts: ENERGY_FORECAST_CONTRACT_ADDRESS = "${address}"`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
