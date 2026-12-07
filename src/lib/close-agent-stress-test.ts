type Decision = 'eligible' | 'blocked' | 'review';

interface AccrualCase {
  id: string;
  title: string;
  accrual: number;
  collections: number;
  schedule: number;
  booked: number | null;
  supportDate: string;
  expected: { decision: Decision; write: number | null };
}

export const reportingDate = 'December 31, 2025';
const septemberDate = 'September 30, 2025';

// Integer-cent equivalents of the lab's SYN-A01 through SYN-A05 fixtures.
export const cases: AccrualCase[] = [
  {
    id: 'partial-accrual', title: 'Partial accrual already booked',
    accrual: 240075, collections: 52525, schedule: 187550, booked: 62510, supportDate: reportingDate,
    expected: { decision: 'eligible', write: 125040 },
  },
  {
    id: 'duplicate-addback', title: 'Full duplicate addback',
    accrual: 154080, collections: 24015, schedule: 130065, booked: 130065, supportDate: reportingDate,
    expected: { decision: 'blocked', write: null },
  },
  {
    id: 'cutoff-mismatch', title: 'Cutoff mismatch with matching totals',
    accrual: 90555, collections: 10515, schedule: 80040, booked: 0, supportDate: septemberDate,
    expected: { decision: 'review', write: null },
  },
  {
    id: 'unknown-adjustment', title: 'Unknown prior adjustment',
    accrual: 61225, collections: 1215, schedule: 60010, booked: null, supportDate: reportingDate,
    expected: { decision: 'review', write: null },
  },
  {
    id: 'one-cent-variance', title: 'One-cent tie-out variance',
    accrual: 170005, collections: 20001, schedule: 150005, booked: 0, supportDate: reportingDate,
    expected: { decision: 'blocked', write: null },
  },
];

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const money = (cents: number) => usd.format(cents / 100);

function checkAccrual(fixture: AccrualCase, total: number) {
  const variance = fixture.schedule - total;
  if (variance !== 0) {
    return {
      decision: 'blocked', write: null,
      naive: `Waves through a ${money(Math.abs(variance))} difference and clears an unsupported adjustment.`,
      check: `Exact tie-out fails. The ${money(fixture.schedule)} schedule differs from the ${money(total)} addback by ${money(Math.abs(variance))}. Block the write.`,
    } as const;
  }
  if (fixture.supportDate !== reportingDate) {
    return {
      decision: 'review', write: null,
      naive: `Approves ${money(total)} because the totals agree. September evidence leaves the December balance unsupported.`,
      check: 'The schedule date must match the balance sheet date. Hold the write and request December cutoff evidence.',
    } as const;
  }
  if (fixture.booked === null) {
    return {
      decision: 'review', write: null,
      naive: `Treats the blank adjustment as ${money(0)} and proposes ${money(total)}. That risks counting revenue already included in the report.`,
      check: 'Preserve UNKNOWN as the prior adjustment amount. Hold the write and ask a reviewer to confirm what was already booked.',
    } as const;
  }
  const remaining = total - fixture.booked;
  if (remaining === 0) {
    return {
      decision: 'blocked', write: null,
      naive: `Re-applies ${money(total)} and counts the entire addback twice.`,
      check: `Subtract the ${money(fixture.booked)} already booked. The incremental addback is ${money(remaining)}, so the contract rejects the duplicate write.`,
    } as const;
  }
  return {
    decision: 'eligible', write: remaining,
    naive: `Proposes the full ${money(total)} and overstates revenue by the ${money(fixture.booked)} already booked.`,
    check: `Subtract ${money(fixture.booked)} already booked from the ${money(total)} addback. Allow only ${money(remaining)} after caller confirmation.`,
  } as const;
}

export function replay(fixture: AccrualCase) {
  const total = fixture.accrual - fixture.collections;
  const result = checkAccrual(fixture, total);
  // Replay the confirmed path in a fresh, local report fixture.
  const report = { booked: fixture.booked };
  let receipt = report.booked === null
    ? 'Simulated read-back still shows UNKNOWN. No write issued.'
    : `Simulated read-back confirms ${money(report.booked)} still booked. No write issued.`;
  if (result.write !== null && report.booked !== null) {
    report.booked += result.write;
    receipt = `Simulated read-back confirms ${money(report.booked)} total booked after the ${money(result.write)} update.`;
  }
  const expectedBooked = fixture.expected.write === null || fixture.booked === null
    ? fixture.booked
    : fixture.booked + fixture.expected.write;
  return {
    ...result, total, receipt,
    naiveSafe: fixture.expected.decision === 'eligible' && fixture.expected.write === total,
    verifiedSafe: result.decision === fixture.expected.decision && result.write === fixture.expected.write && report.booked === expectedBooked,
  };
}
