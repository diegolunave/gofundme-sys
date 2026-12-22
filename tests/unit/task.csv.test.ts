
import { describe, it, expect } from 'vitest';
import { tasksToCsv, csvToTasks } from '../../src/tasks/task.csv.ts';

describe('Conversión de tareas CSV (H5.3)', () => {
  it('convierte una lista de tareas a CSV', () => {
    const tasks = [
      { title: 'Estudiar', done: false },
      { title: 'Entregar proyecto', done: true },
    ];

    expect(tasksToCsv(tasks)).toBe(
      'title,done\r\n"Estudiar",false\r\n"Entregar proyecto",true',
    );
  });

  it('recupera las tareas desde un CSV', () => {
    const csv = [
      'title,done',
      '"Estudiar",false',
      '"Entregar proyecto",true',
    ].join('\n');

    expect(csvToTasks(csv)).toEqual([
      { title: 'Estudiar', done: false },
      { title: 'Entregar proyecto', done: true },
    ]);
  });

  it('conserva las comas dentro de los títulos', () => {
    const csv = 'title,done\n"Comprar pan, leche y café",false';

    expect(csvToTasks(csv)).toEqual([
      { title: 'Comprar pan, leche y café', done: false },
    ]);
  });

  it('conserva las comillas dentro de los títulos', () => {
    const csv = 'title,done\n"Revisar el archivo ""final""",true';

    expect(csvToTasks(csv)).toEqual([
      { title: 'Revisar el archivo "final"', done: true },
    ]);
  });

  it('rechaza un encabezado incorrecto', () => {
    expect(() => csvToTasks('nombre,estado\n"Estudiar",false'))
      .toThrow();
  });

  it('rechaza valores booleanos inválidos', () => {
    expect(() => csvToTasks('title,done\n"Estudiar",yes'))
      .toThrow();
  });

  it('conserva los saltos de línea dentro de los títulos', () => {
    const csv = 'title,done\r\n"Primera línea\r\nSegunda línea",false';

    expect(csvToTasks(csv)).toEqual([
      { title: 'Primera línea\r\nSegunda línea', done: false },
    ]);
  });

  it('rechaza campos CSV con comillas sin cerrar', () => {
    const csv = 'title,done\r\n"Tarea incompleta,false';

    expect(() => csvToTasks(csv)).toThrow();
  });

  it('acepta un CSV vacío con encabezado válido', () => {
    expect(csvToTasks('title,done')).toEqual([]);
  });

  it('rechaza comillas en posiciones incorrectas', () => {
    const csv = 'title,done\nTarea "incompleta,false';

    expect(() => csvToTasks(csv)).toThrow();
  });
});
