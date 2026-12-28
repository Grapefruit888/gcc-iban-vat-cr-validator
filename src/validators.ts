export interface ValidationInputItem {
    id?: string;
    country?: string;
    iban?: string;
    vatNumber?: string;
    crNumber?: string;
}

export interface IbanResult {
    valid: boolean;
    normalized: string;
    formatted: string | null;
    country: string | null;
    countryName: string | null;
    expectedLength: number | null;
    actualLength: number;
    bankCode: string | null;
    bankName: string | null;
    isSepa: boolean;
    mod97Remainder: number | null;
    errors: string[];
}

export interface VatResult {
    valid: boolean | null;
    normalized: string;
    country: string;
    vatImplemented: boolean;
    standardRatePct: number | null;
    note?: string;
    errors: string[];
}

export interface CrResult {
    valid: boolean;
    normalized: string;
    formatType: 'unified_700' | 'legacy_10_digit' | 'invalid';
    note?: string;
    errors: string[];
}

export interface CombinedResult {
    index: number;
    id: string | null;
    allValid: boolean;
    ibanResult: IbanResult | null;
    vatResult: VatResult | null;
    crResult: CrResult | null;
}

const GCC_IBAN_RULES: Record<string, { name: string; length: number; pattern: RegExp }> = {
    SA: { name: 'Saudi Arabia', length: 24, pattern: /^SA\d{2}\d{2}\d{18}$/ },
    AE: { name: 'United Arab Emirates', length: 23, pattern: /^AE\d{2}\d{3}\d{16}$/ },
    KW: { name: 'Kuwait', length: 30, pattern: /^KW\d{2}[A-Z]{4}[A-Z0-9]{22}$/ },
    BH: { name: 'Bahrain', length: 22, pattern: /^BH\d{2}[A-Z]{4}[A-Z0-9]{14}$/ },
    QA: { name: 'Qatar', length: 29, pattern: /^QA\d{2}[A-Z]{4}[A-Z0-9]{21}$/ },
    OM: { name: 'Oman', length: 23, pattern: /^OM\d{2}\d{3}[A-Z0-9]{16}$/ },
};

// SAMA 2-digit bank identifier codes (major Saudi banks)
const SAUDI_BANKS: Record<string, string> = {
    '05': 'Alinma Bank',
    '10': 'Saudi National Bank (SNB)',
    '15': 'Bank Albilad',
    '20': 'Riyad Bank',
    '30': 'Arab National Bank (ANB)',
    '45': 'Saudi Awwal Bank (SAB)',
    '55': 'Banque Saudi Fransi (BSF)',
    '80': 'Al Rajhi Bank',
};

function computeMod97(iban: string): number {
    const rearranged = iban.slice(4) + iban.slice(0, 4);
    let remainder = 0;
    for (let i = 0; i < rearranged.length; i++) {
        const ch = rearranged[i];
        const expanded = ch >= 'A' && ch <= 'Z'
            ? String(ch.charCodeAt(0) - 55)
            : ch;
        for (let j = 0; j < expanded.length; j++) {
            remainder = (remainder * 10 + Number(expanded[j])) % 97;
        }
    }
    return remainder;
}

function formatGrouped(iban: string): string {
    return iban.replace(/(.{4})(?=.)/g, '$1 ');
}

