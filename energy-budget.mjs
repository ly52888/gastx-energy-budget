#!/usr/bin/env node
import { pathToFileURL } from 'node:url';

// Independent educational calculator; no wallet, order API, RPC, or signing.
// SUN amounts are integer decimals, and all arithmetic uses BigInt.
const SUN_PER_TRX = 1_000_000n;
const MAX_INPUT = (1n << 63n) - 1n;
const PACKS = Object.freeze([
  Object.freeze({ label: '65K', energy: 65_000n, rentalSun: 2_000_000n }),
  Object.freeze({ label: '131K', energy: 131_000n, rentalSun: 4_000_000n }),
]);
const FIELDS = new Set(['requiredEnergy', 'availableEnergy', 'energyFeeSun']);

function integer(value, name, min) {
  let parsed;
  if (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0) parsed = BigInt(value);
  else if (typeof value === 'string' && /^(0|[1-9][0-9]{0,18})$/.test(value)) parsed = BigInt(value);
  else throw new Error(`${name} must be a nonnegative decimal integer (large values as strings)`);
  if (parsed < min || parsed > MAX_INPUT) throw new Error(`${name} is out of range`);
  return parsed;
}

function formatSun(sun) {
  const sign = sun < 0n ? '-' : '';
  const amount = sun < 0n ? -sun : sun;
  return { sun: sun.toString(), trx: `${sign}${amount / SUN_PER_TRX}.${(amount % SUN_PER_TRX).toString().padStart(6, '0')}` };
}

const maxZero = n => n > 0n ? n : 0n;

export function compareEnergyBudget(input) {
  if (input === null || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).length !== FIELDS.size ||
      [...FIELDS].some(key => !Object.hasOwn(input, key)) || Object.keys(input).some(key => !FIELDS.has(key))) {
    throw new Error('Supply only requiredEnergy, availableEnergy, energyFeeSun; no wallet information is needed');
  }
  const required = integer(input.requiredEnergy, 'requiredEnergy', 1n);
  const available = integer(input.availableEnergy, 'availableEnergy', 0n);
  const rate = integer(input.energyFeeSun, 'energyFeeSun', 1n);
  const deficit = maxZero(required - available);
  const burnOnly = deficit * rate;
  return {
    kind: 'ENERGY_COST_ESTIMATE_ONLY',
    requiredEnergy: required.toString(), availableEnergy: available.toString(), energyFeeSun: rate.toString(),
    noRental: { energyShortfall: deficit.toString(), energyBurn: formatSun(burnOnly) },
    onePackOptions: PACKS.map(pack => {
      const remaining = maxZero(deficit - pack.energy);
      const estimatedBurn = remaining * rate;
      const energySubtotal = pack.rentalSun + estimatedBurn;
      return {
        pack: pack.label, packEnergy: pack.energy.toString(), termMinutes: 60,
        rentalPrice: formatSun(pack.rentalSun), residualEnergyShortfall: remaining.toString(),
        residualEnergyBurn: formatSun(estimatedBurn), energySubtotal: formatSun(energySubtotal),
        differenceVsBurnOnly: formatSun(burnOnly - energySubtotal),
        unusedRentalEnergyForThisCall: maxZero(pack.energy - deficit).toString(),
      };
    }),
    bandwidth: 'NOT_ESTIMATED',
    limitations: [
      'One planned smart-contract call and one delivered rental pack only. No multi-pack stacking or transfer-count guarantee.',
      'Energy subtotal excludes bandwidth, the rental-payment transaction, account activation, and any other fees.',
      'A positive difference is a rough Energy-only saving; a negative difference means the modeled rental costs more.',
      'Estimate the sender-side Energy requirement and current available resources again immediately before the real transfer.',
      'Actual Energy use, contract sharing, fee_limit, account state and price can change. This is not a quote, receipt or transaction.',
    ],
  };
}

// CLI takes a complete JSON object, not wallet addresses, keys, files or RPC URLs.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.length === 3 && ['--help', '-h'].includes(process.argv[2])) {
    console.log('node energy-budget.mjs \'{"requiredEnergy":65000,"availableEnergy":0,"energyFeeSun":100}\'\nInput is an explicitly supplied example; verify the current network fee. No network actions.');
  } else {
    try {
      if (process.argv.length !== 3 || process.argv[2].length > 4096) throw new Error('Provide one JSON object; use --help');
      console.log(JSON.stringify(compareEnergyBudget(JSON.parse(process.argv[2])), null, 2));
    } catch {
      // Do not echo raw invalid input (which may contain mistakenly pasted secrets).
      console.error('Invalid Energy budget input. Use --help. No transaction was created.');
      process.exitCode = 2;
    }
  }
}
