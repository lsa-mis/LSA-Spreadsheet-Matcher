import { FileText, GitMerge, ArrowRightLeft, Download } from 'lucide-react';
import { exportToExcel } from '../utils/exportExcel';

const StatCard = ({ icon: Icon, label, value, accent }) => (
  <div
    className={`rounded-xl border p-4 backdrop-blur-sm ${
      accent
        ? 'border-emerald-500/30 bg-emerald-500/10'
        : 'border-slate-600/50 bg-slate-800/40'
    }`}
  >
    <div className="flex items-center gap-3">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
          accent ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700/50 text-slate-400'
        }`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-100">{value}</p>
        <p className="text-sm text-slate-400">{label}</p>
      </div>
    </div>
  </div>
);

export function ResultsDashboard({ result, fileAName, fileBName, onReset }) {
  if (!result) return null;

  const { stats, keyCol } = result;

  const handleDownload = () => {
    exportToExcel(result, fileAName, fileBName, keyCol);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-600/50 bg-slate-800/40 p-6 backdrop-blur-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-200">Results Summary</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <StatCard
            icon={FileText}
            label="Total rows in File A"
            value={stats.totalA}
          />
          <StatCard
            icon={FileText}
            label="Total rows in File B"
            value={stats.totalB}
          />
          <StatCard
            icon={GitMerge}
            label="Duplicates removed (A / B)"
            value={`${stats.dupA} / ${stats.dupB}`}
          />
          <StatCard
            icon={ArrowRightLeft}
            label="In Both"
            value={stats.inBoth}
            accent
          />
          <StatCard
            icon={FileText}
            label="Only in File A"
            value={stats.onlyA}
          />
          <StatCard
            icon={FileText}
            label="Only in File B"
            value={stats.onlyB}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 font-medium text-white transition hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-slate-900"
        >
          <Download className="h-5 w-5" />
          Download Excel Report
        </button>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-800/60 px-5 py-2.5 font-medium text-slate-300 transition hover:bg-slate-700/50 hover:text-slate-200"
        >
          Start New Comparison
        </button>
      </div>
    </div>
  );
}