export function validateIban(raw: string, expectedCountry?: string): IbanResult {
    const normalized = raw.replace(/\s+/g, '').toUpperCase();
    const errors: string[] = [];

    if (!normalized) {
        return {
            valid: false,
            normalized,
            formatted: null,
            country: null,
            countryName: null,
            expectedLength: null,
            actualLength: 0,
            bankCode: null,
            bankName: null,
            isSepa: false,
            mod97Remainder: null,
            errors: ['IBAN is empty.'],
        };
    }

    if (!/^[A-Z0-9]+$/.test(normalized)) {
        return {
            valid: false,
            normalized,
            formatted: null,
            country: normalized.slice(0, 2) || null,
            countryName: null,
            expectedLength: null,
            actualLength: normalized.length,
            bankCode: null,
            bankName: null,
            isSepa: false,
            mod97Remainder: null,
            errors: ['IBAN must contain only Latin letters (A-Z) and digits (0-9).'],
        };
    }

    const country = normalized.slice(0, 2);
    const rule = GCC_IBAN_RULES[country];

    if (expectedCountry && country !== expectedCountry.toUpperCase()) {
        errors.push(`IBAN country '${country}' does not match requested country '${expectedCountry.toUpperCase()}'.`);
    }

    if (!rule) {
        return {
            valid: false,
            normalized,
            formatted: null,
            country,
            countryName: null,
            expectedLength: null,
            actualLength: normalized.length,
            bankCode: null,
            bankName: null,
            isSepa: false,
            mod97Remainder: null,
            errors: [
                ...errors,
                `Unsupported GCC country code '${country}'. Supported: ${Object.keys(GCC_IBAN_RULES).join(', ')}.`,
            ],
        };
    }

    if (normalized.length !== rule.length) {
        errors.push(
            `Invalid length for ${rule.name} (${country}) IBAN: expected ${rule.length} characters, got ${normalized.length}.`,
        );
    }

    if (!rule.pattern.test(normalized)) {
        errors.push(`IBAN does not match official ISO 13616 BBAN structure for ${rule.name} (${country}).`);
    }

    let mod97Remainder: number | null = null;
    if (normalized.length >= 4) {
        mod97Remainder = computeMod97(normalized);
        if (mod97Remainder !== 1) {
            errors.push(`ISO 7064 Mod-97 checksum failed (remainder = ${mod97Remainder}, expected 1).`);
        }
    }

    let bankCode: string | null = null;
    let bankName: string | null = null;
    if (country === 'SA' && normalized.length >= 6) {
        bankCode = normalized.slice(4, 6);
        bankName = SAUDI_BANKS[bankCode] ?? null;
    } else if ((country === 'AE' || country === 'OM') && normalized.length >= 7) {
        bankCode = normalized.slice(4, 7);
    } else if ((country === 'KW' || country === 'BH' || country === 'QA') && normalized.length >= 8) {
        bankCode = normalized.slice(4, 8);
    }

    const valid = errors.length === 0;
    return {
        valid,
        normalized,
        formatted: valid ? formatGrouped(normalized) : null,
        country,
        countryName: rule.name,
        expectedLength: rule.length,
        actualLength: normalized.length,
        bankCode,
        bankName,
        isSepa: false, // No GCC country is part of SEPA
        mod97Remainder,
        errors,
    };
}

export function validateVat(raw: string, countryInput?: string): VatResult {
    const country = (countryInput ?? 'SA').trim().toUpperCase();
    const normalized = raw.replace(/\s+/g, '');
    const errors: string[] = [];

    if (country === 'QA' || country === 'KW') {
        return {
            valid: null,
            normalized,
            country,
            vatImplemented: false,
            standardRatePct: null,
            note: `${country} does not have live VAT implemented as of December 2026.`,
            errors: [],
        };
    }

    if (!['SA', 'AE', 'BH', 'OM'].includes(country)) {
        return {
            valid: false,
            normalized,
            country,
            vatImplemented: false,
            standardRatePct: null,
            errors: [`Unsupported GCC country '${country}' for VAT validation. Use SA, AE, BH, OM, QA, or KW.`],
        };
    }

    if (!/^\d{15}$/.test(normalized)) {
        errors.push(`${country} VAT/TRN number must be exactly 15 digits with no letters or spaces (got '${normalized}').`);
    }

    let rate = 15;
    if (country === 'SA') {
        rate = 15;
        if (!/^3\d{13}3$/.test(normalized)) {
            errors.push("Saudi ZATCA VAT number must be 15 digits starting and ending with '3'.");
        }
    } else if (country === 'AE') {
        rate = 5;
        if (!/^100\d{12}$/.test(normalized)) {
            errors.push("UAE FTA TRN must be 15 digits starting with '100'.");
        }
    } else if (country === 'BH') {
        rate = 10;
    } else if (country === 'OM') {
        rate = 5;
    }

    return {
        valid: errors.length === 0,
        normalized,
        country,
        vatImplemented: true,
        standardRatePct: rate,
        errors,
    };
}

export function validateSaudiCr(raw: string): CrResult {
    const normalized = raw.replace(/[\s-]+/g, '');
    const errors: string[] = [];

    if (!/^\d{10}$/.test(normalized)) {
        return {
            valid: false,
            normalized,
            formatType: 'invalid',
            errors: [`Saudi CR / Unified National Number must be exactly 10 digits (got '${normalized}').`],
        };
    }

    if (normalized.startsWith('7')) {
        return {
            valid: true,
            normalized,
            formatType: 'unified_700',
            note: 'Matches Saudi Unified National Number (7xx) format under the 2025 Commercial Register Law.',
            errors,
        };
    }

    return {
        valid: true,
        normalized,
        formatType: 'legacy_10_digit',
        note: 'Matches legacy 10-digit Saudi CR format. Verify against the unified 7xx national number via Ministry of Commerce if needed.',
        errors,
    };
}
