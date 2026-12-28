import app, { connectDatabase } from './app.js';

const PORT = Number(process.env.PORT) || 4000;

async function start() {
  await connectDatabase();
  console.log('Connected to MongoDB Atlas');
  console.log('Database seed check complete');

  app.listen(PORT, () => {
    console.log(`PadmaPath API server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Server startup error:', err);
  process.exit(1);
});
