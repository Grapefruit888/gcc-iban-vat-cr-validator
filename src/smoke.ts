import assert from 'node:assert/strict';
import { validateIban, validateSaudiCr, validateVat } from './validators.js';

const iban = validateIban('SA0380000000608010167519', 'SA');
assert.equal(iban.valid, true, 'Smoke 1 failed: valid Saudi IBAN rejected');
assert.equal(iban.bankName, 'Al Rajhi Bank', 'Smoke 1 failed: bank lookup mismatch');

const vat = validateVat('100123456789012', 'AE');
assert.equal(vat.valid, true, 'Smoke 2 failed: valid UAE TRN rejected');

const cr = validateSaudiCr('7001234567');
assert.equal(cr.valid, true, 'Smoke 3 failed: valid Saudi 700 unified CR rejected');

console.log('SMOKE TEST OK (3/3 samples passed)');
