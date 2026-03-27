async function run() {
  try {
    const resp = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: 'hello' }] })
    });
    console.log('Status:', resp.status);
    const text = await resp.text();
    console.log('Body length:', text.length);
    console.log('Body prefix:', text.substring(0, 100));
  } catch (err) {
    console.error('Fetch failed:', err);
  }
}
run();
