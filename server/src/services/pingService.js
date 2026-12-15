const axios = require('axios');
const CheckResult = require('../models/CheckResult');

async function checkMonitor(monitor) {
  const start = Date.now();
  let result;

  try {
    const res = await axios.get(monitor.url, {
      timeout: 10000,
      validateStatus: () => true, // don't throw on 404/500, we handle it ourselves
    });
    result = {
      status: res.status < 400 ? 'up' : 'down',
      statusCode: res.status,
      responseTimeMs: Date.now() - start,
    };
  } catch (err) {
    result = {
      status: 'down',
      responseTimeMs: Date.now() - start,
      error: err.code || err.message,
    };
  }

  await CheckResult.create({ monitor: monitor._id, ...result });
  monitor.status = result.status;
  monitor.lastCheckedAt = new Date();
  await monitor.save();

  return result;
}

module.exports = { checkMonitor };