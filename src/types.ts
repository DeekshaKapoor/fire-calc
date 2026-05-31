export type Frequency = 'Monthly' | 'Yearly';

export interface DepositSchedule {
  id: string;
  amount: string;
  frequency: Frequency;
  change_percentage: number;
  year_range: [number, number];
  label: string;
}

export interface WithdrawalSchedule {
  id: string;
  amount: string;
  frequency: Frequency;
  change_percentage: number;
  year_range: [number, number];
  label: string;
}

export interface Goal {
  id: string;
  name: string;
  amount: string;
  inflation_rate: number;
  year: number;
}

export interface SimpleFormData {
  initial_balance: string;
  expected_interest_rate: number;
  monthly_savings: string;
  savings_growth_rate: number;
  retire_after_years: number;
  monthly_expenses: string;
  expense_growth_rate: number;
}

export interface AdvancedFormData {
  initial_balance: string;
  expected_interest_rate: number;
  deposit_schedules: DepositSchedule[];
  withdrawal_schedules: WithdrawalSchedule[];
  goals: Goal[];
}

export interface YearResult {
  year: number;
  interest: number;
  deposit: number;
  withdrawal: number;
  net_change: number;
  balance: number;
  goals?: { name: string; amount: number }[];
}

export type Mode = 'simple' | 'advanced';
