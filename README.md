# GCC & Saudi IBAN, VAT (TRN) & CR Bulk Validator API

Validate **Saudi Arabia & GCC IBANs**, **VAT / TRN numbers**, and **Saudi Commercial Registration (CR / Unified `7xx`) numbers** in bulk — 100% offline, ultra-fast Node.js, zero scraping, zero proxies, ready for **n8n, Make, Clay, REST API, and AI agents (MCP)**.

## What this Actor validates
- **GCC IBAN Check (ISO 13616 & ISO 7064 Mod-97):**
  - Supports **SA (24), AE (23), KW (30), BH (22), QA (29), OM (23)**.
  - Returns normalized & grouped IBAN, `mod97Remainder`, `isSepa: false`, and **major Saudi bank name lookup** (`05` Alinma, `10` SNB, `15` Bank Albilad, `20` Riyad Bank, `30` ANB, `45` SAB, `55` BSF, `80` Al Rajhi).
- **GCC VAT / TRN Format Check:**
  - **Saudi Arabia (SA):** 15 digits starting & ending with `3` (15% VAT).
  - **UAE (AE):** 15 digits starting with `100` (5% VAT).
  - **Bahrain (BH):** 15 digits (10% VAT).
  - **Oman (OM):** 15 digits (5% VAT).
  - **Qatar (QA) & Kuwait (KW):** Flags `vatImplemented: false` (no live VAT as of Dec 2026).
- **Saudi CR / Unified National Number Check:**
  - Validates 10-digit format and distinguishes **Unified National Numbers (`7xx`)** from legacy 10-digit CR numbers.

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
    }
  ]
}
```

## Pricing (Pay-Per-Event)
- `actor-start`: **$0.001** per run
- `record-validated`: **$0.0015** per non-empty record ($1.50 per 1,000 records)

**Worked example:** Validating **1,000 vendor records** (IBAN + VAT + CR together) = `$0.001 + (1,000 × $0.0015) = $1.501`.

## Known limitations
- Offline format, length, and mathematical Mod-97 checksum validation only. Does **not** verify live bank account ownership, account balance, or real-time government registration status.

## Integrations
- **Apify MCP Server (`mcp.apify.com`)**: Auto-discoverable by AI agents via clean typed schemas.
- **n8n / Make / REST API**: `POST https://api.apify.com/v2/acts/<YOUR_USERNAME>~gcc-iban-vat-cr-validator/run-sync-get-dataset-items`
