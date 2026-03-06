import { useState, useMemo, useCallback, useEffect } from 'react';
import { FileSpreadsheet, Play, Loader2, AlertCircle } from 'lucide-react';
import { FileDropzone } from './components/FileDropzone';
import { ConfigurationPanel } from './components/ConfigurationPanel';
import { ResultsDashboard } from './components/ResultsDashboard';
import { runComparison } from './utils/compareEngine';

const MERGE_OPTIONS = [
  "Keep File A's values",
  "Keep File B's values",
  "Combine values (File A | File B)",
];

function App() {
  const [fileA, setFileA] = useState(null);
  const [fileB, setFileB] = useState(null);
  const [primaryKey, setPrimaryKey] = useState('');
  const [caseInsensitive, setCaseInsensitive] = useState(true);
  const [trimSpaces, setTrimSpaces] = useState(true);
  const [ignoreEmptyKeys, setIgnoreEmptyKeys] = useState(true);
  const [mergeStrategy, setMergeStrategy] = useState(MERGE_OPTIONS[0]);
  const [result, setResult] = useState(null);
  const [isComparing, setIsComparing] = useState(false);
  const [compareError, setCompareError] = useState(null);

  const sharedHeaders = useMemo(() => {
    if (!fileA?.headers || !fileB?.headers) return [];
    const setA = new Set(fileA.headers);
    return fileB.headers.filter((h) => setA.has(h));
  }, [fileA, fileB]);

  const configReady = useMemo(
    () => Boolean(fileA && fileB && primaryKey && sharedHeaders.includes(primaryKey)),
    [fileA, fileB, primaryKey, sharedHeaders]
  );

  const handleCompare = useCallback(() => {
    if (!configReady) return;
    setCompareError(null);
    setIsComparing(true);
    setResult(null);
    try {
      const res = runComparison(fileA, fileB, {
        primaryKey,
        caseInsensitive,
        trimSpaces,
        ignoreEmptyKeys,
        mergeStrategy,
      });
      setResult(res);
    } catch (err) {
      setCompareError(err.message || 'Comparison failed');
    } finally {
      setIsComparing(false);
    }
  }, [
    configReady,
    fileA,
    fileB,
    primaryKey,
    caseInsensitive,
    trimSpaces,
    ignoreEmptyKeys,
    mergeStrategy,
  ]);

  const handleReset = useCallback(() => {
    setFileA(null);
    setFileB(null);
    setPrimaryKey('');
    setCaseInsensitive(true);
    setTrimSpaces(true);
    setIgnoreEmptyKeys(true);
    setMergeStrategy(MERGE_OPTIONS[0]);
    setResult(null);
    setCompareError(null);
  }, []);

  const handleFileALoaded = useCallback((data) => {
    setFileA(data);
    setResult(null);
    setCompareError(null);
  }, []);

  const handleFileBLoaded = useCallback((data) => {
    setFileB(data);
    setResult(null);
    setCompareError(null);
  }, []);

  useEffect(() => {
    if (sharedHeaders.length > 0 && !sharedHeaders.includes(primaryKey)) {
      setPrimaryKey(sharedHeaders[0]);
    }
  }, [sharedHeaders, primaryKey]);


  return (
    <div className="mx-auto min-h-screen max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-10 text-center">
        <div className="mb-4 inline-flex items-center justify-center rounded-2xl bg-slate-800/60 p-4">
          <FileSpreadsheet className="h-12 w-12 text-emerald-400" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl">
          LSA Spreadsheet Matcher
        </h1>
        <p className="mt-2 text-slate-400">
          Compare two spreadsheets, match by key, and export a categorized Excel report.
        </p>
      </header>

      <main className="space-y-8">
        <section className="grid gap-6 sm:grid-cols-2">
          <FileDropzone
            label="File A"
            onFileLoaded={handleFileALoaded}
            onClear={() => setFileA(null)}
            data={fileA}
            disabled={isComparing}
          />
          <FileDropzone
            label="File B"
            onFileLoaded={handleFileBLoaded}
            onClear={() => setFileB(null)}
            data={fileB}
            disabled={isComparing}
          />
        </section>

        {fileA && fileB && (
          <>
            <ConfigurationPanel
              sharedHeaders={sharedHeaders}
              primaryKey={primaryKey}
              onPrimaryKeyChange={setPrimaryKey}
              caseInsensitive={caseInsensitive}
              trimSpaces={trimSpaces}
              ignoreEmptyKeys={ignoreEmptyKeys}
              onToggleCaseInsensitive={setCaseInsensitive}
              onToggleTrimSpaces={setTrimSpaces}
              onToggleIgnoreEmptyKeys={setIgnoreEmptyKeys}
              mergeStrategy={mergeStrategy}
              onMergeStrategyChange={setMergeStrategy}
            />

            {sharedHeaders.length === 0 && (
              <div
                className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-amber-200"
                role="alert"
              >
                <AlertCircle className="h-5 w-5 shrink-0" />
                <p>
                  No shared column headers found between the two files. Upload files that have at
                  least one matching column name to use as the primary key.
                </p>
              </div>
            )}

            {sharedHeaders.length > 0 && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleCompare}
                  disabled={!configReady || isComparing}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-emerald-900/30 transition hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isComparing ? (
                    <>
                      <Loader2 className="h-6 w-6 animate-spin" />
                      Comparing...
                    </>
                  ) : (
                    <>
                      <Play className="h-6 w-6" />
                      Run Comparison
                    </>
                  )}
                </button>
              </div>
            )}

            {compareError && (
              <div
                className="flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-200"
                role="alert"
              >
                <AlertCircle className="h-5 w-5 shrink-0" />
                <p>{compareError}</p>
              </div>
            )}

            {result && (
              <ResultsDashboard
                result={result}
                fileAName={fileA.fileName}
                fileBName={fileB.fileName}
                onReset={handleReset}
              />
            )}
          </>
        )}
      </main>

      <footer className="mt-16 border-t border-slate-700/50 pt-6 text-center text-sm text-slate-500">
        Runs entirely in your browser. No data is sent to any server.
      </footer>
    </div>
  );
}

export default App;
