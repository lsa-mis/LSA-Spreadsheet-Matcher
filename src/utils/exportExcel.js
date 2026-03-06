import * as XLSX from 'xlsx';

/**
 * Exports comparison results to a multi-sheet Excel workbook
 */
export function exportToExcel(result, fileAName, fileBName, keyCol) {
  const wb = XLSX.utils.book_new();
  const metaCols = ['Source Status', 'Match Key Used'];

  const addSheet = (rows, sheetName, sourceStatus) => {
    const cols = [...result.allColumns, ...metaCols];
    const data = rows.map((row) => {
      const arr = cols.map((c) => {
        if (c === 'Source Status') return sourceStatus;
        if (c === 'Match Key Used') return keyCol;
        return row[c] ?? '';
      });
      return arr;
    });
    const ws = XLSX.utils.aoa_to_sheet([cols, ...data]);
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  };

  const safeName = (name, maxLen = 31) => {
    const base = (name || 'File').replace(/\.(csv|xlsx|xls)$/i, '');
    return base.slice(0, maxLen);
  };

  addSheet(result.onlyA, `Only in ${safeName(fileAName)}`, 'File A Only');
  addSheet(result.both, 'In Both', 'Both');
  addSheet(result.onlyB, `Only in ${safeName(fileBName)}`, 'File B Only');

  XLSX.writeFile(wb, 'spreadsheet-comparison-report.xlsx');
}
