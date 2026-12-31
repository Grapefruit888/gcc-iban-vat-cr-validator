Validate IBANs, VAT numbers and Saudi Commercial Registration (CR) numbers for Saudi Arabia and the GCC in one call. Checks format and checksum and returns a clear valid/invalid result per field — built for onboarding forms, payment data cleanup and KYC checks.

**Pricing:** $0.0015 per record validated, plus the Apify actor-start fee of $0.001 per GB of memory.

**Limits:** Offline format and checksum checks only. This Actor does not contact banks or government systems, and it does not confirm account ownership.

## Related Actors

- [ZATCA QR Generator & Validator](https://apify.com/marwan2342354/zatca-qr-validator-encoder) — Generate, decode and validate ZATCA Fatoora QR codes, including Arabic seller names and SVG output.
- [ZATCA Phase 2 E-Invoice XML Validator](https://apify.com/marwan2342354/zatca-einvoice-xml-validator) — Offline pre-submission checks for ZATCA Phase 2 UBL 2.1 invoice XML, including VAT math, BR-KSA rules, QR cross-checks and invoice hash.

## What it does

- **IBAN checker:** ISO 13616 / ISO 7064 Mod-97 validation for GCC IBANs, returning the normalized and grouped IBAN, `mod97Remainder`, `isSepa`, bank code and — for major Saudi banks — the bank name.
- **VAT / TRN format check:** Saudi Arabia, UAE, Bahrain and Oman VAT number formats (see Supported countries).
- **Saudi CR check:** Saudi Commercial Registration numbers, including legacy 10-digit CRs and the new Unified 7xx numbers.
- **Bulk / batch:** validate many records in one run via the `items` array (one output row per record), with per-field results and an overall `allValid` flag.
- Runs offline on the data you send — no scraping and no external lookups.

## Who it's for

- Fintech onboarding flows validating IBAN, VAT and CR details before account opening.
- ERP and vendor master-data cleanup — catching typos in supplier bank and tax details.
- Marketplaces verifying Saudi sellers' IBAN, VAT number and Commercial Registration.
- AI-agent KYC and automation workflows (n8n, Make, Zapier, REST API / MCP) that need structured valid/invalid results.

## Supported countries

- **IBAN:** Saudi Arabia (SA, 24 chars), UAE (AE, 23), Kuwait (KW, 30), Bahrain (BH, 22), Qatar (QA, 29) and Oman (OM, 23). Other countries' IBANs are reported as unsupported.
- **VAT / TRN:** Saudi Arabia (SA, 15 digits starting and ending with `3`), UAE (AE, 15 digits starting with `100`), Bahrain (BH, 15 digits) and Oman (OM, 15 digits). Kuwait and Qatar have no VAT number format here.
- **CR:** Saudi Arabia only — legacy 10-digit CRs and new Unified `7xx` numbers.

## Input example

```json
{
  "items": [
    {
      "id": "vendor-1",
      "country": "SA",
      "iban": "SA03 8000 0000 6080 1016 7519",
      "vatNumber": "310122393500003",
      "crNumber": "7001234567"
    },
    {
      "id": "vendor-2",
      "country": "AE",
      "iban": "AE07 0331 2345 6789 0123 456"
    }
  ]
}
```

Each item can contain any combination of `iban`, `vatNumber` and `crNumber`. Set optional `country` (`SA`, `AE`, `KW`, `BH`, `QA`, `OM`) when you want IBAN and VAT checks to use a specific GCC country; if you omit it, the Actor infers the country from the IBAN when present, otherwise it defaults VAT checks to `SA`. Optional `id` is copied through to the matching output row.

## Output example

One dataset row per item:

```json
{
  "index": 0,
  "id": "vendor-1",
  "allValid": true,
  "ibanResult": {
    "valid": true,
    "normalized": "SA0380000000608010167519",
    "formatted": "SA03 8000 0000 6080 1016 7519",
    "country": "SA",
    "countryName": "Saudi Arabia",
    "expectedLength": 24,
    "actualLength": 24,
    "bankCode": "80",
    "bankName": "Al Rajhi Bank",
    "isSepa": false,
    "mod97Remainder": 1,
    "errors": []
  },
  "vatResult": {
    "valid": true,
    "normalized": "310122393500003",
    "country": "SA",
    "vatImplemented": true,
    "standardRatePct": 15,
    "errors": []
  },
  "crResult": {
    "valid": true,
    "normalized": "7001234567",
    "formatType": "unified_700",
    "note": "Matches Saudi Unified National Number (7xx) format under the 2025 Commercial Register Law.",
    "errors": []
  }
}
```

Invalid fields return `valid: false` with human-readable `errors` explaining what failed, instead of failing the whole run. The row-level `allValid` flag is true only when every provided field passed.

## Pricing

Pay per event: **$0.0015 per record validated**, plus the Apify actor-start fee of **$0.001 per GB of memory** (minimum one GB). For example, 1,000 records in one 1 GB run cost about **$1.501** ($0.001 start fee + 1,000 × $0.0015). Batching many records into one run avoids repeated start fees.

## FAQ

**Does it verify that a bank account exists or who owns it?** No. It checks IBAN format and Mod-97 checksum only, offline. It does not confirm account existence, ownership or balance, and it does not look up VAT or CR records in government registries.

**Can I validate in bulk?** Yes — pass many records in the `items` array and get one output row per record.

**Which countries are supported?** IBANs for SA, AE, KW, BH, QA and OM; VAT numbers for SA, AE, BH and OM; CR numbers for Saudi Arabia only.

**What happens with an invalid value?** That field returns `valid: false` with an `errors` list; the rest of the batch still processes.

---

Keywords: IBAN validator, IBAN checker, Saudi IBAN, VAT number validator, CR number, Commercial Registration, GCC, KYC, آيبان, الرقم الضريبي, السجل التجاري
