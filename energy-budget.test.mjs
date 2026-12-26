import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { compareEnergyBudget } from './energy-budget.mjs';
const compare = (requiredEnergy, availableEnergy = 0, energyFeeSun = 100) =>
  compareEnergyBudget({ requiredEnergy, availableEnergy, energyFeeSun });

test('65K example: explicit estimated fee, both separate rental choices', () => {
  const x = compare(65000);
  assert.deepEqual(x.noRental.energyBurn, { sun: '6500000', trx: '6.500000' });
  assert.equal(x.onePackOptions[0].energySubtotal.sun, '2000000');
  assert.equal(x.onePackOptions[0].differenceVsBurnOnly.sun, '4500000');
  assert.equal(x.onePackOptions[1].energySubtotal.sun, '4000000');
  assert.equal(x.onePackOptions[1].unusedRentalEnergyForThisCall, '66000');
});
test('131K lower pack leaves explicit 66K unpaid Energy; never 2-transfer assumption', () => {
  const x = compare(131000);
  assert.equal(x.onePackOptions[0].residualEnergyShortfall, '66000');
  assert.equal(x.onePackOptions[0].energySubtotal.sun, '8600000');
  assert.equal(x.onePackOptions[1].residualEnergyShortfall, '0');
  assert.equal(x.onePackOptions[1].energySubtotal.sun, '4000000');
  assert.equal(x.onePackOptions[1].termMinutes, 60);
});
test('existing wallet Energy offsets shortfall exactly', () => {
  const x = compare(131000, 60000, 100);
  assert.equal(x.noRental.energyShortfall, '71000');
  assert.equal(x.onePackOptions[0].residualEnergyShortfall, '6000');
  assert.equal(x.onePackOptions[0].energySubtotal.sun, '2600000');
});
test('enough Energy: rental can cost more, no forced purchase', () => {
  const x = compare(65000, 65001);
  assert.equal(x.noRental.energyBurn.sun, '0');
  assert.deepEqual(x.onePackOptions.map(p => p.differenceVsBurnOnly.trx), ['-2.000000','-4.000000']);
});
test('small shortfall / low fee: show signed negative difference', () => {
  const x = compare(1000, 0, 1);
  assert.equal(x.noRental.energyBurn.sun, '1000');
  assert.equal(x.onePackOptions[0].differenceVsBurnOnly.trx, '-1.999000');
});
test('explicit fee variation changes arithmetic; no implicit current fee', () => {
  const x = compare(65000, 0, 210);
  assert.equal(x.noRental.energyBurn.sun, '13650000');
  assert.throws(() => compareEnergyBudget({ requiredEnergy: 65000, availableEnergy: 0 }));
});
test('big integers preserve exact SUN arithmetic beyond safe JS numbers', () => {
  const x = compare('9223372036854775807', '1', '9');
  assert.equal(x.noRental.energyBurn.sun, '83010348331692982254');
  assert.equal(x.onePackOptions[1].residualEnergyShortfall, '9223372036854644806');
  assert.throws(() => compare(Number.MAX_SAFE_INTEGER + 1));
});
test('reject invalid numbers and unrelated or sensitive fields', () => {
  for (const v of [-1, 0, 0.1, NaN, Infinity, '01', '1e2', ' 65', '9223372036854775808', null, true]) assert.throws(() => compare(v));
  for (const v of [0, -1, null, '1e3']) assert.throws(() => compare(65000, 0, v));
  assert.throws(() => compare(65000, -1));
  assert.throws(() => compareEnergyBudget({ requiredEnergy: 65000, availableEnergy: 0, energyFeeSun: 100, wallet: 'private' }));
});
test('bandwidth and unverified receipt excluded explicitly', () => {
  const x = compare(65000);
  assert.equal(x.kind, 'ENERGY_COST_ESTIMATE_ONLY');
  assert.equal(x.bandwidth, 'NOT_ESTIMATED');
  assert.ok(x.limitations.some(s => s.includes('not a quote, receipt or transaction')));
  assert.equal(Object.hasOwn(x, 'paymentAddress'), false);
});
test('actual CLI help/valid/invalid input; never echoes invalid secret', () => {
  const path = fileURLToPath(new URL('./energy-budget.mjs', import.meta.url));
  const go = arg => spawnSync(process.execPath, [path, arg], { encoding: 'utf8' });
  const ok = go(JSON.stringify({ requiredEnergy: 65000, availableEnergy: 0, energyFeeSun: 100 }));
  assert.equal(ok.status, 0); assert.equal(JSON.parse(ok.stdout).noRental.energyBurn.sun, '6500000');
  assert.equal(go('--help').status, 0);
  const err = go('MADE-UP-SECRET-EXAMPLE');
  assert.equal(err.status, 2); assert.doesNotMatch(err.stderr + err.stdout, /MADE-UP-SECRET-EXAMPLE/);
});
