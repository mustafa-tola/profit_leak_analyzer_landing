import { MAX_AGGREGATE_ABS_PAISA, MAX_AMOUNT_PAISA } from './constants';
import { isBlank } from './text';

const MONEY_PATTERN = /^\d+(?:\.\d{1,2})?$/;

export interface ParseMoneyOptions {
  allowBlank: boolean;
  allowZero: boolean;
}

export class InvalidMoneyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidMoneyError';
  }
}

export function parseMoney(value: string, options: ParseMoneyOptions): bigint | null {
  if (isBlank(value)) {
    if (options.allowBlank) return null;
    throw new InvalidMoneyError('A money value is required.');
  }
  if (!MONEY_PATTERN.test(value)) {
    throw new InvalidMoneyError('Money must be plain decimal PKR with at most two paisa digits.');
  }

  const parts = value.split('.');
  const whole = parts[0];
  const fraction = (parts[1] ?? '').padEnd(2, '0');
  const paisa = BigInt(whole) * 100n + BigInt(fraction);

  if (paisa > MAX_AMOUNT_PAISA) {
    throw new InvalidMoneyError('Money exceeds the maximum permitted amount.');
  }
  if (!options.allowZero && paisa === 0n) {
    throw new InvalidMoneyError('Money must be greater than zero.');
  }
  return paisa;
}

export function serializePaisa(value: bigint): string {
  return value.toString();
}

export function checkedAdd(left: bigint, right: bigint): bigint {
  const result = left + right;
  if (result < 0n) {
    if (-result > MAX_AGGREGATE_ABS_PAISA) {
      throw new InvalidMoneyError('Aggregate money is below the permitted bound.');
    }
  } else if (result > MAX_AGGREGATE_ABS_PAISA) {
    throw new InvalidMoneyError('Aggregate money exceeds the permitted bound.');
  }
  return result;
}

export function checkedSubtract(left: bigint, right: bigint): bigint {
  return checkedAdd(left, -right);
}

function withThousands(digits: string): string {
  let result = '';
  for (let index = 0; index < digits.length; index += 1) {
    if (index > 0 && (digits.length - index) % 3 === 0) result += ',';
    result += digits[index];
  }
  return result;
}

export function formatPkr(paisa: bigint): string {
  const negative = paisa < 0n;
  const absolute = negative ? -paisa : paisa;
  const whole = absolute / 100n;
  const fraction = absolute % 100n;
  const fractionText = fraction.toString().padStart(2, '0');
  return `${negative ? '-' : ''}PKR ${withThousands(whole.toString())}.${fractionText}`;
}

export function marginPercentPaisa(grossProfit: bigint, revenue: bigint): string | null {
  if (revenue <= 0n) return null;

  const numerator = grossProfit * 10000n;
  const negative = numerator < 0n;
  const absoluteNumerator = negative ? -numerator : numerator;
  const divisor = revenue;

  let hundredths = absoluteNumerator / divisor;
  const remainder = absoluteNumerator % divisor;
  if (remainder * 2n >= divisor) hundredths += 1n;
  if (negative && hundredths !== 0n) hundredths = -hundredths;

  const negativeOutput = hundredths < 0n;
  const absoluteHundredths = negativeOutput ? -hundredths : hundredths;
  const whole = absoluteHundredths / 100n;
  const fraction = absoluteHundredths % 100n;
  return `${negativeOutput ? '-' : ''}${whole.toString()}.${fraction.toString().padStart(2, '0')}`;
}
