/**
 * Cleans a key value based on the selected options
 */
function cleanKey(value, options) {
  if (value == null || value === '') return '';
  let v = String(value);
  if (options.trimSpaces) v = v.trim();
  if (options.caseInsensitive) v = v.toLowerCase();
  return v;
}

/**
 * Deduplicates rows by primary key, keeping first occurrence
 */
function deduplicateByKey(rows, keyCol, options) {
  const seen = new Set();
  const result = [];
  for (const row of rows) {
    const key = cleanKey(row[keyCol], options);
    if (options.ignoreEmptyKeys && !key) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(row);
  }
  return result;
}

/**
 * Merges two row objects based on conflict strategy.
 * Returns merged row with union of all columns.
 */
function mergeRows(rowA, rowB, allColumns, keyCol, strategy) {
  const merged = {};
  for (const col of allColumns) {
    const valA = rowA[col] ?? '';
    const valB = rowB[col] ?? '';
    const aStr = String(valA).trim();
    const bStr = String(valB).trim();

    if (col === keyCol) {
      merged[col] = aStr || bStr;
      continue;
    }

    const bothHave = aStr !== '' && bStr !== '';
    const conflict = bothHave && aStr !== bStr;

    if (!conflict) {
      merged[col] = aStr || bStr;
      continue;
    }

    switch (strategy) {
      case 'keepA':
        merged[col] = valA;
        break;
      case 'keepB':
        merged[col] = valB;
        break;
      case 'combine':
        merged[col] = `${valA} | ${valB}`;
        break;
      default:
        merged[col] = valA;
    }
  }
  return merged;
}

/**
 * Main comparison engine
 */
export function runComparison(fileAData, fileBData, config) {
  const {
    primaryKey,
    caseInsensitive = true,
    trimSpaces = true,
    ignoreEmptyKeys = true,
    mergeStrategy = 'keepA',
  } = config;

  const options = {
    caseInsensitive,
    trimSpaces,
    ignoreEmptyKeys,
  };

  const strategyMap = {
    'Keep File A\'s values': 'keepA',
    'Keep File B\'s values': 'keepB',
    'Combine values (File A | File B)': 'combine',
  };
  const strategy = strategyMap[mergeStrategy] || 'keepA';

  const keyCol = primaryKey;

  if (!fileAData.headers.includes(keyCol) || !fileBData.headers.includes(keyCol)) {
    throw new Error(`Primary key "${keyCol}" not found in both files`);
  }

  const dedupA = deduplicateByKey(fileAData.rows, keyCol, options);
  const dedupB = deduplicateByKey(fileBData.rows, keyCol, options);

  const keyIndexA = new Map();
  dedupA.forEach((row) => {
    const k = cleanKey(row[keyCol], options);
    if (!keyIndexA.has(k)) keyIndexA.set(k, row);
  });

  const keyIndexB = new Map();
  dedupB.forEach((row) => {
    const k = cleanKey(row[keyCol], options);
    if (!keyIndexB.has(k)) keyIndexB.set(k, row);
  });

  const allKeysA = new Set(keyIndexA.keys());
  const allKeysB = new Set(keyIndexB.keys());

  const onlyAKeys = [...allKeysA].filter((k) => !allKeysB.has(k));
  const bothKeys = [...allKeysA].filter((k) => allKeysB.has(k));
  const onlyBKeys = [...allKeysB].filter((k) => !allKeysA.has(k));

  const allColumns = [...new Set([...fileAData.headers, ...fileBData.headers])];

  const onlyARows = onlyAKeys.map((k) => {
    const row = { ...keyIndexA.get(k) };
    for (const col of allColumns) {
      if (row[col] === undefined) row[col] = '';
    }
    return row;
  });

  const bothRows = bothKeys.map((k) =>
    mergeRows(keyIndexA.get(k), keyIndexB.get(k), allColumns, keyCol, strategy)
  );

  const onlyBRows = onlyBKeys.map((k) => {
    const row = { ...keyIndexB.get(k) };
    for (const col of allColumns) {
      if (row[col] === undefined) row[col] = '';
    }
    return row;
  });

  const dupCountA = fileAData.rows.length - dedupA.length;
  const dupCountB = fileBData.rows.length - dedupB.length;

  return {
    onlyA: onlyARows,
    both: bothRows,
    onlyB: onlyBRows,
    allColumns,
    keyCol,
    stats: {
      totalA: fileAData.rows.length,
      totalB: fileBData.rows.length,
      dupA: dupCountA,
      dupB: dupCountB,
      dedupA: dedupA.length,
      dedupB: dedupB.length,
      inBoth: bothRows.length,
      onlyA: onlyARows.length,
      onlyB: onlyBRows.length,
    },
  };
}
