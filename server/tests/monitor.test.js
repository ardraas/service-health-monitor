const request = require('supertest');
const app = require('../src/app');
const db = require('./helpers/db');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.disconnect);

describe('POST /api/monitors', () => {
  it('creates a monitor with valid data and returns 201', async () => {
    const res = await request(app)
      .post('/api/monitors')
      .send({ name: 'Test Site', url: 'https://example.com', intervalMinutes: 5 });

    expect(res.status).toBe(201);
    expect(res.body._id).toBeDefined();
    expect(res.body.name).toBe('Test Site');
    expect(res.body.status).toBe('unknown');
  });

  it('rejects an invalid URL with 400', async () => {
    const res = await request(app)
      .post('/api/monitors')
      .send({ name: 'Bad', url: 'abc' });

    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });
});