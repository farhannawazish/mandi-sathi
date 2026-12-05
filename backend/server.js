import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 5000;
const app = createApp();

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Mandi-Sathi backend listening on http://0.0.0.0:${PORT}`);
});
