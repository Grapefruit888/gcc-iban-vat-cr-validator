import assert from 'node:assert/strict';
import { resolveInputItems, resolveItemCountry } from './input.js';
import { validateIban, validateSaudiCr, validateVat } from './validators.js';

// 1. Valid Saudi Al Rajhi IBAN
const saValid = validateIban('SA03 8000 0000 6080 1016 7519', 'SA');
assert.equal(saValid.valid, true);
assert.equal(saValid.bankCode, '80');
assert.equal(saValid.bankName, 'Al Rajhi Bank');
assert.equal(saValid.isSepa, false);
assert.equal(saValid.mod97Remainder, 1);

// 2. Bad checksum Saudi IBAN
const saBad = validateIban('SA9980000000608010167519', 'SA');
assert.equal(saBad.valid, false);
assert.ok(saBad.errors.some((e) => e.includes('Mod-97')));

// 3. Valid Oman IBAN (SWIFT Registry v101 example)
const omValid = validateIban('OM810180000001299123456', 'OM');
assert.equal(omValid.valid, true);
assert.equal(omValid.country, 'OM');
assert.equal(omValid.expectedLength, 23);

// 4. Unsupported country rejected cleanly
const usUnsupported = validateIban('DE89370400440532013000');
assert.equal(usUnsupported.valid, false);
assert.ok(usUnsupported.errors.some((e) => e.includes('Unsupported GCC')));

// 5. GCC VAT/TRN checks
const saVat = validateVat('310122393500003', 'SA');
assert.equal(saVat.valid, true);
assert.equal(saVat.standardRatePct, 15);

const saVatBad = validateVat('123456789012345', 'SA');
assert.equal(saVatBad.valid, false);

const aeVat = validateVat('100123456789012', 'AE');
assert.equal(aeVat.valid, true);
assert.equal(aeVat.standardRatePct, 5);

const qaVat = validateVat('1234567890', 'QA');
assert.equal(qaVat.valid, null);
assert.equal(qaVat.vatImplemented, false);

// 6. Saudi CR / Unified National Number
const crUnified = validateSaudiCr('7001234567');
assert.equal(crUnified.valid, true);
assert.equal(crUnified.formatType, 'unified_700');

const crBad = validateSaudiCr('12345');
assert.equal(crBad.valid, false);

// 7. Store example input: Saudi IBAN Mod-97, VAT, and Unified CR
const exampleIban = validateIban('SA03 8000 0000 6080 1016 7519', 'SA');
assert.equal(exampleIban.valid, true);
assert.equal(exampleIban.mod97Remainder, 1);
assert.equal(validateVat('310122393500003', 'SA').valid, true);
assert.equal(validateSaudiCr('7001234567').valid, true);

const exampleAeIban = validateIban('AE07 0331 2345 6789 0123 456', 'AE');
assert.equal(exampleAeIban.valid, true);
assert.equal(exampleAeIban.mod97Remainder, 1);

// 8. Canonical input plus legacy aliases
assert.deepEqual(
    resolveInputItems({
        items: [{ id: 'vendor-1', country: 'SA', iban: 'SA0380000000608010167519' }],
    }),
    [{ id: 'vendor-1', country: 'SA', iban: 'SA0380000000608010167519' }],
);
assert.deepEqual(
    resolveInputItems({
        records: [{ id: 'legacy-1', vatCountry: 'SA', iban: 'SA0380000000608010167519' }],
    }),
    [{ id: 'legacy-1', vatCountry: 'SA', iban: 'SA0380000000608010167519' }],
);
assert.equal(resolveItemCountry({ country: 'AE', vatCountry: 'SA' }), 'AE');
assert.equal(resolveItemCountry({ vatCountry: 'SA' }), 'SA');

console.log('ALL 8 GCC VALIDATOR UNIT TEST GROUPS PASSED');
