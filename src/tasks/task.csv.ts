
import { TaskInput } from './task.model.ts';

export class CsvFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CsvFormatError';
  }
}

export function tasksToCsv(
  tasks: { title: string; done: boolean }[],
): string {
  const escapeCsv = (value: string): string => {
    return `"${value.replace(/"/g, '""')}"`;
  };

  const header = 'title,done';

  const rows = tasks.map((task) =>
    `${escapeCsv(task.title)},${task.done}`,
  );

  return [header, ...rows].join('\r\n');
}

function parseCsvRows(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let insideQuotes = false;
  let closedQuote = false;

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i]!;

    if (insideQuotes) {
      if (char === '"') {
        if (csv[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          insideQuotes = false;
          closedQuote = true;
        }
      } else {
        field += char;
      }

      continue;
    }

    if (char === '"' && field === '' && !closedQuote) {
      insideQuotes = true;
    } else if (char === '"') {
      throw new CsvFormatError('Comillas en una posición no válida');
    } else if (char === ',') {
      row.push(field);
      field = '';
      closedQuote = false;
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && csv[i + 1] === '\n') {
        i++;
      }

      row.push(field);

      if (row.some((value) => value.length > 0)) {
        rows.push(row);
      }

      row = [];
      field = '';
      closedQuote = false;
    } else if (closedQuote) {
      throw new CsvFormatError('Hay caracteres después de cerrar un campo CSV');
    } else {
      field += char;
    }
  }

  if (insideQuotes) {
    throw new CsvFormatError('Hay un campo CSV sin cerrar sus comillas');
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

export function csvToTasks(csv: string) {
  const rows = parseCsvRows(csv);

  if (
    rows.length < 1 ||
    rows[0]![0] !== 'title' ||
    rows[0]![1] !== 'done' ||
    rows[0]!.length !== 2
) {
    throw new CsvFormatError('El encabezado CSV debe ser title,done');
  }

  return rows.slice(1).map((row) => {
    if (row.length !== 2) {
      throw new CsvFormatError('Cada fila debe contener title y done');
    }

    const [title, done] = row;

    if (done !== 'true' && done !== 'false') {
      throw new CsvFormatError('El campo done debe ser true o false');
    }

    return TaskInput.parse({
      title,
      done: done === 'true',
    });
  });
}
