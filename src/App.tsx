import { useState, useEffect } from 'react';
import { Mode, SimpleFormData, AdvancedFormData, YearResult } from './types';
import { parseIndian } from './utils/format';
import { calculateSimple, calculateAdvanced } from './utils/calc';
import { createShareUrl, loadFromShareUrl } from './utils/api';
import { v4 as uuid } from './utils/uuid';
import Header from './components/Header';
import SimpleMode from './components/SimpleMode';
import AdvancedMode from './components/AdvancedMode';
import SummaryCards from './components/SummaryCards';
import BalanceChart from './components/BalanceChart';
import CashFlowChart from './components/CashFlowChart';
import ResultTable from './components/ResultTable';

const defaultSimple: SimpleFormData = {
  initial_balance: '',
  expected_interest_rate: 12,
  monthly_savings: '',
  savings_growth_rate: 10,
  retire_after_years: 25,
  monthly_expenses: '',
  expense_growth_rate: 6,
};

const defaultAdvanced: AdvancedFormData = {
  initial_balance: '',
  expected_interest_rate: 12,
  deposit_schedules: [],
  withdrawal_schedules: [],
  goals: [],
};

type ResultTab = 'chart' | 'cashflow' | 'table';

export default function App() {
  const [mode, setMode] = useState<Mode>('simple');
  const [simpleData, setSimpleData] = useState<SimpleFormData>(defaultSimple);
  const [advancedData, setAdvancedData] = useState<AdvancedFormData>(defaultAdvanced);
  const [results, setResults] = useState<YearResult[]>([]);
  const [retireAfterYears, setRetireAfterYears] = useState<number | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [resultTab, setResultTab] = useState<ResultTab>('chart');
  const [sharing, setSharing] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  useEffect(() => {
    loadFromShareUrl().then((config) => {
      if (!config) return;
      const c = config as { mode: Mode; data: SimpleFormData | AdvancedFormData };
      setMode(c.mode);
      if (c.mode === 'simple') setSimpleData(c.data as SimpleFormData);
      else setAdvancedData(c.data as AdvancedFormData);
    });
  }, []);

  function handleSubmit() {
    setError(null);
    try {
      if (mode === 'simple') {
        const results = calculateSimple({
          initial_balance: parseIndian(simpleData.initial_balance),
          expected_interest_rate: simpleData.expected_interest_rate,
          monthly_savings: parseIndian(simpleData.monthly_savings),
          savings_growth_rate: simpleData.savings_growth_rate,
          retire_after_years: simpleData.retire_after_years,
          monthly_expenses: parseIndian(simpleData.monthly_expenses),
          expense_growth_rate: simpleData.expense_growth_rate,
        });
        setResults(results);
        setRetireAfterYears(simpleData.retire_after_years);
      } else {
        setRetireAfterYears(undefined);
        const results = calculateAdvanced({
          initial_balance: parseIndian(advancedData.initial_balance),
          expected_interest_rate: advancedData.expected_interest_rate,
          deposit_schedules: advancedData.deposit_schedules.map((s) => ({
            amount: parseIndian(s.amount),
            frequency: s.frequency,
            change_percentage: s.change_percentage,
            year_range: s.year_range,
          })),
          withdrawal_schedules: advancedData.withdrawal_schedules.map((s) => ({
            amount: parseIndian(s.amount),
            frequency: s.frequency,
            change_percentage: s.change_percentage,
            year_range: s.year_range,
          })),
          goals: advancedData.goals.map((g) => ({
            name: g.name,
            amount: parseIndian(g.amount),
            inflation_rate: g.inflation_rate,
            year: g.year,
          })),
        });
        setResults(results);
      }
      setResultTab('chart');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Calculation failed');
    }
  }

  async function handleShare() {
    setSharing(true);
    try {
      const url = await createShareUrl({
        mode,
        data: mode === 'simple' ? simpleData : advancedData,
      });
      setShareUrl(url);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to create share link');
    } finally {
      setSharing(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950">
      <Header onShare={handleShare} sharing={sharing} shareUrl={shareUrl} />

      <main className="max-w-7xl mx-auto px-4 py-6 lg:grid lg:grid-cols-[360px_1fr] lg:gap-6 lg:items-start">

        {/* Input panel */}
        <div className="card mb-6 lg:mb-0 lg:sticky lg:top-16">
          <div className="flex border-b border-slate-800 mb-5 gap-4">
            {(['simple', 'advanced'] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`text-[10px] font-mono font-bold tracking-widest uppercase pb-2.5 -mb-px border-b-2 transition-colors ${
                  mode === m
                    ? 'border-green-500 text-green-400'
                    : 'border-transparent text-slate-600 hover:text-slate-400'
                }`}
              >
                {m === 'simple' ? 'Simple' : 'Advanced'}
              </button>
            ))}
          </div>

          {mode === 'simple' ? (
            <SimpleMode data={simpleData} onChange={setSimpleData} onSubmit={handleSubmit} loading={false} />
          ) : (
            <AdvancedMode data={advancedData} onChange={setAdvancedData} onSubmit={handleSubmit} loading={false} />
          )}
        </div>

        {/* Results panel */}
        <div className="space-y-4">
          {error && (
            <div className="bg-rose-950/40 border border-rose-800/60 text-rose-400 text-xs font-mono px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {results.length === 0 && !error && (
            <div className="card flex flex-col items-center justify-center py-24 text-center">
              <p className="section-label text-slate-700 mb-2">No projection yet</p>
              <p className="text-xs text-slate-700">Fill in the inputs and hit Calculate</p>
            </div>
          )}

          {results.length > 0 && (
            <>
              <SummaryCards results={results} retireAfterYears={retireAfterYears} />

              <div className="flex border-b border-slate-800 gap-4">
                {([
                  { key: 'chart', label: 'Balance' },
                  { key: 'cashflow', label: 'Cash Flow' },
                  { key: 'table', label: 'Table' },
                ] as { key: ResultTab; label: string }[]).map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setResultTab(key)}
                    className={`text-[10px] font-mono font-bold tracking-widest uppercase pb-2 -mb-px border-b-2 transition-colors ${
                      resultTab === key
                        ? 'border-green-500 text-green-400'
                        : 'border-transparent text-slate-600 hover:text-slate-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {resultTab === 'chart' && <BalanceChart results={results} retireAfterYears={retireAfterYears} />}
              {resultTab === 'cashflow' && <CashFlowChart results={results} />}
              {resultTab === 'table' && <ResultTable results={results} />}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
