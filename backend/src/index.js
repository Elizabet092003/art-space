import { createApp } from './app.js';
import { env } from './env.js';

const server = createApp();
server.listen(env.PORT, () => {
  console.log('[api] http://localhost:' + env.PORT + '  (' + env.NODE_ENV + ')');
});
