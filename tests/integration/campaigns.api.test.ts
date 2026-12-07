import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try {
  process.loadEnvFile('.env');
} catch {
  // En CI no hay .env.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

let creatorId: string;
let categoryId: string;

beforeEach(async () => {
  await pool.query(`
    TRUNCATE donations, campaign_categories, campaigns, categories, users
    RESTART IDENTITY CASCADE
  `);

  const user = await pool.query<{ id: string }>(
    `INSERT INTO users (full_name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id::text AS id`,
    ['Usuario de prueba', 'prueba@example.com', 'hash-de-prueba'],
  );

  creatorId = user.rows[0].id;

  const category = await pool.query<{ id: string }>(
    `INSERT INTO categories (name, slug, description)
     VALUES ($1, $2, $3)
     RETURNING id::text AS id`,
    ['Salud', 'salud', 'Campañas relacionadas con salud'],
  );

  categoryId = category.rows[0].id;
});

afterAll(async () => {
  await pool.end();
});

function campaignData(overrides: Record<string, unknown> = {}) {
  return {
    creatorId,
    title: 'Ayuda para una comunidad',
    description: 'Campaña para apoyar a una comunidad.',
    goalAmount: '5000.00',
    currencyCode: 'USD',
    status: 'draft',
    coverImageUrl: null,
    categoryIds: [categoryId],
    ...overrides,
  };
}

describe('API /api/campaigns', () => {
  it('GET /api/campaigns devuelve una lista vacía inicialmente', async () => {
    const res = await request(app).get('/api/campaigns');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('crea una campaña y la devuelve en la lista', async () => {
    const created = await request(app)
      .post('/api/campaigns')
      .send(campaignData());

    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      id: '1',
      creatorId,
      title: 'Ayuda para una comunidad',
      goalAmount: '5000.00',
      currencyCode: 'USD',
      status: 'draft',
    });

    expect(created.body.categories).toEqual([
      { id: categoryId, name: 'Salud', slug: 'salud' },
    ]);

    const list = await request(app).get('/api/campaigns');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
  });

  it('consulta una campaña por su ID', async () => {
    await request(app).post('/api/campaigns').send(campaignData());

    const res = await request(app).get('/api/campaigns/1');
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Ayuda para una comunidad');
  });

  it('rechaza una campaña con título vacío', async () => {
    const res = await request(app)
      .post('/api/campaigns')
      .send(campaignData({ title: '   ' }));

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Datos no válidos');
  });

  it('rechaza un monto igual a cero', async () => {
    const res = await request(app)
      .post('/api/campaigns')
      .send(campaignData({ goalAmount: '0.00' }));

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Datos no válidos');
  });

  it('edita una campaña existente', async () => {
    await request(app).post('/api/campaigns').send(campaignData());

    const res = await request(app)
      .put('/api/campaigns/1')
      .send(campaignData({
        title: 'Campaña actualizada',
        goalAmount: '7500.00',
        status: 'published',
      }));

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Campaña actualizada');
    expect(res.body.goalAmount).toBe('7500.00');
    expect(res.body.status).toBe('published');
    expect(res.body.publishedAt).not.toBeNull();
  });

  it('responde 404 cuando se consulta una campaña inexistente', async () => {
    const res = await request(app).get('/api/campaigns/999');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Campaña no encontrada');
  });

  it('elimina una campaña y luego responde 404', async () => {
    await request(app).post('/api/campaigns').send(campaignData());

    const deleted = await request(app).delete('/api/campaigns/1');
    expect(deleted.status).toBe(204);

    const found = await request(app).get('/api/campaigns/1');
    expect(found.status).toBe(404);
  });

  it('guarda el título como texto y evita la inyección SQL', async () => {
    const malicious = "x'); DROP TABLE campaigns; --";

    const res = await request(app)
      .post('/api/campaigns')
      .send(campaignData({ title: malicious }));

    expect(res.status).toBe(201);
    expect(res.body.title).toBe(malicious);

    const list = await request(app).get('/api/campaigns');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
  });
});
