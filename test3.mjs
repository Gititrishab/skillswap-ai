import fs from 'fs';
async function run() {
  const resp = await fetch('http://localhost:3000/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'hello' }] })
  });
  const text = await resp.text();
  fs.writeFileSync('test_out3.txt', 'Status:' + resp.status + '\n' + text);
}
run();
