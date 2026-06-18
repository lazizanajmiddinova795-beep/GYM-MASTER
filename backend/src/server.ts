import dotenv from 'dotenv';
dotenv.config();

import app from './app';

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(`   Gym Master Backend Service running    `);
  console.log(`   URL: http://localhost:${PORT}        `);
  console.log(`   Press Ctrl+C to stop                  `);
  console.log(`=========================================`);
});
