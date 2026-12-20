// A small RFC 4180 reader: quoted fields may hold commas, doubled quotes and
// line breaks. Rows end with \n or \r\n; a final line break is optional.
// One leading byte order mark is dropped: spreadsheet exports often add it
// so that Excel reads UTF-8, and it is not part of the first field.
export function parseCsv(input) {
  const text = input.startsWith('\uFEFF') ? input.slice(1) : input;
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') field += text[i++];
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"' && field === '') {
      quoted = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += c;
    }
  }
  if (field !== '' || row.length) rows.push([...row, field]);
  return rows;
}
