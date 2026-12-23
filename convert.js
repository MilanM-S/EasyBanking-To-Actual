// Conversion from the Belgian bank export to Actual Budget CSV.
function parseCsv(text, sep = ';') {
  const rows = []; let row = [], f = '', q = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { f += '"'; i++; }
      else if (c === '"') q = false;
      else f += c;
    } else if (c === '"' && f === '') q = true;
    else if (c === sep) { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
    else if (c !== '\r') f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(v => v.trim() !== ''));
}

function readBank(text) {
  const [head, ...rows] = parseCsv(text);
  const need = ['Uitvoeringsdatum', 'Valutadatum', 'Bedrag', 'Rekeningnummer', 'Type verrichting',
    'Tegenpartij', 'Naam van de tegenpartij', 'Mededeling', 'Details', 'Status'];
  const missing = need.filter(n => !head?.includes(n));
  if (missing.length) throw new Error('This is not the expected bank export. Missing columns: ' + missing.join(', '));
  return rows.map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])));
}

function toActual(r, dateCol) {
  const d = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(r[dateCol]);
  const amount = r.Bedrag.replace(/\./g, '').replace(',', '.');
  if (!d || !/^-?\d+(\.\d+)?$/.test(amount)) throw new Error(`Cannot read the row dated "${r[dateCol]}" with amount "${r.Bedrag}".`);
  const payee = r['Naam van de tegenpartij'] || r['Type verrichting'];
  let notes = [r.Mededeling, r.Tegenpartij].filter(Boolean).join(' | ');
  if (!notes && !r['Naam van de tegenpartij']) notes = r.Details;
  return [`${d[3]}-${d[2]}-${d[1]}`, payee, notes, amount];
}

function toCsv(rows) {
  return [['Date', 'Payee', 'Notes', 'Amount'], ...rows]
    .map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n') + '\r\n';
}

if (typeof module !== 'undefined') module.exports = { readBank, toActual, toCsv };
