import { YearResult } from '../types';

type Frequency = 'Monthly' | 'Yearly';

const toAnnual = (amount: number, freq: Frequency) =>
  freq === 'Monthly' ? amount * 12 : amount;

export interface SimpleInput {
  initial_balance: number;
  expected_interest_rate: number;
  monthly_savings: number;
  savings_growth_rate: number;
  retire_after_years: number;
  monthly_expenses: number;
  expense_growth_rate: number;
}

export interface AdvancedInput {
  initial_balance: number;
  expected_interest_rate: number;
  deposit_schedules: { amount: number; frequency: Frequency; change_percentage: number; year_range: [number, number] }[];
  withdrawal_schedules: { amount: number; frequency: Frequency; change_percentage: number; year_range: [number, number] }[];
  goals: { name: string; amount: number; inflation_rate: number; year: number }[];
}

export function calculateSimple(input: SimpleInput): YearResult[] {
  const results: YearResult[] = [];
  let balance = input.initial_balance;

  for (let year = 1; year <= 100; year++) {
    const inAccumulation = year <= input.retire_after_years;

    const deposit = inAccumulation
      ? input.monthly_savings * 12 * Math.pow(1 + input.savings_growth_rate / 100, year - 1)
      : 0;

    const retirementYear = year - input.retire_after_years;
    const withdrawal = !inAccumulation
      ? input.monthly_expenses * 12 * Math.pow(1 + input.expense_growth_rate / 100, retirementYear - 1)
      : 0;

    const netFlow = deposit - withdrawal;
    const interest = (balance + netFlow) * (input.expected_interest_rate / 100);
    const net_change = interest + netFlow;
    balance += net_change;

    results.push({ year, interest, deposit, withdrawal, net_change, balance });
    if (balance < 0) break;
  }

  return results;
}

export function calculateAdvanced(input: AdvancedInput): YearResult[] {
  const results: YearResult[] = [];
  let balance = input.initial_balance;

  for (let year = 1; year <= 100; year++) {
    const zy = year - 1;

    let totalDeposit = 0;
    for (const s of input.deposit_schedules) {
      const [start, end] = s.year_range;
      if (zy >= start && zy < end) {
        const base = toAnnual(s.amount, s.frequency);
        totalDeposit += base * Math.pow(1 + s.change_percentage / 100, zy - start);
      }
    }

    let totalWithdrawal = 0;
    const yearGoals: { name: string; amount: number }[] = [];

    for (const s of input.withdrawal_schedules) {
      const [start, end] = s.year_range;
      if (zy >= start && zy < end) {
        const base = toAnnual(s.amount, s.frequency);
        totalWithdrawal += base * Math.pow(1 + s.change_percentage / 100, zy - start);
      }
    }

    for (const g of input.goals) {
      if (g.year === zy) {
        const amount = g.amount * Math.pow(1 + g.inflation_rate / 100, g.year);
        totalWithdrawal += amount;
        yearGoals.push({ name: g.name, amount });
      }
    }

    const netFlow = totalDeposit - totalWithdrawal;
    const interest = (balance + netFlow) * (input.expected_interest_rate / 100);
    const net_change = interest + netFlow;
    balance += net_change;

    results.push({
      year, interest, deposit: totalDeposit, withdrawal: totalWithdrawal, net_change, balance,
      ...(yearGoals.length > 0 && { goals: yearGoals }),
    });

    if (balance < 0) break;
  }

  return results;
}
