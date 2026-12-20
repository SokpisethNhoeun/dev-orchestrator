// Starts a project's HTTP server on a free local port for one check.
import { once } from 'node:events';

export async function withServer(server, fn) {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    return await fn(async (path, init) => {
      const response = await fetch(base + path, init);
      const text = await response.text();
      let body;
      try {
        body = JSON.parse(text);
      } catch {
        body = text;
      }
      return { status: response.status, headers: response.headers, body };
    });
  } finally {
    server.close();
    server.closeAllConnections();
  }
}
