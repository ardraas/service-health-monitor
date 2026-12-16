const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const db = require('./helpers/db');
const Monitor = require('../src/models/Monitor');
const CheckResult = require('../src/models/CheckResult');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.disconnect);

const valid = { name: 'Test Site', url: 'https://example.com', intervalMinutes: 5 };

describe('POST /api/monitors validation', () => {
  it.each([
    ['a blank name', { ...valid, name: '   ' }],
    ['a missing name', { url: valid.url }],
    ['a missing url', { name: 'No URL' }],
    ['a url without protocol', { ...valid, url: 'example.com' }],
    ['interval 0', { ...valid, intervalMinutes: 0 }],
    ['interval 61', { ...valid, intervalMinutes: 61 }],
    ['a decimal interval', { ...valid, intervalMinutes: 2.5 }],
    ['a non-numeric interval', { ...valid, intervalMinutes: 'abc' }],
  ])('rejects %s with 400', async (_label, body) => {
    const res = await request(app).post('/api/monitors').send(body);
    expect(res.status).toBe(400);
    expect(await Monitor.countDocuments()).toBe(0); // nothing was saved
  });

  it.each([1, 60])('accepts the boundary interval %i', async (intervalMinutes) => {
    const res = await request(app).post('/api/monitors').send({ ...valid, intervalMinutes });
    expect(res.status).toBe(201);
  });

  it('defaults the interval to 5 and saves the monitor in the database', async () => {
    const res = await request(app)
      .post('/api/monitors')
      .send({ name: 'Defaults', url: 'https://example.com' });

    expect(res.status).toBe(201);
    expect(res.body.intervalMinutes).toBe(5);

    const saved = await Monitor.findById(res.body._id);
    expect(saved).not.toBeNull();
    expect(saved.name).toBe('Defaults');
  });

  it('rejects non-http protocols such as ftp', async () => {
    const res = await request(app)
      .post('/api/monitors')
      .send({ ...valid, url: 'ftp://example.com' });
    expect(res.status).toBe(400);
  });
});

describe('ID handling', () => {
  it('returns 400 "Invalid ID" for a malformed id', async () => {
    const res = await request(app).delete('/api/monitors/123');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid ID');
  });

  it('returns 404 for a valid id that does not exist', async () => {
    const id = new mongoose.Types.ObjectId();
    const res = await request(app).delete(`/api/monitors/${id}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Monitor not found');
  });
});

describe('GET and DELETE /api/monitors', () => {
  it('lists monitors, newest first', async () => {
    await Monitor.create({ name: 'First', url: 'https://a.example.com' });
    await Monitor.create({ name: 'Second', url: 'https://b.example.com' });

    const res = await request(app).get('/api/monitors');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].name).toBe('Second');
  });

  it('deletes a monitor and its check history', async () => {
    const monitor = await Monitor.create({ name: 'Doomed', url: 'https://example.com' });
    await CheckResult.create({ monitor: monitor._id, status: 'up', responseTimeMs: 100 });

    const res = await request(app).delete(`/api/monitors/${monitor._id}`);
    expect(res.status).toBe(200);
    expect(await Monitor.findById(monitor._id)).toBeNull();
    expect(await CheckResult.countDocuments({ monitor: monitor._id })).toBe(0);
  });
});