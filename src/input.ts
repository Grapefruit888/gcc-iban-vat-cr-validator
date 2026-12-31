import type { ValidationInputItem } from './validators.js';

export interface ActorInput {
    items?: unknown;
    records?: unknown;
}

export interface NormalizedInputItem extends ValidationInputItem {
    vatCountry?: string;
}

function asItemArray(value: unknown): NormalizedInputItem[] | null {
    return Array.isArray(value) ? (value as NormalizedInputItem[]) : null;
}

/**
 * Canonical batch field is `items`. `records` is accepted as a legacy alias
 * when `items` is missing or empty.
 */
export function resolveInputItems(input: ActorInput | null | undefined): NormalizedInputItem[] {
    const items = asItemArray(input?.items);
    if (items && items.length > 0) return items;

    const records = asItemArray(input?.records);
    if (records && records.length > 0) return records;

    if (items) return items;
    if (records) return records;
    return [];
}

/** Canonical country field is `country`. `vatCountry` is accepted as a legacy alias. */
export function resolveItemCountry(item: NormalizedInputItem | null | undefined): string | undefined {
    const country = typeof item?.country === 'string' ? item.country.trim() : '';
    if (country) return country;

    const vatCountry = typeof item?.vatCountry === 'string' ? item.vatCountry.trim() : '';
    return vatCountry || undefined;
}
