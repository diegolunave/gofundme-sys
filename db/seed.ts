
// Datos de prueba para H10.3.
// Ejecutar mediante: npm run seed
//
// Genera exactamente 10.000 registros distribuidos
// entre las cinco tablas del modelo de crowdfunding.
//
// IMPORTANTE:
// Este script elimina los datos existentes de las cinco
// tablas antes de insertar los datos de prueba.
// Utilizar únicamente en desarrollo.

import pg from 'pg';

const url = process.env.DATABASE_URL;

if (!url) {
  console.error('Falta DATABASE_URL. Revisa tu archivo .env.');
  process.exit(1);
}

const client = new pg.Client({
  connectionString: url,
});

const TOTAL_USERS = 1_000;
const TOTAL_CATEGORIES = 20;
const TOTAL_CAMPAIGNS = 1_980;
const TOTAL_DONATIONS = 6_000;
const TOTAL_RELATIONS = 1_000;

const TOTAL =
  TOTAL_USERS +
  TOTAL_CATEGORIES +
  TOTAL_CAMPAIGNS +
  TOTAL_DONATIONS +
  TOTAL_RELATIONS;

await client.connect();

try {
  await client.query('BEGIN');

  // Limpiar únicamente las tablas del modelo crowdfunding.
  await client.query(`
    TRUNCATE TABLE
      campaign_categories,
      donations,
      campaigns,
      categories,
      users
    RESTART IDENTITY CASCADE
  `);

  // 1. Usuarios.
  await client.query(
    `
      INSERT INTO users (
        full_name,
        email,
        password_hash,
        role,
        status
      )
      SELECT
        'Usuario de prueba ' || n,
        'usuario' || n || '@example.com',
        'SEED_ONLY_HASH_NOT_FOR_LOGIN',
        CASE WHEN n % 50 = 0 THEN 'admin' ELSE 'user' END,
        CASE WHEN n % 100 = 0 THEN 'suspended' ELSE 'active' END
      FROM generate_series(1, $1::int) AS n
    `,
    [TOTAL_USERS],
  );

  // 2. Categorías.
  await client.query(
    `
      INSERT INTO categories (name, slug, description)
      SELECT
        'Categoria ' || n,
        'categoria-' || n,
        'Categoria de prueba numero ' || n
      FROM generate_series(1, $1::int) AS n
    `,
    [TOTAL_CATEGORIES],
  );

  // 3. Campañas.
  await client.query(
    `
      INSERT INTO campaigns (
        creator_id,
        title,
        description,
        goal_amount,
        currency_code,
        status,
        created_at,
        updated_at,
        published_at
      )
      SELECT
        ((n - 1) % $2::int) + 1,
        'Campaña de prueba ' || n,
        'Descripcion de la campaña de prueba numero ' || n,
        (1000 + (n * 10))::numeric(12,2),
        'USD',
        CASE
          WHEN n % 10 = 0 THEN 'completed'
          WHEN n % 5 = 0 THEN 'published'
          WHEN n % 3 = 0 THEN 'pending_review'
          WHEN n % 2 = 0 THEN 'paused'
          ELSE 'draft'
        END,
        now() - (n || ' hours')::interval,
        now() - (n || ' hours')::interval,
        CASE
          WHEN n % 5 = 0 OR n % 10 = 0
          THEN now() - (n || ' hours')::interval
          ELSE NULL
        END
      FROM generate_series(1, $1::int) AS n
    `,
    [TOTAL_CAMPAIGNS, TOTAL_USERS],
  );

  // 4. Donaciones.
  await client.query(
    `
      INSERT INTO donations (
        campaign_id,
        donor_user_id,
        donor_name,
        donor_email,
        amount,
        currency_code,
        status,
        payment_reference,
        is_anonymous,
        created_at,
        updated_at
      )
      SELECT
        ((n - 1) % $2::int) + 1,
        CASE
          WHEN n % 5 = 0 THEN NULL
          ELSE ((n - 1) % $3::int) + 1
        END,
        CASE
          WHEN n % 5 = 0 THEN 'Donante invitado ' || n
          ELSE NULL
        END,
        CASE
          WHEN n % 5 = 0 THEN 'invitado' || n || '@example.com'
          ELSE NULL
        END,
        (10 + (n % 500))::numeric(12,2),
        'USD',
        CASE
          WHEN n % 10 = 0 THEN 'confirmed'
          WHEN n % 7 = 0 THEN 'failed'
          WHEN n % 5 = 0 THEN 'test'
          ELSE 'pending'
        END,
        'SEED-REF-' || n,
        n % 3 = 0,
        now() - (n || ' minutes')::interval,
        now() - (n || ' minutes')::interval
      FROM generate_series(1, $1::int) AS n
    `,
    [TOTAL_DONATIONS, TOTAL_CAMPAIGNS, TOTAL_USERS],
  );

  // 5. Relaciones muchos a muchos entre campañas y categorías.
  await client.query(
    `
      INSERT INTO campaign_categories (
        campaign_id,
        category_id
      )
      SELECT
        n,
        ((n - 1) % $2::int) + 1
      FROM generate_series(1, $1::int) AS n
    `,
    [TOTAL_RELATIONS, TOTAL_CATEGORIES],
  );

  // Verificar la cantidad de registros insertados.
  const result = await client.query(`
    SELECT
      (SELECT COUNT(*) FROM users) AS users,
      (SELECT COUNT(*) FROM categories) AS categories,
      (SELECT COUNT(*) FROM campaigns) AS campaigns,
      (SELECT COUNT(*) FROM donations) AS donations,
      (SELECT COUNT(*) FROM campaign_categories) AS relations
  `);

  const counts = result.rows[0];

  const inserted =
    Number(counts.users) +
    Number(counts.categories) +
    Number(counts.campaigns) +
    Number(counts.donations) +
    Number(counts.relations);

  if (inserted !== TOTAL) {
    throw new Error(
      `Se esperaban ${TOTAL} registros, pero se encontraron ${inserted}.`,
    );
  }

  await client.query('COMMIT');

  console.log('Carga de datos completada correctamente.');
  console.log('Usuarios:', counts.users);
  console.log('Categorías:', counts.categories);
  console.log('Campañas:', counts.campaigns);
  console.log('Donaciones:', counts.donations);
  console.log('Relaciones:', counts.relations);
  console.log('TOTAL:', inserted);
} catch (error) {
  await client.query('ROLLBACK');

  console.error(
    'No se pudieron cargar los datos:',
    (error as Error).message,
  );

  process.exitCode = 1;
} finally {
  await client.end();
}
