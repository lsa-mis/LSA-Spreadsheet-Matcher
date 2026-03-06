import { useCallback, useState } from 'react';
import { FileSpreadsheet, Upload, X, Loader2 } from 'lucide-react';
import { isValidFileType, parseSpreadsheet } from '../utils/parsers';

export function FileDropzone({ label, onFileLoaded, onClear, data, disabled }) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFile = useCallback(
    async (file) => {
      if (!file || !isValidFileType(file)) {
        setError('Please upload a .csv, .xlsx, or .xls file');
        return;
      }
      setError(null);
      setIsLoading(true);
      try {
        const parsed = await parseSpreadsheet(file);
        onFileLoaded(parsed);
      } catch (err) {
        setError(err.message || 'Failed to parse file');
      } finally {
        setIsLoading(false);
      }
    },
    [onFileLoaded]
  );

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer?.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onInputChange = useCallback(
    (e) => {
      const file = e.target?.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleClear = useCallback(() => {
    setError(null);
    onClear();
  }, [onClear]);

  if (data) {
    return (
      <div className="rounded-xl border border-slate-600/50 bg-slate-800/40 p-4 backdrop-blur-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="font-medium text-slate-200 truncate">{data.fileName}</p>
              <p className="text-sm text-slate-400">
                {data.headers.length} columns • {data.rows.length} rows
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClear}
            disabled={disabled}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-700/50 hover:text-rose-400 disabled:opacity-50"
            aria-label="Remove file"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-300">{label}</label>
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={`
          relative flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed
          transition-colors
          ${isDragging ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-600 bg-slate-800/30 hover:border-slate-500 hover:bg-slate-800/50'}
          ${disabled ? 'cursor-not-allowed opacity-60' : ''}
        `}
      >
        <input
          type="file"
          accept=".csv,.xlsx,.xls,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onChange={onInputChange}
          disabled={disabled}
          className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />
        {isLoading ? (
          <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
        ) : (
          <>
            <Upload className="mb-2 h-10 w-10 text-slate-400" />
            <p className="text-sm text-slate-300">
              Drop file here or <span className="text-emerald-400">browse</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">.csv, .xlsx, .xls</p>
          </>
        )}
      </div>
      {error && (
        <p className="text-sm text-rose-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
