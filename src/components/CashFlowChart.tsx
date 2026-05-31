import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, Cell,
} from 'recharts';
import { YearResult } from '../types';
import { formatCompact } from '../utils/format';

interface Props {
  results: YearResult[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs shadow-xl">
      <p className="font-semibold text-slate-300 mb-2">Year {label}</p>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex justify-between gap-4">
          <span style={{ color: p.color }}>{p.name}</span>
          <span className="font-mono text-slate-300">{formatCompact(Math.abs(p.value))}</span>
        </div>
      ))}
    </div>
  );
};

export default function CashFlowChart({ results }: Props) {
  // Show every 5th year if there are many results
  const step = results.length > 30 ? 5 : 1;
  const data = results.filter((r) => r.year % step === 0);

  return (
    <div className="card">
      <p className="text-sm font-semibold text-slate-300 mb-4">Annual Cash Flow</p>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis
            dataKey="year"
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: '#1e293b' }}
          />
          <YAxis
            tickFormatter={(v) => formatCompact(v)}
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={90}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }}
            formatter={(v) => <span style={{ color: '#94a3b8' }}>{v}</span>}
          />
          <Bar dataKey="interest" name="Interest" fill="#38bdf8" radius={[2, 2, 0, 0]} />
          <Bar dataKey="deposit" name="Deposit" fill="#10b981" radius={[2, 2, 0, 0]} />
          <Bar dataKey="withdrawal" name="Withdrawal" fill="#f43f5e" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
