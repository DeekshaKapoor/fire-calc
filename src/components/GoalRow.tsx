import { Trash2 } from 'lucide-react';
import { Goal } from '../types';
import { formatInputNumber } from '../utils/format';

interface Props {
  goal: Goal;
  index: number;
  onChange: (g: Goal) => void;
  onDelete: () => void;
}

export default function GoalRow({ goal, index, onChange, onDelete }: Props) {
  const set = <K extends keyof Goal>(key: K, val: Goal[K]) =>
    onChange({ ...goal, [key]: val });

  return (
    <div className="bg-slate-800/50 border border-amber-900/30 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="tag-goal">Goal {index + 1}</span>
          <input
            className="bg-transparent text-sm text-slate-300 focus:outline-none placeholder-slate-600 w-40"
            value={goal.name}
            placeholder="e.g. House purchase"
            onChange={(e) => set('name', e.target.value)}
          />
        </div>
        <button type="button" onClick={onDelete} className="btn-danger">
          <Trash2 size={14} />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="col-span-2">
          <label className="label">Target amount</label>
          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs">₹</span>
            <input
              className="input-base pl-6 text-sm"
              value={goal.amount}
              placeholder="50,00,000"
              onChange={(e) => set('amount', formatInputNumber(e.target.value))}
            />
          </div>
        </div>
        <div>
          <label className="label">At year</label>
          <input
            type="number"
            min="0"
            max="100"
            className="input-base text-sm"
            value={goal.year}
            onChange={(e) => set('year', parseInt(e.target.value) || 0)}
          />
        </div>
      </div>

      <div>
        <label className="label">Inflation adjustment (%/yr) — leave 0 if amount is already future value</label>
        <input
          type="number"
          step="0.1"
          min="0"
          max="100"
          className="input-base text-sm"
          value={goal.inflation_rate || ''}
          placeholder="0"
          onChange={(e) => set('inflation_rate', parseFloat(e.target.value) || 0)}
        />
      </div>
    </div>
  );
}
