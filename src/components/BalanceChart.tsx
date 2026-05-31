import {
  ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Legend, Area,
} from 'recharts';
import { YearResult } from '../types';
import { formatCompact, formatCurrency } from '../utils/format';

interface Props {
  results: YearResult[];
  retireAfterYears?: number;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  const data: YearResult = payload[0]?.payload;
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs shadow-xl min-w-48">
      <p className="font-semibold text-slate-300 mb-2">Year {label}</p>
      <div className="space-y-1">
        <Row label="Balance" value={data.balance} color="text-amber-400" />
        <Row label="Interest" value={data.interest} color="text-sky-400" />
        <Row label="Deposits" value={data.deposit} color="text-emerald-400" />
        <Row label="Withdrawals" value={data.withdrawal} color="text-rose-400" />
        <Row label="Net change" value={data.net_change} color={data.net_change >= 0 ? 'text-emerald-400' : 'text-rose-400'} />
        {data.goals?.map((g) => (
          <Row key={g.name} label={`🎯 ${g.name}`} value={g.amount} color="text-amber-300" />
        ))}
      </div>
    </div>
  );
};

const Row = ({ label, value, color }: { label: string; value: number; color: string }) => (
  <div className="flex justify-between gap-4">
    <span className="text-slate-500">{label}</span>
    <span className={`font-mono ${color}`}>{formatCompact(value)}</span>
  </div>
);

export default function BalanceChart({ results, retireAfterYears }: Props) {
  const goalYears = results
    .filter((r) => r.goals && r.goals.length > 0)
    .map((r) => r.year);

  const yFormatter = (v: number) => formatCompact(v);

  return (
    <div className="card">
      <p className="text-sm font-semibold text-slate-300 mb-4">Portfolio Balance Over Time</p>
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={results} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis
            dataKey="year"
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: '#1e293b' }}
          />
          <YAxis
            tickFormatter={yFormatter}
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

          {retireAfterYears && (
            <ReferenceLine
              x={retireAfterYears}
              stroke="#22c55e"
              strokeWidth={1}
              strokeDasharray="4 3"
              label={{ value: 'Retired', position: 'top', fill: '#22c55e', fontSize: 10, fontFamily: 'Space Mono' }}
            />
          )}

          {goalYears.map((y) => (
            <ReferenceLine
              key={y}
              x={y}
              stroke="#f59e0b"
              strokeDasharray="4 4"
              strokeOpacity={0.5}
            />
          ))}

          <Bar dataKey="deposit" name="Deposit" fill="#059669" opacity={0.4} barSize={4} />
          <Bar dataKey="withdrawal" name="Withdrawal" fill="#e11d48" opacity={0.4} barSize={4} />
          <Line
            type="monotone"
            dataKey="balance"
            name="Balance"
            stroke="#f59e0b"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 4, fill: '#f59e0b' }}
          />
        </ComposedChart>
      </ResponsiveContainer>
      {goalYears.length > 0 && (
        <p className="text-xs text-slate-600 mt-2 text-center">
          Dashed lines mark life goal events
        </p>
      )}
    </div>
  );
}
