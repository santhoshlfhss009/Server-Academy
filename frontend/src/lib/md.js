const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inl = (s) =>
  esc(s).replace(/\{\{(.+?)\}\}/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

export function md(src = '') {
  const lines = src.replace(/^\n/, '').split('\n');
  let out = '', list = null, code = null, buf = [];
  const close = () => { if (list) { out += '</' + list + '>'; list = null; } };
  for (const raw of lines) {
    if (code !== null) {
      if (raw.trim() === '~~~') {
        out += '<pre><button class="cp" type="button">copy</button><code>' + esc(buf.join('\n')) + '</code></pre>';
        code = null; buf = [];
      } else buf.push(raw);
      continue;
    }
    if (raw.startsWith('~~~')) { close(); code = raw.slice(3).trim(); buf = []; continue; }
    if (raw.startsWith('### ')) { close(); out += '<h4>' + inl(raw.slice(4)) + '</h4>'; continue; }
    if (raw.startsWith('## ')) { close(); out += '<h3>' + inl(raw.slice(3)) + '</h3>'; continue; }
    if (raw.startsWith('!! ')) { close(); out += '<div class="call"><b>Warning</b> ' + inl(raw.slice(3)) + '</div>'; continue; }
    if (raw.startsWith('TIP ')) { close(); out += '<div class="call tip"><b>Tip</b> ' + inl(raw.slice(4)) + '</div>'; continue; }
    let m;
    if ((m = raw.match(/^- (.*)/))) { if (list !== 'ul') { close(); out += '<ul>'; list = 'ul'; } out += '<li>' + inl(m[1]) + '</li>'; continue; }
    if ((m = raw.match(/^\d+\. (.*)/))) { if (list !== 'ol') { close(); out += '<ol>'; list = 'ol'; } out += '<li>' + inl(m[1]) + '</li>'; continue; }
    if (raw.trim() === '') { close(); continue; }
    close(); out += '<p>' + inl(raw) + '</p>';
  }
  close();
  return out;
}
