import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateLotSize,
  calculatePips,
  calculateProfitLoss,
} from "../src/lib/calculators.js";

test("pip calculator applies the configured pip size for every supported pair", () => {
  assert.ok(Math.abs(calculatePips("EUR/USD", 1.085, 1.09) - 50) < 1e-8);
  assert.equal(calculatePips("GBPJPY", 150.25, 150.5), 25);
  assert.equal(calculatePips("XAUUSD", 2300, 2300.25), 25);
  assert.equal(calculatePips("XAGUSD", 29.5, 29.525), 25);
  assert.equal(calculatePips("BTCUSD", 60000, 60025), 25);
  assert.equal(calculatePips("ETHUSD", 3000, 3000.25), 25);
  assert.equal(calculatePips("USDCAD", 1.35, 1.3525), 25);
  assert.equal(calculatePips("GBPUSD", 1.27, 1.2725), 25);
  assert.equal(calculatePips("GBPAUD", 1.9, 1.9025), 25);
  assert.equal(calculatePips("GBPCHF", 1.12, 1.1225), 25);
  assert.equal(calculatePips("EURUSD", 1.08, 1.0825), 25);
});

test("pip calculator rejects unsupported pairs and invalid prices", () => {
  assert.throws(() => calculatePips("USDJPY", 150, 151), /supported pairs/i);
  assert.throws(() => calculatePips("EUR/USD", "invalid", 1.1), /valid entry and exit prices/i);
});

test("lot-size calculator uses FundedNext contract sizes and price-based risk", () => {
  assert.equal(calculateLotSize("EURUSD", 100000, 1, 1.08, 1.078), 5);
  assert.equal(calculateLotSize("EURUSD", 10000, 1, 1.08, 1.078), 0.5);
  assert.equal(calculateLotSize("EURUSD", 10000, 1, 1.08, 1.0783), 0.58);
  assert.equal(calculateLotSize("GBPUSD", 10000, 1, 1.27, 1.2699), 10);
  assert.equal(calculateLotSize("XAUUSD", 100000, 1, 3000, 2999), 10);
  assert.equal(calculateLotSize("XAGUSD", 100000, 1, 30, 29.99), 20);
  assert.equal(calculateLotSize("BTCUSD", 100000, 1, 60000, 59900), 10);
  assert.equal(calculateLotSize("ETHUSD", 100000, 1, 3000, 2990), 100);
  assert.equal(calculateLotSize("USDCAD", 10000, 1, 1.35, 1.351, 0.74), 1.35);
  assert.equal(calculateLotSize("GBPJPY", 10000, 1, 150, 150.01, 0.0062), 16.12);
  assert.equal(calculateLotSize("GBPAUD", 10000, 1, 1.9, 1.9001, 0.67), 14.92);
  assert.equal(calculateLotSize("GBPCHF", 10000, 1, 1.1, 1.1001, 1.15), 8.69);
});

test("profit calculator follows the broker's gross price-movement formula", () => {
  assert.equal(calculateProfitLoss("GBPUSD", "buy", 8, 1.2714, 1.27165), 200);
  assert.equal(calculateProfitLoss("GBPUSD", "sell", 8, 1.2714, 1.27165), -200);
  assert.equal(calculateProfitLoss("XAUUSD", "buy", 1, 2300, 2300.01), 1);
  assert.equal(calculateProfitLoss("XAGUSD", "buy", 1, 29.5, 29.501), 5);
  assert.equal(calculateProfitLoss("BTCUSD", "buy", 1, 60000, 60001), 1);
  assert.equal(calculateProfitLoss("ETHUSD", "buy", 1, 3000, 3001), 10);
  assert.equal(calculateProfitLoss("USDCAD", "buy", 1, 1.35, 1.351, 0.74), 74);
  assert.equal(calculateProfitLoss("GBPJPY", "buy", 1, 150, 150.01, 0.0062), 6.2);
  assert.equal(calculateProfitLoss("GBPAUD", "buy", 1, 1.9, 1.9001, 0.67), 6.7);
  assert.equal(calculateProfitLoss("GBPCHF", "buy", 1, 1.1, 1.1001, 1.15), 11.5);
  assert.equal(calculateProfitLoss("EURUSD", "buy", 1, 1.08, 1.0801), 10);
});

test("position size inputs must be valid and within risk bounds", () => {
  assert.throws(() => calculateLotSize("EURUSD", 10000, 101, 1.08, 1.078), /cannot exceed/i);
  assert.throws(() => calculateLotSize("USDJPY", 10000, 1, 150, 149), /supported pairs/i);
  assert.throws(() => calculateLotSize("GBPJPY", 10000, 1, 190, 191), /USD conversion rate/i);
  assert.throws(() => calculateLotSize("EURUSD", 10000, 1, 1.08, 1.08), /must differ/i);
  assert.throws(() => calculateProfitLoss("USDJPY", "buy", 1, 1, 2), /supported pairs/i);
  assert.throws(() => calculateProfitLoss("GBPJPY", "buy", 1, 190, 191), /USD conversion rate/i);
  assert.throws(() => calculateProfitLoss("GBPUSD", "hold", 1, 1, 2), /Buy or Sell/i);
  assert.throws(() => calculateProfitLoss("GBPUSD", "buy", 0, 1, 2), /positive number/i);
});
