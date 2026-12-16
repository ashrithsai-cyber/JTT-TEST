import { useState } from "react";
import {
  calculateLotSize,
  calculatePips,
  calculateProfitLoss,
  FUNDEDNEXT_CONTRACT_SIZES,
  PIP_SIZES,
} from "../lib/calculators.js";

const numberFormat = (value, digits = 2, minimumFractionDigits = 0) =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits: digits, minimumFractionDigits }).format(value);

function CalculatorForm({ id, title, description, number, symbol, onSubmit, children }) {
  return (
    <section className="calculator" aria-labelledby={`${id}-title`}>
      <div className="calculator-heading">
        <span className="calc-number">{number}</span>
        <span className="calc-symbol" aria-hidden="true">{symbol}</span>
      </div>
      <h3 id={`${id}-title`}>{title}</h3>
      <p>{description}</p>
      <form className="calc-form" onSubmit={onSubmit}>
        {children}
      </form>
    </section>
  );
}

function Result({ value, unit }) {
  return <output className="calc-result" aria-live="polite">{value}<span>{unit}</span></output>;
}

export function CalculatorTools() {
  const [results, setResults] = useState({ pip: "—", lots: "—", profit: "—" });
  const [errors, setErrors] = useState({});
  const [lotPair, setLotPair] = useState("EURUSD");
  const [lotUsdConversion, setLotUsdConversion] = useState("1");
  const [profitPair, setProfitPair] = useState("EURUSD");
  const [profitUsdConversion, setProfitUsdConversion] = useState("1");

  function submit(key, compute, unit, digits = 2, currency = false, minimumFractionDigits = 0) {
    return (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const values = Object.fromEntries(new FormData(form).entries());
      try {
        const answer = compute(values);
        const formatted = currency
          ? new Intl.NumberFormat(undefined, {
              style: "currency",
              currency: "USD",
              maximumFractionDigits: 2,
            }).format(answer)
          : numberFormat(answer, digits, minimumFractionDigits);
        setResults((current) => ({ ...current, [key]: formatted }));
        setErrors((current) => ({ ...current, [key]: "" }));
      } catch (error) {
        setErrors((current) => ({ ...current, [key]: error.message }));
      }
    };
  }

  return (
    <section className="section section-tools" id="tools">
      <div className="shell">
        <div className="section-heading tools-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-line"></span>A practical toolkit</p>
            <h2>Know your numbers.<br /><em>Before the trade.</em></h2>
          </div>
          <p className="heading-aside">Illustrative calculations for learning.<br />Always verify with your broker.</p>
        </div>
        <div className="calculator-grid">
          <CalculatorForm
            id="pip" title="Pip calculator" description="Estimate the pip distance between two prices."
            number="01" symbol="↔"
            onSubmit={submit("pip", ({ pair, entry, exit }) => calculatePips(pair, entry, exit), "pips", 1)}
          >
            <label>Currency pair
              <select name="pair" defaultValue="EURUSD" required>
                {Object.keys(PIP_SIZES).map((pair) => <option value={pair} key={pair}>{pair}</option>)}
              </select>
            </label>
            <div className="input-pair">
              <label>Entry price<input name="entry" type="number" step="any" placeholder="Enter price" required /></label>
              <label>Exit price<input name="exit" type="number" step="any" placeholder="Enter price" required /></label>
            </div>
            <p className="field-help">1 pip: 0.01 XAUUSD/ETHUSD, 0.001 XAGUSD, 1 BTCUSD, 0.01 GBPJPY, 0.0001 other FX pairs.</p>
            <button className="button button-outline" type="submit">Calculate pips <span aria-hidden="true">→</span></button>
            {errors.pip && <p className="calc-error" role="alert">{errors.pip}</p>}
            <Result value={results.pip} unit="pips" />
          </CalculatorForm>

          <CalculatorForm
            id="lot" title="Lot size calculator" description="Estimate position size from your planned risk."
            number="02" symbol="◉"
            onSubmit={submit("lots", ({ pair, balance, risk, entry, exit, quoteToUsd }) =>
              calculateLotSize(pair, balance, risk, entry, exit, quoteToUsd), "standard lots", 2, false, 2)}
          >
            <label>Account balance (USD)<span className="with-input"><span>$</span><input name="balance" type="number" min="0" step="any" placeholder="10,000" required /></span></label>
            <label>Currency pair
              <select
                name="pair"
                value={lotPair}
                onChange={(event) => {
                  const pair = event.target.value;
                  setLotPair(pair);
                  setLotUsdConversion(pair.endsWith("USD") ? "1" : "");
                }}
                required
              >
                {Object.keys(FUNDEDNEXT_CONTRACT_SIZES).map((pair) => <option value={pair} key={pair}>{pair}</option>)}
              </select>
            </label>
            <div className="input-pair">
              <label>Risk percentage<input name="risk" type="number" min="0.01" max="100" step="any" placeholder="1" required /></label>
              <label>Entry price<input name="entry" type="number" min="0.00000001" step="any" placeholder="Enter price" required /></label>
            </div>
            <label>Exit price<input name="exit" type="number" min="0.00000001" step="any" placeholder="Enter price" required /></label>
            {!lotPair.endsWith("USD") && (
              <label>USD per 1 {lotPair.slice(-3)}
                <span className="with-input"><span>$</span><input
                  name="quoteToUsd"
                  type="number"
                  min="0.00000001"
                  step="any"
                  placeholder="Current conversion rate"
                  value={lotUsdConversion}
                  onChange={(event) => setLotUsdConversion(event.target.value)}
                  required
                /></span>
              </label>
            )}
            <p className="field-help">Lot size = balance × risk % ÷ loss at exit for one lot. Enter the current quote-currency-to-USD rate for non-USD pairs.</p>
            <button className="button button-outline" type="submit">Calculate position <span aria-hidden="true">→</span></button>
            {errors.lots && <p className="calc-error" role="alert">{errors.lots}</p>}
            <Result value={results.lots} unit="standard lots" />
          </CalculatorForm>

          <CalculatorForm
            id="profit" title="Profit calculator" description="Estimate gross profit or loss from a trade’s price movement."
            number="03" symbol="⌁"
            onSubmit={submit("profit", ({ pair, direction, lots, open, close, quoteToUsd }) =>
              calculateProfitLoss(pair, direction, lots, open, close, quoteToUsd), "gross P/L", 2, true)}
          >
            <label>Currency pair
              <select
                name="pair"
                value={profitPair}
                onChange={(event) => {
                  const pair = event.target.value;
                  setProfitPair(pair);
                  setProfitUsdConversion(pair.endsWith("USD") ? "1" : "");
                }}
                required
              >
                {Object.keys(PIP_SIZES).map((pair) => <option value={pair} key={pair}>{pair}</option>)}
              </select>
            </label>
            <div className="input-pair">
              <label>Position size (lots)<input name="lots" type="number" min="0.0001" step="any" placeholder="0.10" required /></label>
              <label>Direction
                <select name="direction" defaultValue="buy" required>
                  <option value="buy">Buy</option>
                  <option value="sell">Sell</option>
                </select>
              </label>
            </div>
            <div className="input-pair">
              <label>Open price<input name="open" type="number" min="0.00000001" step="any" placeholder="Enter price" required /></label>
              <label>Close price<input name="close" type="number" min="0.00000001" step="any" placeholder="Enter price" required /></label>
            </div>
            {!profitPair.endsWith("USD") && (
              <label>USD per 1 {profitPair.slice(-3)}
                <span className="with-input"><span>$</span><input
                  name="quoteToUsd"
                  type="number"
                  min="0.00000001"
                  step="any"
                  placeholder="Current conversion rate"
                  value={profitUsdConversion}
                  onChange={(event) => setProfitUsdConversion(event.target.value)}
                  required
                /></span>
              </label>
            )}
            <p className="field-help">Gross USD P/L = price change × contract size × lots × conversion; direction sets the sign. Enter the current conversion for non-USD pairs. Swaps and fees are excluded.</p>
            <button className="button button-outline" type="submit">Calculate profit <span aria-hidden="true">→</span></button>
            {errors.profit && <p className="calc-error" role="alert">{errors.profit}</p>}
            <Result value={results.profit} unit="estimated gross P/L" />
          </CalculatorForm>
        </div>
        <p className="tool-disclaimer">Calculators are educational estimates only and do not account for spread, commission, swaps, slippage, or broker-specific contract sizes. Trading involves substantial risk.</p>
      </div>
    </section>
  );
}
