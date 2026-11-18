import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 3001);
const clientOrigin = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173';

createApp(clientOrigin).listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
