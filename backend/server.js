
import 'dotenv/config';

import app from './app.js';
import connectDB from './config/db.js';
import config from './config/env.js';

import { startReminderScheduler } from './services/reminderService.js';

const PORT = config.port || 5000;

const startServer = async () => {
  try {
    await connectDB();

    startReminderScheduler();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log('MongoDB connected successfully.');
      console.log('Interview reminder scheduler started.');
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

startServer();

export default app;
