import { Trash2 } from 'lucide-react';
import { DepositSchedule, WithdrawalSchedule, Frequency } from '../types';
import { formatInputNumber } from '../utils/format';

type Schedule = DepositSchedule | WithdrawalSchedule;

interface Props {
  schedule: Schedule;
  index: number;
  variant: 'deposit' | 'withdrawal';
  onChange: (s: Schedule) => void;
  onDelete: () => void;
  maxYear?: number;
}

export default function ScheduleRow({ schedule, index, variant, onChange, onDelete, maxYear = 60 }: Props) {
  const set = <K extends keyof Schedule>(key: K, val: Schedule[K]) =>
    onChange({ ...schedule, [key]: val } as Schedule);

  const color = variant === 'deposit' ? 'emerald' : 'rose';
  const labelClass = variant === 'deposit' ? 'tag-deposit' : 'tag-withdrawal';

  return (
    <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={labelClass}>#{index + 1}</span>
          <input
            className="bg-transparent text-sm text-slate-300 focus:outline-none placeholder-slate-600 w-40"
            value={schedule.label}
            placeholder={variant === 'deposit' ? 'e.g. Salary savings' : 'e.g. Living expenses'}
            onChange={(e) => set('label', e.target.value)}
          />
        </div>
        <button type="button" onClick={onDelete} className="btn-danger">
          <Trash2 size={14} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label">Amount</label>
          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs">₹</span>
            <input
              className="input-base pl-6 text-sm"
              value={schedule.amount}
              placeholder="50,000"
              onChange={(e) => set('amount', formatInputNumber(e.target.value))}
            />
          </div>
        </div>

        <div>
          <label className="label">Frequency</label>
          <div className="flex rounded-lg overflow-hidden border border-slate-700 text-xs h-[38px]">
            {(['Monthly', 'Yearly'] as Frequency[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => set('frequency', f)}
                className={`flex-1 transition-colors ${
                  schedule.frequency === f
                    ? `bg-${color}-600/80 text-white`
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {f === 'Monthly' ? 'Mo' : 'Yr'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="label">Growth %/yr</label>
          <input
            type="number"
            step="0.1"
            min="-100"
            max="100"
            className="input-base text-sm"
            value={schedule.change_percentage || ''}
            placeholder="0"
            onChange={(e) => set('change_percentage', parseFloat(e.target.value) || 0)}
          />
        </div>
        <div>
          <label className="label">Start year</label>
          <input
            type="number"
            min="0"
            max={maxYear}
            className="input-base text-sm"
            value={schedule.year_range[0]}
            onChange={(e) => set('year_range', [parseInt(e.target.value) || 0, schedule.year_range[1]])}
          />
        </div>
        <div>
          <label className="label">End year</label>
          <input
            type="number"
            min="0"
            max={maxYear}
            className="input-base text-sm"
            value={schedule.year_range[1]}
            onChange={(e) => set('year_range', [schedule.year_range[0], parseInt(e.target.value) || 0])}
          />
        </div>
      </div>
    </div>
  );
}
