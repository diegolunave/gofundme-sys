import { DoublyLinkedList } from '../../shared/structures/linked-list.ts';
import { Queue } from '../../shared/structures/queue.ts';
import { Stack } from '../../shared/structures/stack.ts';
import { HashTable } from '../../shared/structures/hash-table.ts';

type TestKind = 'list' | 'queue' | 'stack' | 'hash';

const retained: Partial<Record<TestKind, unknown>> = {};
const status = document.querySelector<HTMLPreElement>('#status');
const memory = document.querySelector<HTMLParagraphElement>('#memory');
const amountInput = document.querySelector<HTMLInputElement>('#amount');

function amount(): number {
  const value = Number(amountInput?.value ?? 10_000);
  if (!Number.isInteger(value) || value < 1 || value > 100_000) {
    throw new Error('La cantidad debe ser un entero entre 1 y 100.000.');
  }
  return value;
}

function showMemory(): void {
  const memoryInfo = (performance as Performance & {
    memory?: { usedJSHeapSize: number; totalJSHeapSize: number; jsHeapSizeLimit: number };
  }).memory;

  if (!memoryInfo || !memory) {
    if (memory) {
      memory.textContent = 'Este navegador no expone performance.memory. Usa DevTools → Memory → Heap snapshot para registrar el heap.';
    }
    return;
  }

  memory.textContent =
    `Lectura orientativa de Chrome: ${(memoryInfo.usedJSHeapSize / 1024 / 1024).toFixed(2)} MB usados ` +
    `de ${(memoryInfo.totalJSHeapSize / 1024 / 1024).toFixed(2)} MB asignados. ` +
    'Para la evidencia formal, utiliza Heap snapshots.';
}

function report(message: string): void {
  if (status) status.textContent = message;
  showMemory();
}

function run(kind: TestKind): void {
  try {
    const count = amount();
    const payload = (index: number) => ({ id: index, label: `Elemento ${index}` });

    if (kind === 'list') {
      const structure = new DoublyLinkedList<{ id: number; label: string }>();
      for (let i = 0; i < count; i++) structure.append(payload(i));
      retained.list = structure;
      report(`Lista doble creada correctamente.\nElementos: ${structure.size.toLocaleString('es-ES')}\nInstancia retenida en memoria: sí.`);
      return;
    }

    if (kind === 'queue') {
      const structure = new Queue<{ id: number; label: string }>();
      for (let i = 0; i < count; i++) structure.enqueue(payload(i));
      retained.queue = structure;
      report(`Cola creada correctamente.\nElementos: ${structure.size.toLocaleString('es-ES')}\nInstancia retenida en memoria: sí.`);
      return;
    }

    if (kind === 'stack') {
      const structure = new Stack<{ id: number; label: string }>();
      for (let i = 0; i < count; i++) structure.push(payload(i));
      retained.stack = structure;
      report(`Pila creada correctamente.\nElementos: ${structure.size.toLocaleString('es-ES')}\nInstancia retenida en memoria: sí.`);
      return;
    }

    const structure = new HashTable<{ id: number; label: string }>();
    for (let i = 0; i < count; i++) structure.set(`clave-${i}`, payload(i));
    retained.hash = structure;
    report(`Tabla hash creada correctamente.\nElementos: ${structure.size.toLocaleString('es-ES')}\nInstancia retenida en memoria: sí.`);
  } catch (error) {
    report(error instanceof Error ? error.message : 'No se pudo completar la medición.');
  }
}

document.querySelector('#list')?.addEventListener('click', () => run('list'));
document.querySelector('#queue')?.addEventListener('click', () => run('queue'));
document.querySelector('#stack')?.addEventListener('click', () => run('stack'));
document.querySelector('#hash')?.addEventListener('click', () => run('hash'));

document.querySelector('#clear')?.addEventListener('click', () => {
  delete retained.list;
  delete retained.queue;
  delete retained.stack;
  delete retained.hash;
  report('Se eliminaron las referencias a las instancias de prueba. El recolector de basura decide cuándo recuperar esa memoria.');
});

document.querySelector('#report')?.addEventListener('click', showMemory);

showMemory();
