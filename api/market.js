const BASE = "https://fapi.binance.com";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "s-maxage=30, stale-while-revalidate=60" }
  });
}

export default async function handler(request) {
  const url = new URL(request.url);
  const symbol = (url.searchParams.get("symbol") || "BTCUSDT").toUpperCase();
  const interval = url.searchParams.get("interval") || "1d";
  const limit = Math.min(150, Math.max(40, Number(url.searchParams.get("limit") || 100)));
  if (!/^[A-Z0-9]{5,20}$/.test(symbol) || !["1d", "4h", "1h"].includes(interval)) {
    return json({ error: "Invalid symbol or interval." }, 400);
  }
  try {
    const endpoint = new URL("/fapi/v1/klines", BASE);
    endpoint.search = new URLSearchParams({ symbol, interval, limit: String(limit) }).toString();
    const response = await fetch(endpoint, { headers: { "accept": "application/json" }, signal: AbortSignal.timeout(20000) });
    const payload = await response.json();
    if (!response.ok) return json({ error: payload.msg || "Binance market data unavailable.", upstreamStatus: response.status }, response.status);
    if (!Array.isArray(payload) || payload.length < 40) return json({ error: "Insufficient candle history." }, 422);
    const candles = payload.map(k => ({
      time: Number(k[0]), open: Number(k[1]), high: Number(k[2]), low: Number(k[3]),
      close: Number(k[4]), volume: Number(k[5]), quoteVolume: Number(k[7]),
      takerBuyBase: Number(k[9]), takerBuyQuote: Number(k[10])
    }));
    return json({ symbol, interval, source: "Binance USD-M Futures", fetchedAt: Date.now(), candles });
  } catch (error) {
    return json({ error: error.name === "TimeoutError" ? "Market data request timed out." : "Unable to retrieve market data." }, 502);
  }
}
