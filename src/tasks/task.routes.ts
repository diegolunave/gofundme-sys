// Rutas HTTP de la entidad de ejemplo. Cada ruta: valida la entrada con Zod,
// llama al repositorio y responde con el código HTTP correcto.
//
//   GET    /api/tasks       200 lista
//   GET    /api/tasks/:id   200 una tarea · 404 si no existe
//   POST   /api/tasks       201 creada    · 400 si los datos no son válidos
//   PUT    /api/tasks/:id   200 editada   · 400 · 404
//   DELETE /api/tasks/:id   204 sin contenido · 404
import { Router } from 'express';
import { z } from 'zod';
import { TaskInput } from './task.model.ts';
import type { TaskRepository } from './task.repository.ts';
import type { OperationLog } from '../shared/operation-log.ts';
import express from 'express';
import { tasksToCsv, csvToTasks, CsvFormatError } from './task.csv.ts';


const IdParam = z.coerce.number().int().positive();

export function createTaskRouter(
  tasks: TaskRepository,
  operationLog?: OperationLog,
): Router {
  const router = Router();

  router.get('/export', async (_req, res) => {
    const allTasks = await tasks.listAll();
    const csv = tasksToCsv(allTasks);

    res
      .status(200)
      .type('text/csv')
      .attachment('tareas.csv')
      .send(csv);
  });

  router.post(
    '/import',
    express.text({ type: 'text/csv', limit: '5mb' }),
    async (req, res) => {
      if (typeof req.body !== 'string') {
        res.status(400).json({ error: 'El contenido debe ser un archivo CSV' });
        return;
      }

      let importedTasks;

      try {
        importedTasks = csvToTasks(req.body);
      } catch (error) {
        if (error instanceof CsvFormatError || error instanceof z.ZodError) {
          res.status(400).json({ error: 'Archivo CSV no válido' });
          return;
        }

        throw error;
      }

      const createdTasks = await tasks.createMany(importedTasks);

      for (const task of createdTasks) {
        await operationLog?.write({
          action: 'create',
          entity: 'task',
          id: task.id,
        });
      }

      res.status(201).json({
        message: 'Tareas importadas correctamente',
        count: createdTasks.length,
      });
    },
  );

  router.get('/', async (_req, res) => {
    res.json(await tasks.list());
  });

  router.get('/:id', async (req, res) => {
    const task = await tasks.findById(IdParam.parse(req.params.id));
    if (!task) {
      res.status(404).json({ error: 'Tarea no encontrada' });
      return;
    }
    res.json(task);
  });

  router.post('/', async (req, res) => {
    const input = TaskInput.parse(req.body);
    const task = await tasks.create(input);

    await operationLog?.write({
      action: 'create',
      entity: 'task',
      id: task.id,
    });

    res.status(201).json(task);
  });

  router.post('/:id/restore', async (req, res) => {
    const id = IdParam.parse(req.params.id);
    const input = TaskInput.parse(req.body);

    const restored = await tasks.restore(id, input);

    res.status(201).json(restored);
  });

  router.put('/:id', async (req, res) => {
    const id = IdParam.parse(req.params.id);

    const task = await tasks.update(
      id,
      TaskInput.parse(req.body),
    );

    if (!task) {
      res.status(404).json({ error: 'Tarea no encontrada' });
      return;
    }

    await operationLog?.write({
      action: 'update',
      entity: 'task',
      id,
    });

    res.json(task);
  });

    router.delete('/:id', async (req, res) => {
    const id = IdParam.parse(req.params.id);
    const removed = await tasks.remove(id);

    if (!removed) {
      res.status(404).json({ error: 'Tarea no encontrada' });
      return;
    }

    await operationLog?.write({
      action: 'delete',
      entity: 'task',
      id,
    });

    res.status(204).end();
  });

  return router;
}
