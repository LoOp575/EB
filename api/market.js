const BASE = "https://fapi.binance.com";

function send(res, data, status = 200) {
  res.statusCode = status;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "s-maxage=30, stale-while-revalidate=60");
  res.end(JSON.stringify(data));
}

export default async function handler(req, res) {
  const url = new URL(req.url || "/", `https://${req.headers.host || "localhost"}`);
  const symbol = (url.searchParams.get("symbol") || "BTCUSDT").toUpperCase();
  const interval = url.searchParams.get("interval") || "1d";
  const limit = Math.min(150, Math.max(40, Number(url.searchParams.get("limit") || 100)));
  if (!/^[A-Z0-9]{5,20}$/.test(symbol) || !["1d", "4h", "1h"].includes(interval)) {
    return send(res, { error: "Invalid symbol or interval." }, 400);
  }
  try {
    const endpoint = new URL("/fapi/v1/klines", BASE);
    endpoint.search = new URLSearchParams({ symbol, interval, limit: String(limit) }).toString();
    const response = await fetch(endpoint, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(20000) });
    const payload = await response.json();
    if (!response.ok) return send(res, { error: payload.msg || "Binance market data unavailable.", upstreamStatus: response.status }, response.status);
    if (!Array.isArray(payload) || payload.length < 40) return send(res, { error: "Insufficient candle history." }, 422);
    const candles = payload.map(k => ({
      time: Number(k[0]), open: Number(k[1]), high: Number(k[2]), low: Number(k[3]),
      close: Number(k[4]), volume: Number(k[5]), quoteVolume: Number(k[7]),
      takerBuyBase: Number(k[9]), takerBuyQuote: Number(k[10])
    }));
    return send(res, { symbol, interval, source: "Binance USD-M Futures", fetchedAt: Date.now(), candles });
  } catch (error) {
    return send(res, { error: error.name === "TimeoutError" ? "Market data request timed out." : "Unable to retrieve market data." }, 502);
  }
}
