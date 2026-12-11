import serverless from 'serverless-http';
import { createApp } from '../../src/app.js';

const app = createApp();
const serverlessHandler = serverless(app);

// Netlify отдаёт то объект, то base64-строку; путь приходит с префиксом функции
function normalize(event) {
  const e = { ...event };

  if (e.path) {
    e.path = e.path
      .replace('/.netlify/functions/api', '')
      .replace('/.netlify/functions/api/', '/') || '/';
    if (!e.path.startsWith('/api')) e.path = '/api' + (e.path.startsWith('/') ? e.path : '/' + e.path);
    if (e.path === '/api') e.path = '/api/health';
  }
  if (e.rawUrl) {
    try {
      const url = new URL(e.rawUrl);
      if (url.pathname.startsWith('/api/')) e.path = url.pathname;
      e.rawQuery = url.search.replace(/^\?/, '');
      e.queryStringParameters = Object.fromEntries(url.searchParams.entries());
    } catch (err) {}
  }

  if (e.body && e.isBase64Encoded) {
    e.body = Buffer.from(e.body, 'base64').toString('utf8');
    e.isBase64Encoded = false;
  }
  if (e.body && typeof e.body === 'object') {
    e.body = JSON.stringify(e.body);
  }
  if (!e.headers) e.headers = {};
  e.headers['content-type'] = e.headers['content-type'] || e.headers['Content-Type'] || 'application/json';
  return e;
}

export const handler = async (event, context) => {
  context.callbacksWaitsForEmptyEventLoop = false;
  return serverlessHandler(normalize(event), context);
};
