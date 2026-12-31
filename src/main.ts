import { Actor, log } from 'apify';
import { resolveInputItems, resolveItemCountry, type ActorInput } from './input.js';
import {
    validateIban,
    validateSaudiCr,
    validateVat,
    type CombinedResult,
} from './validators.js';

await Actor.init();

try {
    const input = (await Actor.getInput<ActorInput>()) ?? {};
    const items = resolveInputItems(input);

    if (items.length === 0) {
        throw new Error(
            'Input `items` must be a non-empty array. Each item may include `iban`, `vatNumber`, `crNumber`, `country`, and optional `id`.',
        );
    }

    const startCharge = await Actor.charge({ eventName: 'actor-start', count: 1 });
    if (startCharge.eventChargeLimitReached) {
        log.warning('Caller budget cap reached at actor-start. Exiting cleanly.');
        await Actor.exit();
    }

    let processedCount = 0;
    let validCount = 0;

    for (let i = 0; i < items.length; i++) {
        const item = items[i] ?? {};
        const hasIban = typeof item.iban === 'string' && item.iban.trim().length > 0;
        const hasVat = typeof item.vatNumber === 'string' && item.vatNumber.trim().length > 0;
        const hasCr = typeof item.crNumber === 'string' && item.crNumber.trim().length > 0;

        // Skip completely empty rows without charging
        if (!hasIban && !hasVat && !hasCr) {
            continue;
        }

        const country = resolveItemCountry(item);
        const ibanResult = hasIban ? validateIban(item.iban!, country) : null;
        const inferredCountry = country ?? ibanResult?.country ?? 'SA';
        const vatResult = hasVat ? validateVat(item.vatNumber!, inferredCountry) : null;
        const crResult = hasCr ? validateSaudiCr(item.crNumber!) : null;

        const checks: boolean[] = [];
        if (ibanResult) checks.push(ibanResult.valid);
        if (vatResult && vatResult.valid !== null) checks.push(vatResult.valid);
        if (crResult) checks.push(crResult.valid);

        const result: CombinedResult = {
            index: i,
            id: item.id ?? null,
            allValid: checks.length > 0 && checks.every(Boolean),
            ibanResult,
            vatResult,
            crResult,
        };

        await Actor.pushData(result);
        processedCount += 1;
        if (result.allValid) validCount += 1;

        const chargeResult = await Actor.charge({ eventName: 'record-validated', count: 1 });
        if (chargeResult.eventChargeLimitReached) {
            log.info(`Caller budget cap reached after ${processedCount} items. Stopping gracefully.`);
            break;
        }
    }

    log.info(`Finished validating ${processedCount} record(s). All valid: ${validCount}.`);
} catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    log.error(`GCC Validator Actor failed: ${message}`);
    throw error;
} finally {
    await Actor.exit();
}
