/** Builds .csv and .xlsx files in the browser from rows of plain values. */
const encoder = new TextEncoder();

function download(name, type, parts) {
  const url = URL.createObjectURL(new Blob(parts, { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Text that a spreadsheet would run as a formula is stored as text. */
const safe = (value) => (typeof value === 'string' && /^[=+\-@\t\r]/.test(value) ? `'${value}` : value ?? '');

export function downloadCsv(name, head, rows) {
  const cell = (v) => `"${String(safe(v)).replaceAll('"', '""')}"`;
  // The first character tells Excel the file is UTF-8, so Hindi names stay readable.
  download(`${name}.csv`, 'text/csv', ['\ufeff', [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n')]);
}

const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (bytes) => (bytes.reduce((c, b) => CRC[(c ^ b) & 0xff] ^ (c >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0;

/** A plain ZIP container without compression, which is all an .xlsx file needs. */
function zip(files) {
  const body = [];
  const index = [];
  let offset = 0;
  for (const [name, text] of files) {
    const path = encoder.encode(name);
    const data = encoder.encode(text);
    const info = new DataView(new ArrayBuffer(26));
    info.setUint16(0, 20, true);
    info.setUint16(2, 0x0800, true);
    info.setUint16(8, 0x21, true); // 1 January 1980
    info.setUint32(10, crc32(data), true);
    info.setUint32(14, data.length, true);
    info.setUint32(18, data.length, true);
    info.setUint16(22, path.length, true);
    const common = new Uint8Array(info.buffer);
    body.push(new Uint8Array([0x50, 0x4b, 3, 4]), common, path, data);
    const tail = new DataView(new ArrayBuffer(14));
    tail.setUint32(10, offset, true);
    index.push(new Uint8Array([0x50, 0x4b, 1, 2, 20, 0]), common, new Uint8Array(tail.buffer), path);
    offset += 30 + path.length + data.length;
  }
  const size = index.reduce((n, p) => n + p.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  return [...body, ...index, new Uint8Array(end.buffer)];
}

const xml = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const NS = 'http://schemas.openxmlformats.org';

export function xlsxParts(head, rows) {
  const cell = (v) => (typeof v === 'number' ? `<c><v>${v}</v></c>` : `<c t="inlineStr"><is><t xml:space="preserve">${xml(v ?? '')}</t></is></c>`);
  const sheet = [head, ...rows].map((r) => `<row>${r.map(cell).join('')}</row>`).join('');
  return zip([
    ['[Content_Types].xml', `${HEAD}<Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`],
    ['_rels/.rels', `${HEAD}<Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${HEAD}<workbook xmlns="${NS}/spreadsheetml/2006/main" xmlns:r="${NS}/officeDocument/2006/relationships"><sheets><sheet name="Mera Wall" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${HEAD}<Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`],
    ['xl/worksheets/sheet1.xml', `${HEAD}<worksheet xmlns="${NS}/spreadsheetml/2006/main"><sheetData>${sheet}</sheetData></worksheet>`],
  ]);
}

export const downloadExcel = (name, head, rows) =>
  download(`${name}.xlsx`, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', xlsxParts(head, rows));
