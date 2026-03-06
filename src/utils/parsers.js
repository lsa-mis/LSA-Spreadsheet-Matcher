import * as XLSX from 'xlsx';

const ACCEPTED_TYPES = [
  'text/csv',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

const ACCEPTED_EXTENSIONS = ['.csv', '.xlsx', '.xls'];

/**
 * Validates that a file is an accepted spreadsheet type
 */
export function isValidFileType(file) {
  const ext = '.' + (file.name.split('.').pop() || '').toLowerCase();
  return ACCEPTED_EXTENSIONS.includes(ext) || ACCEPTED_TYPES.includes(file.type);
}

/**
 * Parses a spreadsheet file into an array of row objects (first row = headers)
 */
export function parseSpreadsheet(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, {
          type: 'array',
          cellDates: true,
          cellNF: false,
          cellText: false,
        });

        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, {
          header: 1,
          defval: '',
          raw: false,
        });

        if (!jsonData || jsonData.length === 0) {
          reject(new Error('File is empty or has no data'));
          return;
        }

        const seen = new Set();
        const headers = jsonData[0].map((h, i) => {
          const v = String(h ?? '').trim();
          const base = v || `Column_${i + 1}`;
          let key = base;
          let n = 0;
          while (seen.has(key)) {
            n++;
            key = `${base}_${n}`;
          }
          seen.add(key);
          return key;
        });
        const rows = jsonData.slice(1).map((row, idx) => {
          const obj = {};
          headers.forEach((header, i) => {
            obj[header] = row[i] != null ? String(row[i]) : '';
          });
          return obj;
        });

        resolve({ headers, rows, fileName: file.name });
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
}
