import { Plus, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { AdvancedFormData, DepositSchedule, WithdrawalSchedule, Goal } from '../types';
import { formatInputNumber } from '../utils/format';
import ScheduleRow from './ScheduleRow';
import GoalRow from './GoalRow';
import { v4 as uuid } from '../utils/uuid';

interface Props {
  data: AdvancedFormData;
  onChange: (data: AdvancedFormData) => void;
  onSubmit: () => void;
  loading: boolean;
}

function Section({ title, badge, color, children, onAdd, addLabel }: {
  title: string; badge: number; color: string; children: React.ReactNode;
  onAdd: () => void; addLabel: string;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border border-slate-800 rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 bg-slate-800/40 hover:bg-slate-800/60 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <span className={`section-label text-${color}-500`}>{title}</span>
          <span className={`text-${color}-500/70 text-[10px] font-mono`}>{badge}</span>
        </div>
        <ChevronDown size={13} className={`text-slate-600 transition-transform ${open ? '' : '-rotate-90'}`} />
      </button>

      {open && (
        <div className="p-4 space-y-3">
          {children}
          <button
            type="button"
            onClick={onAdd}
            className={`w-full flex items-center justify-center gap-1.5 text-[10px] font-mono tracking-widest uppercase text-${color}-600 hover:text-${color}-400 border border-${color}-900/30 hover:border-${color}-800/60 rounded py-2 transition-colors`}
          >
            <Plus size={13} />
            {addLabel}
          </button>
        </div>
      )}
    </div>
  );
}

const newDeposit = (): DepositSchedule => ({
  id: uuid(), amount: '', frequency: 'Monthly', change_percentage: 0, year_range: [0, 30], label: '',
});

const newWithdrawal = (): WithdrawalSchedule => ({
  id: uuid(), amount: '', frequency: 'Monthly', change_percentage: 0, year_range: [0, 60], label: '',
});

const newGoal = (): Goal => ({
  id: uuid(), name: '', amount: '', inflation_rate: 0, year: 5,
});

export default function AdvancedMode({ data, onChange, onSubmit, loading }: Props) {
  const set = <K extends keyof AdvancedFormData>(key: K, val: AdvancedFormData[K]) =>
    onChange({ ...data, [key]: val });

  const updateDeposit = (i: number, s: DepositSchedule) => {
    const arr = [...data.deposit_schedules];
    arr[i] = s;
    set('deposit_schedules', arr);
  };

  const updateWithdrawal = (i: number, s: WithdrawalSchedule) => {
    const arr = [...data.withdrawal_schedules];
    arr[i] = s;
    set('withdrawal_schedules', arr);
  };

  const updateGoal = (i: number, g: Goal) => {
    const arr = [...data.goals];
    arr[i] = g;
    set('goals', arr);
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Starting Corpus</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">₹</span>
            <input
              className="input-base pl-7"
              value={data.initial_balance}
              placeholder="42,11,000"
              onChange={(e) => set('initial_balance', formatInputNumber(e.target.value))}
            />
          </div>
        </div>
        <div>
          <label className="label">Annual Return (%)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            max="100"
            className="input-base"
            value={data.expected_interest_rate || ''}
            placeholder="14.99"
            onChange={(e) => set('expected_interest_rate', parseFloat(e.target.value) || 0)}
          />
        </div>
      </div>

      <Section
        title="Deposit Schedules"
        badge={data.deposit_schedules.length}
        color="emerald"
        onAdd={() => set('deposit_schedules', [...data.deposit_schedules, newDeposit()])}
        addLabel="Add deposit stream"
      >
        {data.deposit_schedules.map((s, i) => (
          <ScheduleRow
            key={s.id}
            schedule={s}
            index={i}
            variant="deposit"
            onChange={(updated) => updateDeposit(i, updated as DepositSchedule)}
            onDelete={() => set('deposit_schedules', data.deposit_schedules.filter((_, j) => j !== i))}
          />
        ))}
        {data.deposit_schedules.length === 0 && (
          <p className="text-xs text-slate-600 text-center py-2">No deposit schedules yet</p>
        )}
      </Section>

      <Section
        title="Withdrawal Schedules"
        badge={data.withdrawal_schedules.length}
        color="rose"
        onAdd={() => set('withdrawal_schedules', [...data.withdrawal_schedules, newWithdrawal()])}
        addLabel="Add withdrawal stream"
      >
        {data.withdrawal_schedules.map((s, i) => (
          <ScheduleRow
            key={s.id}
            schedule={s}
            index={i}
            variant="withdrawal"
            onChange={(updated) => updateWithdrawal(i, updated as WithdrawalSchedule)}
            onDelete={() => set('withdrawal_schedules', data.withdrawal_schedules.filter((_, j) => j !== i))}
          />
        ))}
        {data.withdrawal_schedules.length === 0 && (
          <p className="text-xs text-slate-600 text-center py-2">No withdrawal schedules yet</p>
        )}
      </Section>

      <Section
        title="Life Goals"
        badge={data.goals.length}
        color="amber"
        onAdd={() => set('goals', [...data.goals, newGoal()])}
        addLabel="Add goal"
      >
        {data.goals.map((g, i) => (
          <GoalRow
            key={g.id}
            goal={g}
            index={i}
            onChange={(updated) => updateGoal(i, updated)}
            onDelete={() => set('goals', data.goals.filter((_, j) => j !== i))}
          />
        ))}
        {data.goals.length === 0 && (
          <p className="text-xs text-slate-600 text-center py-2">No goals yet</p>
        )}
      </Section>

      <button type="submit" className="btn-primary w-full py-2.5" disabled={loading}>
        {loading ? 'Calculating…' : 'Calculate'}
      </button>
    </form>
  );
}
