// liveMarket: tries Coinbase -> Kraken -> Coingecko (all keyless)
export async function liveMarket(symbol = 'SOL') {
  const base = symbol.replace(/USDC?$|USDT$/i, '').toUpperCase() || 'SOL';
  const sources = [
    { name: 'Coinbase', url: `https://api.exchange.coinbase.com/products/${base}-USD/candles?granularity=3600`,
      parse: j => j.map(r => r[4]).reverse() },
    { name: 'Kraken', url: `https://api.kraken.com/0/public/OHLC?pair=${base}USD&interval=60`,
      parse: j => Object.values(j.result)[0].map(r => parseFloat(r[4])) },
    { name: 'CoinGecko', url: `https://api.coingecko.com/api/v3/coins/solana/ohlc?vs_currency=usd&days=7`,
      parse: j => j.map(r => r[4]) },
  ];
  for (const s of sources) {
    try {
      const res = await fetch(s.url, { headers: { 'User-Agent': 'pm-skill' } });
      if (!res.ok) continue;
      const closes = s.parse(await res.json()).filter(Number.isFinite).slice(-168);
      if (closes.length < 24) continue;
      const price = closes[closes.length - 1];
      const rets = [];
      for (let i = 1; i < closes.length; i++) rets.push(Math.log(closes[i] / closes[i - 1]));
      const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
      const varh = rets.reduce((a, b) => a + (b - mean) ** 2, 0) / (rets.length - 1);
      const sigmaAnnual = Math.sqrt(varh) * Math.sqrt(24 * 365);
      return { price, sigmaAnnual, hours: closes.length, source: s.name };
    } catch { /* next source */ }
  }
  throw new Error('all price sources failed (check network/DNS)');
}
