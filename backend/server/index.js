import app from './app.js';
import { getEnv } from './lib/env.js';

const { port, nodeEnv } = getEnv();

app.listen(port, () => {
  console.log(`[backend] Tap Out Accessories API listening on http://localhost:${port} (${nodeEnv})`);
});
