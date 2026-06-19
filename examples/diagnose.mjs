#!/usr/bin/env node
import { liveMarket } from './_fetch.mjs';

function exitProbability(pa, pb, p, sigmaAnnual, horizonHours, terms = 8) {
  const a = Math.log(pa), b = Math.log(pb), x0 = Math.log(p);
  if (x0 <= a || x0 >= b) return 1;
  const u = (x0 - a) / (b - a);
  const H = horizonHours / (24 * 365);
  const tau = (sigmaAnnual ** 2 * H) / (b - a) ** 2;
  let S = 0;
  for (let k = 0; k < terms; k++) { const m = 2 * k + 1;
    S += (4 / (m * Math.PI)) * Math.sin(m * Math.PI * u) * Math.exp(-((m * m * Math.PI ** 2 * tau) / 2)); }
  return Math.min(1, Math.max(0, 1 - S));
}
function amounts(L, pa, pb, p) {
  const pc = Math.min(Math.max(p, pa), pb);
  return { x: L * (1 / Math.sqrt(pc) - 1 / Math.sqrt(pb)), y: L * (Math.sqrt(pc) - Math.sqrt(pa)) };
}
const pct = x => (x * 100).toFixed(1) + '%';
const usd = x => (x < 0 ? '-$' : '$') + Math.abs(x).toFixed(2);

async function main() {
  const symbol  = (process.argv[2] || 'SOL').toUpperCase();
  const bandPct = parseFloat(process.argv[3] || '5') / 100;
  const { price, sigmaAnnual, hours, source } = await liveMarket(symbol);

  const entry    = parseFloat(process.argv[4] || (price * 0.97).toFixed(2));
  const notional = parseFloat(process.argv[5] || '10000');
  const fees     = parseFloat(process.argv[6] || (notional * 0.004).toFixed(2));

  const pa = entry * (1 - bandPct), pb = entry * (1 + bandPct);
  const inRange = price >= pa && price <= pb;

  const unit = amounts(1, pa, pb, entry);
  const L = notional / (unit.x * entry + unit.y);
  const h0 = amounts(L, pa, pb, entry);
  const h1 = amounts(L, pa, pb, price);
  const value = h1.x * price + h1.y;
  const hodl  = h0.x * price + h0.y;
  const ilPct = value / hodl - 1, ilValue = value - hodl;
  const feeCover = fees / Math.max(Math.abs(ilValue), 1e-9);
  const net = fees + ilValue;

  const bar = '-'.repeat(60);
  console.log(`\n${bar}`);
  console.log(`  CLMM POSITION DIAGNOSTIC   --   ${symbol}/USD`);
  console.log(`${bar}`);
  console.log(`  live market (${source}, last ${hours}h)`);
  console.log(`    price             ${usd(price)}      annualized vol  ${pct(sigmaAnnual)}`);
  console.log(`  position  (opened ${usd(entry)}, notional ${usd(notional)})`);
  console.log(`    range             [${usd(pa)} , ${usd(pb)}]   (band +-${pct(bandPct)} at open)`);
  console.log(`    status            ${inRange ? 'IN RANGE -- earning fees' : 'OUT OF RANGE -- earning $0'}`);
  console.log(`${bar}`);
  if (inRange) {
    console.log(`  RANGE-EXIT PROBABILITY  (first-passage through the band)`);
    for (const h of [1, 6, 24, 72]) {
      const p = exitProbability(pa, pb, price, sigmaAnnual, h);
      console.log(`    next ${String(h).padStart(2)}h   ${'#'.repeat(Math.round(p*30)).padEnd(30,'.')}  ${pct(p)}`);
    }
  } else {
    console.log(`  RANGE EXITED -- position converted to a single asset, fees stopped.`);
    console.log(`  Every hour out of range is pure opportunity cost vs an active range.`);
  }
  console.log(`${bar}`);
  console.log(`  NET P&L vs HODL`);
  console.log(`    impermanent loss  ${pct(ilPct)}   (${usd(ilValue)})`);
  console.log(`    fees accrued      ${usd(fees)}`);
  console.log(`    FEE COVERAGE      ${feeCover.toFixed(2)}x   ->  ${feeCover >= 1 ? 'fees beat IL' : 'IL beats fees'}`);
  console.log(`    net vs hodl       ${usd(net)}`);
  console.log(`${bar}`);
  const exit24 = inRange ? exitProbability(pa, pb, price, sigmaAnnual, 24) : 1;
  let verdict;
  if (!inRange && feeCover < 1) verdict = 'BLEEDING -- out of range, IL > fees -> rebalance or close';
  else if (feeCover < 1)        verdict = 'BLEEDING -- fees not covering IL -> widen range or hedge delta';
  else if (exit24 > 0.5)        verdict = 'profitable but high exit-risk -> watch / pre-position rebalance';
  else                          verdict = 'HEALTHY -> hold';
  console.log(`  VERDICT:  ${verdict}`);
  console.log(`${bar}\n`);
}
main().catch(e => { console.error('error:', e.message); process.exit(1); });
