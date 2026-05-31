import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { YearResult } from '../types';
import { formatCurrency } from '../utils/format';

interface Props {
  results: YearResult[];
}

export default function ResultTable({ results }: Props) {
  const [showAll, setShowAll] = useState(false);
  const displayed = showAll ? results : results.slice(0, 25);

  return (
    <div className="card overflow-hidden p-0">
      <div className="px-5 py-4 border-b border-slate-800">
        <p className="text-sm font-semibold text-slate-300">Year-by-Year Breakdown</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-800">
              {['Year', 'Interest', 'Deposits', 'Withdrawals', 'Net Change', 'Balance'].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-slate-500 font-medium whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayed.map((r, i) => {
              const hasGoal = r.goals && r.goals.length > 0;
              const isNegative = r.balance < 0;
              return (
                <tr
                  key={r.year}
                  className={`border-b border-slate-800/50 transition-colors ${
                    isNegative
                      ? 'bg-rose-900/10'
                      : hasGoal
                      ? 'bg-amber-900/10'
                      : i % 2 === 0
                      ? 'bg-slate-900/30'
                      : ''
                  }`}
                >
                  <td className="px-4 py-2.5 font-medium text-slate-300">
                    <div className="flex items-center gap-1.5">
                      {r.year}
                      {hasGoal && (
                        <span title={r.goals!.map((g) => g.name).join(', ')}
                          className="text-amber-400 cursor-help">🎯</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-sky-400 font-mono">{formatCurrency(r.interest)}</td>
                  <td className="px-4 py-2.5 text-emerald-400 font-mono">{formatCurrency(r.deposit)}</td>
                  <td className="px-4 py-2.5 text-rose-400 font-mono">{formatCurrency(r.withdrawal)}</td>
                  <td className={`px-4 py-2.5 font-mono ${r.net_change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {r.net_change >= 0 ? '+' : ''}{formatCurrency(r.net_change)}
                  </td>
                  <td className={`px-4 py-2.5 font-mono font-semibold ${isNegative ? 'text-rose-400' : 'text-amber-400'}`}>
                    {formatCurrency(r.balance)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {results.length > 25 && (
        <button
          onClick={() => setShowAll((s) => !s)}
          className="w-full flex items-center justify-center gap-1.5 py-3 text-xs text-slate-500 hover:text-slate-300 transition-colors border-t border-slate-800"
        >
          {showAll ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          {showAll ? 'Show less' : `Show all ${results.length} years`}
        </button>
      )}
    </div>
  );
}
