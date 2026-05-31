import { AlertTriangle } from 'lucide-react';
import { YearResult } from '../types';
import { formatCompact } from '../utils/format';

interface Props {
  results: YearResult[];
  retireAfterYears?: number;
}

interface Card {
  label: string;
  value: string;
  sub: string;
  subColor?: string;
  color: string;
  alert?: boolean;
  note?: string;
}

export default function SummaryCards({ results, retireAfterYears }: Props) {
  if (results.length === 0) return null;

  const last = results[results.length - 1];
  const totalReturns = results.reduce((s, r) => s + r.interest, 0);
  const totalDeposited = results.reduce((s, r) => s + r.deposit, 0);
  const totalWithdrawn = results.reduce((s, r) => s + r.withdrawal, 0);
  const depleted = last.balance < 0;

  const retirementRow = retireAfterYears
    ? results.find((r) => r.year === retireAfterYears)
    : null;

  const retirementYears = retireAfterYears
    ? results.length - retireAfterYears
    : results.length;

  // How much of total returns was consumed vs still in corpus
  const returnsConsumed = Math.min(totalReturns, totalWithdrawn);
  const returnsSurplus = totalReturns - totalWithdrawn;

  const cards: Card[] = [
    // Card 1 — What you retire with (only simple mode)
    ...(retirementRow ? [{
      label: `Corpus at Retirement`,
      value: formatCompact(retirementRow.balance),
      sub: `After ${retireAfterYears} earning years`,
      color: 'violet',
    }] : []),

    // Card 2 — Final outcome
    {
      label: depleted ? 'Corpus ran out at' : 'Final balance',
      value: depleted ? `Year ${last.year}` : formatCompact(last.balance),
      sub: depleted
        ? `Lasted ${retirementYears} yrs in retirement`
        : `Still growing — never depleted`,
      subColor: depleted ? 'text-rose-500' : 'text-emerald-500',
      color: depleted ? 'rose' : 'emerald',
      alert: depleted,
    },

    // Card 3 — Returns vs Withdrawals (the confusing one, now explained)
    {
      label: 'Returns generated',
      value: formatCompact(totalReturns),
      sub: depleted
        ? `Expenses (${formatCompact(totalWithdrawn)}) exceeded returns by ${formatCompact(Math.abs(returnsSurplus))}`
        : `${formatCompact(returnsSurplus)} surplus after expenses`,
      subColor: depleted ? 'text-rose-500' : 'text-emerald-500',
      color: 'sky',
      note: 'Sum of annual investment returns over all years',
    },

    // Card 4 — What went out
    {
      label: 'Total withdrawn',
      value: formatCompact(totalWithdrawn),
      sub: `Over ${retirementYears} retirement years`,
      color: 'rose',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((c) => (
        <div
          key={c.label}
          className={`card relative overflow-hidden ${c.alert ? 'border-rose-800' : ''}`}
        >
          {c.alert && (
            <div className="absolute top-3 right-3 text-rose-400">
              <AlertTriangle size={14} />
            </div>
          )}
          <p className="text-xs text-slate-500 mb-1">{c.label}</p>
          <p className={`text-xl font-bold font-mono text-${c.color}-400`}>{c.value}</p>
          <p className={`text-xs mt-1 ${c.subColor ?? 'text-slate-600'}`}>{c.sub}</p>
          {c.note && (
            <p className="text-[10px] text-slate-700 mt-1 italic">{c.note}</p>
          )}
        </div>
      ))}
    </div>
  );
}
