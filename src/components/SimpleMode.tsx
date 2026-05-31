import { SimpleFormData } from '../types';
import { formatInputNumber } from '../utils/format';

interface Props {
  data: SimpleFormData;
  onChange: (data: SimpleFormData) => void;
  onSubmit: () => void;
  loading: boolean;
}

function RupeeInput({ label, value, onChange, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string;
}) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 text-xs font-mono">₹</span>
        <input
          className="input-base pl-6"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(formatInputNumber(e.target.value))}
        />
      </div>
    </div>
  );
}

function NumberInput({ label, value, onChange, placeholder, min, max, step, suffix }: {
  label: string; value: number | ''; onChange: (v: number) => void;
  placeholder?: string; min?: number; max?: number; step?: number; suffix?: string;
}) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="relative">
        <input
          type="number"
          min={min} max={max} step={step ?? 1}
          className={`input-base ${suffix ? 'pr-10' : ''}`}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 text-[10px] font-mono">{suffix}</span>
        )}
      </div>
    </div>
  );
}

export default function SimpleMode({ data, onChange, onSubmit, loading }: Props) {
  const set = <K extends keyof SimpleFormData>(key: K, val: SimpleFormData[K]) =>
    onChange({ ...data, [key]: val });

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-4">

      <div className="grid grid-cols-2 gap-3">
        <RupeeInput
          label="Starting corpus"
          value={data.initial_balance}
          onChange={(v) => set('initial_balance', v)}
          placeholder="42,11,000"
        />
        <NumberInput
          label="Annual return"
          value={data.expected_interest_rate}
          onChange={(v) => set('expected_interest_rate', v)}
          placeholder="12"
          step={0.01}
          suffix="%"
        />
      </div>

      {/* Earning phase */}
      <div className="rounded-lg border border-slate-800 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <p className="section-label text-emerald-500">Earning Phase</p>
        </div>
        <p className="text-[11px] text-slate-600 -mt-1">Savings go into investments. No withdrawals.</p>

        <div className="grid grid-cols-2 gap-3">
          <RupeeInput
            label="Monthly savings"
            value={data.monthly_savings}
            onChange={(v) => set('monthly_savings', v)}
            placeholder="50,000"
          />
          <NumberInput
            label="Salary hike / yr"
            value={data.savings_growth_rate}
            onChange={(v) => set('savings_growth_rate', v)}
            placeholder="10"
            step={0.1}
            suffix="%"
          />
        </div>

        <NumberInput
          label="Retire after"
          value={data.retire_after_years}
          onChange={(v) => set('retire_after_years', v)}
          placeholder="25"
          min={1} max={99}
          suffix="yrs"
        />
      </div>

      {/* Retirement phase */}
      <div className="rounded-lg border border-slate-800 p-4 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
          <p className="section-label text-rose-500">Retirement Phase</p>
        </div>
        <p className="text-[11px] text-slate-600 -mt-1">No income. Investments fund your life.</p>

        <div className="grid grid-cols-2 gap-3">
          <RupeeInput
            label="Monthly expenses"
            value={data.monthly_expenses}
            onChange={(v) => set('monthly_expenses', v)}
            placeholder="1,50,000"
          />
          <NumberInput
            label="Inflation / yr"
            value={data.expense_growth_rate}
            onChange={(v) => set('expense_growth_rate', v)}
            placeholder="6"
            step={0.1}
            suffix="%"
          />
        </div>
      </div>

      <button type="submit" className="btn-primary w-full py-2" disabled={loading}>
        {loading ? 'Calculating…' : 'Calculate'}
      </button>
    </form>
  );
}
