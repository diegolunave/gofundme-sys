import { Router } from 'express';
import { z } from 'zod';
import { CampaignInput } from './campaign.model.ts';
import type { CampaignRepository } from './campaign.repository.ts';
import type { OperationLog } from '../shared/operation-log.ts';

const CampaignId = z.string().regex(/^[1-9]\d*$/, 'ID no válido');

export function createCampaignRouter(
  repository: CampaignRepository,
  operationLog?: OperationLog,
) {
  const router = Router();

  router.get('/', async (_req, res, next) => {
    try {
      res.json(await repository.list());
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const id = CampaignId.parse(req.params.id);
      const campaign = await repository.findById(id);

      if (!campaign) {
        res.status(404).json({ error: 'Campaña no encontrada' });
        return;
      }

      res.json(campaign);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const input = CampaignInput.parse(req.body);
      const campaign = await repository.create(input);

      await operationLog?.write({
        action: 'create',
        entity: 'campaign',
        id: Number(campaign.id),
      });

      res.status(201).json(campaign);
    } catch (error) {
      next(error);
    }
  });

  router.put('/:id', async (req, res, next) => {
    try {
      const id = CampaignId.parse(req.params.id);
      const input = CampaignInput.parse(req.body);
      const campaign = await repository.update(id, input);

      if (!campaign) {
        res.status(404).json({ error: 'Campaña no encontrada' });
        return;
      }

      await operationLog?.write({
        action: 'update',
        entity: 'campaign',
        id: Number(id),
      });

      res.json(campaign);
    } catch (error) {
      next(error);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const id = CampaignId.parse(req.params.id);
      const removed = await repository.remove(id);

      if (!removed) {
        res.status(404).json({ error: 'Campaña no encontrada' });
        return;
      }

      await operationLog?.write({
        action: 'delete',
        entity: 'campaign',
        id: Number(id),
      });

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  return router;
}