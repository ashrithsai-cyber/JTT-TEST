export const PIP_SIZES = Object.freeze({
  XAUUSD: 0.01,
  BTCUSD: 1,
  ETHUSD: 0.01,
  XAGUSD: 0.001,
  USDCAD: 0.0001,
  GBPUSD: 0.0001,
  GBPJPY: 0.01,
  GBPAUD: 0.0001,
  GBPCHF: 0.0001,
  EURUSD: 0.0001,
});

export const CONTRACT_SIZES = Object.freeze({
  XAUUSD: 100,
  BTCUSD: 1,
  ETHUSD: 10,
  XAGUSD: 5000,
  USDCAD: 100000,
  GBPUSD: 100000,
  GBPJPY: 100000,
  GBPAUD: 100000,
  GBPCHF: 100000,
  EURUSD: 100000,
});

export const FUNDEDNEXT_CONTRACT_SIZES = Object.freeze({
  XAUUSD: 100,
  BTCUSD: 1,
  ETHUSD: 1,
  XAGUSD: 5000,
  USDCAD: 100000,
  GBPUSD: 100000,
  GBPJPY: 100000,
  GBPAUD: 100000,
  GBPCHF: 100000,
  EURUSD: 100000,
});

function positiveFinite(value, label) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) {
    throw new Error(`${label} must be a positive number.`);
  }
  return number;
}

export function calculatePips(pair, entryValue, exitValue) {
  const normalizedPair = String(pair).trim().toUpperCase().replace("/", "");
  const pipSize = Object.prototype.hasOwnProperty.call(PIP_SIZES, normalizedPair)
    ? PIP_SIZES[normalizedPair]
    : null;
  if (!pipSize) {
    throw new Error("Choose one of the supported pairs.");
  }
  const entry = Number(entryValue);
  const exit = Number(exitValue);
  if (!Number.isFinite(entry) || !Number.isFinite(exit)) {
    throw new Error("Enter valid entry and exit prices.");
  }
  return Number((Math.abs(exit - entry) / pipSize).toFixed(8));
}

export function calculateLotSize(pair, balanceValue, riskValue, entryValue, exitValue, quoteToUsdValue) {
  const normalizedPair = String(pair).trim().toUpperCase().replace("/", "");
  const hasContractSize = Object.prototype.hasOwnProperty.call(FUNDEDNEXT_CONTRACT_SIZES, normalizedPair);
  if (!hasContractSize) {
    throw new Error("Choose one of the supported pairs.");
  }
  const balance = positiveFinite(balanceValue, "Account balance");
  const risk = positiveFinite(riskValue, "Risk percentage");
  const entry = positiveFinite(entryValue, "Entry price");
  const exit = positiveFinite(exitValue, "Exit price");
  if (risk > 100) throw new Error("Risk percentage cannot exceed 100.");
  const priceMove = Math.abs(exit - entry);
  if (priceMove === 0) throw new Error("Entry and exit prices must differ.");
  const conversionRate = normalizedPair.endsWith("USD")
    ? 1
    : positiveFinite(quoteToUsdValue, "USD conversion rate");
  const riskAmount = balance * (risk / 100);
  const riskPerLot = priceMove * FUNDEDNEXT_CONTRACT_SIZES[normalizedPair] * conversionRate;
  const rawLotSize = riskAmount / riskPerLot;
  if (!Number.isFinite(rawLotSize)) throw new Error("These inputs produce an unsupported lot size.");
  return Number((Math.floor(rawLotSize * 100 + 1e-9) / 100).toFixed(2));
}

export function calculateProfitLoss(pair, directionValue, lotsValue, openValue, closeValue, quoteToUsdValue) {
  const normalizedPair = String(pair).trim().toUpperCase().replace("/", "");
  const hasContractSize = Object.prototype.hasOwnProperty.call(CONTRACT_SIZES, normalizedPair);
  if (!hasContractSize) {
    throw new Error("Choose one of the supported pairs.");
  }
  const lots = positiveFinite(lotsValue, "Position size");
  const open = positiveFinite(openValue, "Open price");
  const close = positiveFinite(closeValue, "Close price");
  const direction = String(directionValue).toLowerCase();
  if (direction !== "buy" && direction !== "sell") {
    throw new Error("Choose Buy or Sell.");
  }
  const conversionRate = normalizedPair.endsWith("USD")
    ? 1
    : positiveFinite(quoteToUsdValue, "USD conversion rate");
  const directionFactor = direction === "buy" ? 1 : -1;
  const profit = (close - open) * CONTRACT_SIZES[normalizedPair] * lots * directionFactor * conversionRate;
  return Number(profit.toFixed(8));
}
