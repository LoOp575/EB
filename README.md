# EB Market Throat Scanner

Research prototype applying the Ellis–Bronnikov (EB) geometric profile to market-phase observations on Binance USD-M Futures.

## Scope

- Fetches public OHLCV futures candles from Binance.
- Computes log returns, quote-volume ratio, taker-buy pressure, and Jensen–Shannon divergence (JSD).
- Builds an **experimental market phase coordinate** from standardized return, log volume ratio, and buy pressure.
- Evaluates the original EB profile:
  - `r(l) = sqrt(b^2 + l^2)`
  - `K(l) = -b^2 / (b^2 + l^2)^2`
- Displays observations and a research dashboard.

## Scientific boundary

The EB equations are geometric equations. The market phase coordinate `l(t)` in this application is a proposed proxy, not a coordinate from general relativity. The mapping from market features to `l(t)` is an experimental hypothesis and is not established by the EB solution.

A near-zero phase coordinate or elevated JSD is **not proof of manipulation** and is not a validated prediction of a pump. This v0.1 is a descriptive prototype, not a trading signal. It does not yet perform the agreed 100-event / 100-control walk-forward study, statistical calibration, or multi-coin universe scan.

## Run locally

This is a Vercel static project with one serverless function.

```bash
npm install -g vercel
vercel dev
```

Open the local URL shown by Vercel.

## Deploy

Import `https://github.com/LoOp575/EB` into Vercel, framework preset **Other**, root directory `./`. Vercel will serve `index.html` and deploy `api/market.js` as a serverless function.

No API key is required for the public Binance market-data endpoint. Binance availability and regional access may vary.

## Next research milestones

1. Define and freeze the phase-coordinate specification before evaluating outcomes.
2. Build event and matched-control datasets with no look-ahead leakage.
3. Run walk-forward evaluation for 1-, 3-, and 7-day horizons.
4. Report precision, recall, false-positive rate, calibration, and baseline comparisons.
5. Only then consider multi-symbol live monitoring.
