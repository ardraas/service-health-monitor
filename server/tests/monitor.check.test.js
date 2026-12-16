jest.mock('axios');
const axios = require('axios');
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const db = require('./helpers/db');
const Monitor = require('../src/models/Monitor');
const CheckResult = require('../src/models/CheckResult');

beforeAll(db.connect);
afterEach(async () => {
  await db.clear();
  jest.resetAllMocks();
});
afterAll(db.disconnect);

const makeMonitor = () =>
  Monitor.create({ name: 'Test Site', url: 'https://example.com', intervalMinutes: 5 });

describe('POST /api/monitors/:id/check', () => {
  it('marks the monitor UP and stores a result when the site responds 200', async () => {
    axios.get.mockResolvedValue({ status: 200 });
    const monitor = await makeMonitor();

    const res = await request(app).post(`/api/monitors/${monitor._id}/check`);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('up');
    expect(res.body.statusCode).toBe(200);
    expect(typeof res.body.responseTimeMs).toBe('number');
    expect(axios.get).toHaveBeenCalledWith('https://example.com', expect.any(Object));

    const updated = await Monitor.findById(monitor._id);
    expect(updated.status).toBe('up');
    expect(updated.lastCheckedAt).toBeInstanceOf(Date);
    expect(await CheckResult.countDocuments({ monitor: monitor._id })).toBe(1);
  });

  it('marks the monitor DOWN when the site responds 500', async () => {
    axios.get.mockResolvedValue({ status: 500 });
    const monitor = await makeMonitor();

    const res = await request(app).post(`/api/monitors/${monitor._id}/check`);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('down');
    expect(res.body.statusCode).toBe(500);
  });

  it('marks the monitor DOWN and stores the error when the request fails', async () => {
    axios.get.mockRejectedValue(Object.assign(new Error('not found'), { code: 'ENOTFOUND' }));
    const monitor = await makeMonitor();

    const res = await request(app).post(`/api/monitors/${monitor._id}/check`);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('down');
    expect(res.body.error).toBe('ENOTFOUND');

    const saved = await CheckResult.findOne({ monitor: monitor._id });
    expect(saved.status).toBe('down');
    expect(saved.error).toBe('ENOTFOUND');
  });

  it('returns 404 for an unknown monitor and 400 for a malformed id', async () => {
    const unknown = await request(app).post(`/api/monitors/${new mongoose.Types.ObjectId()}/check`);
    expect(unknown.status).toBe(404);

    const malformed = await request(app).post('/api/monitors/123/check');
    expect(malformed.status).toBe(400);
  });
});

describe('GET /api/monitors/:id/history', () => {
  it('returns an empty list and null uptime when there are no checks', async () => {
    const monitor = await makeMonitor();

    const res = await request(app).get(`/api/monitors/${monitor._id}/history`);

    expect(res.status).toBe(200);
    expect(res.body.checks).toEqual([]);
    expect(res.body.uptimePercent).toBeNull();
  });

  it('calculates uptime percent and returns the newest check first', async () => {
    const monitor = await makeMonitor();
    for (const status of ['up', 'up', 'up', 'down']) {
      await CheckResult.create({ monitor: monitor._id, status, responseTimeMs: 100 });
    }

    const res = await request(app).get(`/api/monitors/${monitor._id}/history`);

    expect(res.status).toBe(200);
    expect(res.body.uptimePercent).toBe(75);
    expect(res.body.checks).toHaveLength(4);
    expect(res.body.checks[0].status).toBe('down'); // created last, so newest first
  });
});

describe('check classification and persistence', () => {
  it.each([
    [200, 'up'],
    [301, 'up'],
    [399, 'up'],
    [400, 'down'],
    [404, 'down'],
    [503, 'down'],
  ])('classifies HTTP %i as %s and saves it', async (statusCode, expected) => {
    axios.get.mockResolvedValue({ status: statusCode });
    const monitor = await makeMonitor();

    const res = await request(app).post(`/api/monitors/${monitor._id}/check`);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe(expected);

    const updated = await Monitor.findById(monitor._id);
    expect(updated.status).toBe(expected);

    const saved = await CheckResult.findOne({ monitor: monitor._id });
    expect(saved.status).toBe(expected);
    expect(saved.statusCode).toBe(statusCode);
  });

  it('uses the error message when the error has no code, and updates the monitor', async () => {
    axios.get.mockRejectedValue(new Error('socket hang up'));
    const monitor = await makeMonitor();

    const res = await request(app).post(`/api/monitors/${monitor._id}/check`);

    expect(res.body.status).toBe('down');
    expect(res.body.error).toBe('socket hang up');

    const updated = await Monitor.findById(monitor._id);
    expect(updated.status).toBe('down');
    expect(updated.lastCheckedAt).toBeInstanceOf(Date);
  });

  it('records a non-negative response time', async () => {
    axios.get.mockResolvedValue({ status: 200 });
    const monitor = await makeMonitor();

    const res = await request(app).post(`/api/monitors/${monitor._id}/check`);

    expect(res.body.responseTimeMs).toBeGreaterThanOrEqual(0);
    const saved = await CheckResult.findOne({ monitor: monitor._id });
    expect(saved.responseTimeMs).toBeGreaterThanOrEqual(0);
  });

  it('returns 500 with a JSON error when saving the result fails', async () => {
    axios.get.mockResolvedValue({ status: 200 });
    const monitor = await makeMonitor();
    const spy = jest.spyOn(CheckResult, 'create').mockRejectedValueOnce(new Error('db down'));

    try {
      const res = await request(app).post(`/api/monitors/${monitor._id}/check`);
      expect(res.status).toBe(500);
      expect(res.body.error).toBe('db down');
    } finally {
      spy.mockRestore(); // put the real CheckResult.create back
    }
  });
});