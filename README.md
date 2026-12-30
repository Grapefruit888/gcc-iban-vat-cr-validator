# Saudi & GCC IBAN, VAT & CR Validator — IBAN Checker API

Validate IBANs, VAT numbers and Saudi Commercial Registration (CR) numbers for Saudi Arabia and the GCC in one call. Checks format and checksum and returns a clear valid/invalid result per field — built for onboarding forms, payment data cleanup and KYC checks.

## What it does

- **IBAN checker:** ISO 13616 / ISO 7064 Mod-97 validation for GCC IBANs, returning the normalized and grouped IBAN, `mod97Remainder`, `isSepa`, bank code and — for major Saudi banks — the bank name.
- **VAT / TRN format check:** Saudi Arabia, UAE, Bahrain and Oman VAT number formats (see Supported countries).
- **Saudi CR check:** Saudi Commercial Registration numbers, including legacy 10-digit CRs and the new Unified 7xx numbers.
- **Bulk / batch:** validate many records in one run via the `records` array (one output row per record), with per-field results and an overall `valid` flag.
- Runs offline on the data you send — no scraping and no external lookups.

## Who it's for

- Fintech onboarding flows validating IBAN, VAT and CR details before account opening.
- ERP and vendor master-data cleanup — catching typos in supplier bank and tax details.
- Marketplaces verifying Saudi sellers' IBAN, VAT number and Commercial Registration.
- AI-agent KYC and automation workflows (n8n, Make, Zapier, REST API / MCP) that need structured valid/invalid results.

## Supported countries

- **IBAN:** Saudi Arabia (SA, 24 chars), UAE (AE, 23), Kuwait (KW, 30), Bahrain (BH, 22), Qatar (QA, 29) and Oman (OM, 23). Other countries' IBANs are reported as unsupported.
- **VAT / TRN:** Saudi Arabia (SA, 15 digits starting and ending with `3`), UAE (AE, 15 digits), Bahrain (BH, 15 digits) and Oman (OM, `OM` + 10 digits). Kuwait and Qatar have no VAT number format here.
- **CR:** Saudi Arabia only — legacy 10-digit CRs and new Unified `7xx` numbers.

## Input example

```json
{
  "records": [
    {
      "id": "vendor-1",
      "iban": "SA03 8000 0000 6080 1016 7519",
      "vatNumber": "310122393500003",
      "vatCountry": "SA",
      "crNumber": "1010123456"
    },
    {
      "id": "vendor-2",
      "iban": "AE07 0331 2345 6789 0123 456"
    }
  ]
}
```

Each record can contain any combination of `iban`, `vatNumber` (with optional `vatCountry`) and `crNumber`. Single-record shorthand fields (`iban`, `vatNumber`, `crNumber` at the top level) are also supported.

## Output example

One dataset row per record:

```json
{
  "id": "vendor-1",
  "valid": true,
  "iban": {
    "valid": true,
    "country": "SA",
    "normalized": "SA0380000000608010167519",
    "formatted": "SA03 8000 0000 6080 1016 7519",
    "bankCode": "80",
    "bankName": "Al Rajhi",
    "mod97Remainder": 1,
    "isSepa": false,
    "errors": []
  },
  "vat": { "valid": true, "country": "SA", "normalized": "310122393500003", "errors": [] },
  "cr": { "valid": true, "type": "legacy", "normalized": "1010123456", "errors": [] },
  "errors": []
}
```

Invalid fields return `valid: false` with human-readable `errors` explaining what failed, instead of failing the whole run.

## Pricing

Pay per result: **$0.001 per Actor start + $0.0015 per record validated**. For example, 1,000 records in one run cost about **$1.50 + starts** ($0.001 for the start, plus 1,000 × $0.0015). Batching many records into one run avoids repeated start fees.

## FAQ

**Does it verify that a bank account exists or who owns it?** No. It checks IBAN format and Mod-97 checksum only, offline. It does not confirm account existence, ownership or balance, and it does not look up VAT or CR records in government registries.

**Can I validate in bulk?** Yes — pass many records in the `records` array and get one output row per record.

**Which countries are supported?** IBANs for SA, AE, KW, BH, QA and OM; VAT numbers for SA, AE, BH and OM; CR numbers for Saudi Arabia only.

**What happens with an invalid value?** That field returns `valid: false` with an `errors` list; the rest of the batch still processes.

---

Keywords: IBAN validator, IBAN checker, Saudi IBAN, VAT number validator, CR number, Commercial Registration, GCC, KYC, آيبان, الرقم الضريبي, السجل التجاري
