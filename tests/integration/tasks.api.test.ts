// Prueba de integración: la API completa contra un PostgreSQL REAL (base app_test).
// Requisito: la base debe estar corriendo →  docker compose up -d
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

beforeEach(async () => {
  await pool.query('TRUNCATE tasks RESTART IDENTITY');
});

afterAll(async () => {
  await pool.end();
});

describe('API /api/tasks', () => {
  it('GET /api/health responde ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('crea una tarea y la devuelve en la lista', async () => {
    const created = await request(app).post('/api/tasks').send({ title: 'Estudiar SQL' });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ id: 1, title: 'Estudiar SQL', done: false });

    const list = await request(app).get('/api/tasks');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
  });

  it('rechaza un título vacío con 400', async () => {
    const res = await request(app).post('/api/tasks').send({ title: '   ' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Datos no válidos');
  });

  it('edita una tarea existente', async () => {
    await request(app).post('/api/tasks').send({ title: 'Original' });
    const res = await request(app).put('/api/tasks/1').send({ title: 'Editada', done: true });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ title: 'Editada', done: true });
  });

  it('elimina una tarea y luego responde 404', async () => {
    await request(app).post('/api/tasks').send({ title: 'Temporal' });
    expect((await request(app).delete('/api/tasks/1')).status).toBe(204);
    expect((await request(app).get('/api/tasks/1')).status).toBe(404);
  });

  it('no permite inyección SQL en el título: se guarda como texto', async () => {
    const malicious = "x'); DROP TABLE tasks; --";
    const res = await request(app).post('/api/tasks').send({ title: malicious });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe(malicious);
    expect((await request(app).get('/api/tasks')).body).toHaveLength(1);
  });


  it('importa tareas desde un archivo CSV', async () => {
    const csv = [
      'title,done',
      '"Estudiar SQL",false',
      '"Entregar proyecto",true',
    ].join('\r\n');

    const res = await request(app)
      .post('/api/tasks/import')
      .set('Content-Type', 'text/csv')
      .send(csv);

    expect(res.status).toBe(201);
    expect(res.body.count).toBe(2);

    const list = await request(app).get('/api/tasks');

    expect(list.body).toHaveLength(2);
    expect(list.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ title: 'Estudiar SQL', done: false }),
        expect.objectContaining({ title: 'Entregar proyecto', done: true }),
      ]),
    );
  });

  it('exporta todas las tareas en formato CSV', async () => {
    await request(app).post('/api/tasks').send({ title: 'Primera tarea' });
    await request(app).post('/api/tasks').send({ title: 'Segunda tarea' });

    const res = await request(app).get('/api/tasks/export');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.headers['content-disposition']).toContain('tareas.csv');
    expect(res.text).toContain('title,done');
    expect(res.text).toContain('"Primera tarea",false');
    expect(res.text).toContain('"Segunda tarea",false');
  });

  it('rechaza archivos CSV inválidos sin insertar tareas', async () => {
    const csv = 'nombre,estado\r\n"Estudiar",false';

    const res = await request(app)
      .post('/api/tasks/import')
      .set('Content-Type', 'text/csv')
      .send(csv);

    expect(res.status).toBe(400);

    const list = await request(app).get('/api/tasks');

    expect(list.body).toHaveLength(0);
  });

  it('acepta un CSV vacío sin crear tareas', async () => {
  const res = await request(app)
    .post('/api/tasks/import')
    .set('Content-Type', 'text/csv')
    .send('title,done');

  expect(res.status).toBe(201);
  expect(res.body.count).toBe(0);
  expect(res.body.tasks).toBeUndefined();

  const list = await request(app).get('/api/tasks');

  expect(list.body).toHaveLength(0);
});

});
