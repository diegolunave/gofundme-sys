import type { Pool } from 'pg';
import type { Campaign, CampaignInput } from './campaign.model.ts';

type CampaignRow = {
  id: string;
  creator_id: string;
  title: string;
  description: string;
  goal_amount: string;
  currency_code: string;
  status: Campaign['status'];
  cover_image_url: string | null;
  created_at: Date;
  updated_at: Date;
  published_at: Date | null;
  categories: Campaign['categories'];
};

function mapCampaign(row: CampaignRow): Campaign {
  return {
    id: row.id,
    creatorId: row.creator_id,
    title: row.title,
    description: row.description,
    goalAmount: row.goal_amount,
    currencyCode: row.currency_code.trim(),
    status: row.status,
    coverImageUrl: row.cover_image_url,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    publishedAt: row.published_at?.toISOString() ?? null,
    categories: row.categories ?? [],
  };
}

const campaignSelect = `
  SELECT
    c.id::text AS id,
    c.creator_id::text AS creator_id,
    c.title,
    c.description,
    c.goal_amount::text AS goal_amount,
    c.currency_code,
    c.status,
    c.cover_image_url,
    c.created_at,
    c.updated_at,
    c.published_at,
    COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'id', cat.id::text,
          'name', cat.name,
          'slug', cat.slug
        )
      ) FILTER (WHERE cat.id IS NOT NULL),
      '[]'::jsonb
    ) AS categories
  FROM campaigns c
  LEFT JOIN campaign_categories cc ON cc.campaign_id = c.id
  LEFT JOIN categories cat ON cat.id = cc.category_id
`;

export function createCampaignRepository(pool: Pool) {
  async function list(): Promise<Campaign[]> {
    const result = await pool.query<CampaignRow>(`
      ${campaignSelect}
      GROUP BY c.id
      ORDER BY c.created_at DESC
      LIMIT 500
    `);

    return result.rows.map(mapCampaign);
  }

  async function findById(id: string): Promise<Campaign | null> {
    const result = await pool.query<CampaignRow>(
      `
        ${campaignSelect}
        WHERE c.id = $1
        GROUP BY c.id
      `,
      [id],
    );

    return result.rows[0] ? mapCampaign(result.rows[0]) : null;
  }

  async function create(input: CampaignInput): Promise<Campaign> {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      const result = await client.query<{ id: string }>(
        `
          INSERT INTO campaigns (
            creator_id,
            title,
            description,
            goal_amount,
            currency_code,
            status,
            cover_image_url,
            published_at
          )
          VALUES (
            $1, $2, $3, $4, $5, $6, $7,
            CASE WHEN $6::varchar = 'published' THEN now() ELSE NULL END
          )
          RETURNING id::text AS id
        `,
        [
          input.creatorId,
          input.title,
          input.description,
          input.goalAmount,
          input.currencyCode,
          input.status,
          input.coverImageUrl ?? null,
        ],
      );

      const campaignId = result.rows[0].id;

      for (const categoryId of input.categoryIds) {
        await client.query(
          `
            INSERT INTO campaign_categories (campaign_id, category_id)
            VALUES ($1, $2)
          `,
          [campaignId, categoryId],
        );
      }

      await client.query('COMMIT');

      const campaign = await findById(campaignId);

      if (!campaign) {
        throw new Error('No se pudo recuperar la campaña creada');
      }

      return campaign;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async function update(
    id: string,
    input: CampaignInput,
  ): Promise<Campaign | null> {
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      const result = await client.query<{ id: string }>(
        `
          UPDATE campaigns
          SET
            creator_id = $2,
            title = $3,
            description = $4,
            goal_amount = $5,
            currency_code = $6,
            status = $7,
            cover_image_url = $8,
            published_at = CASE
              WHEN $7::varchar = 'published' THEN COALESCE(published_at, now())
              ELSE NULL
            END,
            updated_at = now()
          WHERE id = $1
          RETURNING id::text AS id
        `,
        [
          id,
          input.creatorId,
          input.title,
          input.description,
          input.goalAmount,
          input.currencyCode,
          input.status,
          input.coverImageUrl ?? null,
        ],
      );

      if (result.rowCount === 0) {
        await client.query('ROLLBACK');
        return null;
      }

      await client.query(
        'DELETE FROM campaign_categories WHERE campaign_id = $1',
        [id],
      );

      for (const categoryId of input.categoryIds) {
        await client.query(
          `
            INSERT INTO campaign_categories (campaign_id, category_id)
            VALUES ($1, $2)
          `,
          [id, categoryId],
        );
      }

      await client.query('COMMIT');

      return findById(id);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async function remove(id: string): Promise<boolean> {
    const result = await pool.query(
      'DELETE FROM campaigns WHERE id = $1',
      [id],
    );

    return result.rowCount !== null && result.rowCount > 0;
  }

  return { list, findById, create, update, remove };
}

export type CampaignRepository = ReturnType<typeof createCampaignRepository>;