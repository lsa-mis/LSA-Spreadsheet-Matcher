import { Key, Settings2, CheckSquare, Square } from 'lucide-react';

const MERGE_OPTIONS = [
  "Keep File A's values",
  "Keep File B's values",
  "Combine values (File A | File B)",
];

export function ConfigurationPanel({
  sharedHeaders,
  primaryKey,
  onPrimaryKeyChange,
  caseInsensitive,
  trimSpaces,
  ignoreEmptyKeys,
  onToggleCaseInsensitive,
  onToggleTrimSpaces,
  onToggleIgnoreEmptyKeys,
  mergeStrategy,
  onMergeStrategyChange,
}) {
  if (!sharedHeaders?.length) return null;

  return (
    <div className="rounded-xl border border-slate-600/50 bg-slate-800/40 p-6 backdrop-blur-sm">
      <div className="mb-6 flex items-center gap-2">
        <Settings2 className="h-5 w-5 text-amber-400" />
        <h2 className="text-lg font-semibold text-slate-200">Configuration</h2>
      </div>

      <div className="space-y-6">
        <div>
          <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
            <Key className="h-4 w-4" />
            Primary Key (Matching Column)
          </label>
          <select
            value={primaryKey}
            onChange={(e) => onPrimaryKeyChange(e.target.value)}
            className="w-full rounded-lg border border-slate-600 bg-slate-900/80 px-4 py-2.5 text-slate-200 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50"
          >
            <option value="">Select a column...</option>
            {sharedHeaders.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>

        <div>
          <p className="mb-3 text-sm font-medium text-slate-300">Data Cleaning</p>
          <div className="space-y-2">
            <Toggle
              checked={caseInsensitive}
              onChange={onToggleCaseInsensitive}
              label="Ignore capitalization (Case-insensitive)"
            />
            <Toggle
              checked={trimSpaces}
              onChange={onToggleTrimSpaces}
              label="Trim extra spaces"
            />
            <Toggle
              checked={ignoreEmptyKeys}
              onChange={onToggleIgnoreEmptyKeys}
              label="Ignore rows with empty Primary Keys"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">
            Merge Conflict Strategy
          </label>
          <p className="mb-2 text-xs text-slate-500">
            When a row exists in both files with different values, choose how to resolve. &quot;Combine&quot; produces &quot;Value A | Value B&quot;—avoid for name columns.
          </p>
          <select
            value={mergeStrategy}
            onChange={(e) => onMergeStrategyChange(e.target.value)}
            className="w-full rounded-lg border border-slate-600 bg-slate-900/80 px-4 py-2.5 text-slate-200 outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50"
          >
            {MERGE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-slate-700/30"
    >
      {checked ? (
        <CheckSquare className="h-5 w-5 shrink-0 text-emerald-400" />
      ) : (
        <Square className="h-5 w-5 shrink-0 text-slate-500" />
      )}
      <span className="text-sm text-slate-300">{label}</span>
    </button>
  );
}
