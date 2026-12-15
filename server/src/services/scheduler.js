const cron = require('node-cron');
const Monitor = require('../models/Monitor');
const { checkMonitor } = require('./pingService');

module.exports = function startScheduler() {
  cron.schedule('* * * * *', async () => {
    try {
      const monitors = await Monitor.find();
      const now = Date.now();
      for (const m of monitors) {
        const due =
          !m.lastCheckedAt ||
          now - m.lastCheckedAt.getTime() >= m.intervalMinutes * 60 * 1000;
        if (due) checkMonitor(m).catch((e) => console.error('Check failed:', e.message));
      }
    } catch (e) {
      console.error('Scheduler error:', e.message);
    }
  });
  console.log('Scheduler started');
};