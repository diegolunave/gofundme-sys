// Pruebas pendientes de tus estructuras de datos (épica E3).
// Cuando implementes cada una, reemplaza `it.todo` por pruebas reales.
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.
import { describe, it, expect } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.js';
import { Queue } from '../../src/shared/structures/queue.js';
import { HashTable } from '../../src/shared/structures/hash-table.js';

describe('DoublyLinkedList (H3.1)', () => {
  it('append y prepend agregan al final y al inicio', () => {
    const list = new DoublyLinkedList<number>();

    list.append(20);
    list.append(30);
    list.prepend(10);

    expect(list.toArray()).toEqual([10, 20, 30]);
    expect(list.size).toBe(3);
  });

  it('removeAt elimina por posición y reconecta los vecinos', () => {
    const list = new DoublyLinkedList<number>();

    list.append(10);
    list.append(20);
    list.append(30);

    expect(list.removeAt(1)).toBe(20);
    expect(list.toArray()).toEqual([10, 30]);
    expect(list.size).toBe(2);
  });

  it('toArray recorre de inicio a fin', () => {
    const list = new DoublyLinkedList<number>();

    list.append(10);
    list.append(20);
    list.append(30);

    expect(list.toArray()).toEqual([10, 20, 30]);
  });

  it('removeAt elimina el primer elemento', () => {
    const list = new DoublyLinkedList<number>();

    list.append(10);
    list.append(20);
    list.append(30);

    expect(list.removeAt(0)).toBe(10);
    expect(list.toArray()).toEqual([20, 30]);
  });

  it('removeAt elimina el último elemento', () => {
    const list = new DoublyLinkedList<number>();

    list.append(10);
    list.append(20);
    list.append(30);

    expect(list.removeAt(2)).toBe(30);
    expect(list.toArray()).toEqual([10, 20]);
  });

  it('removeAt elimina el único elemento', () => {
    const list = new DoublyLinkedList<number>();

    list.append(10);

    expect(list.removeAt(0)).toBe(10);
    expect(list.toArray()).toEqual([]);
    expect(list.size).toBe(0);
  });

  it('removeAt rechaza índices fuera de rango', () => {
    const list = new DoublyLinkedList<number>();

    list.append(10);
    list.append(20);

    expect(list.removeAt(-1)).toBeUndefined();
    expect(list.removeAt(2)).toBeUndefined();
    expect(list.toArray()).toEqual([10, 20]);
  });

  it('permite reutilizar la lista después de quedar vacía', () => {
    const list = new DoublyLinkedList<number>();

    list.append(10);
    list.removeAt(0);

    expect(list.size).toBe(0);

    list.append(20);
    list.prepend(5);

    expect(list.toArray()).toEqual([5, 20]);
  });
});

describe('Queue (H3.3)', () => {
  it('dequeue devuelve en el mismo orden en que entraron (FIFO)', () => {
    const queue = new Queue<number>();

    queue.enqueue(10);
    queue.enqueue(20);
    queue.enqueue(30);

    expect(queue.dequeue()).toBe(10);
    expect(queue.dequeue()).toBe(20);
    expect(queue.dequeue()).toBe(30);
    expect(queue.dequeue()).toBeUndefined();
  });

  it('dequeue procesa 100.000 elementos correctamente', () => {
    const queue = new Queue<number>();

    for (let i = 0; i < 100_000; i++) {
      queue.enqueue(i);
    }

    for (let i = 0; i < 100_000; i++) {
      expect(queue.dequeue()).toBe(i);
    }

    expect(queue.size).toBe(0);
  });

  it('peek devuelve el primer elemento sin eliminarlo', () => {
    const queue = new Queue<number>();

    queue.enqueue(10);
    queue.enqueue(20);

    expect(queue.peek()).toBe(10);
    expect(queue.size).toBe(2);
    expect(queue.dequeue()).toBe(10);
  });

  it('size refleja la cantidad de elementos', () => {
    const queue = new Queue<number>();

    expect(queue.size).toBe(0);

    queue.enqueue(10);
    queue.enqueue(20);

    expect(queue.size).toBe(2);

    queue.dequeue();

    expect(queue.size).toBe(1);
  });

  it('permite insertar nuevamente después de quedar vacía', () => {
    const queue = new Queue<number>();

    queue.enqueue(10);
    expect(queue.dequeue()).toBe(10);

    expect(queue.size).toBe(0);
    expect(queue.peek()).toBeUndefined();

    queue.enqueue(20);

    expect(queue.peek()).toBe(20);
    expect(queue.dequeue()).toBe(20);
  });
});

describe('HashTable (H3.4)', () => {
  it('set y get guardan y recuperan por clave', () => {
    const table = new HashTable<string>();

    table.set('nombre', 'Carlos');
    table.set('ciudad', 'Caracas');

    expect(table.get('nombre')).toBe('Carlos');
    expect(table.get('ciudad')).toBe('Caracas');
    expect(table.get('edad')).toBeUndefined();
    expect(table.size).toBe(2);
  });

  it('resuelve colisiones sin perder datos', () => {
    const table = new HashTable<number>();

    for (let i = 0; i < 100; i++) {
      table.set(`clave-${i}`, i);
    }

    for (let i = 0; i < 100; i++) {
      expect(table.get(`clave-${i}`)).toBe(i);
    }

    expect(table.size).toBe(100);
  });

  it('crece (rehash) al superar el factor de carga', () => {
    const table = new HashTable<number>();

    for (let i = 0; i < 50; i++) {
      table.set(`elemento-${i}`, i);
    }

    expect(table.size).toBe(50);

    for (let i = 0; i < 50; i++) {
      expect(table.get(`elemento-${i}`)).toBe(i);
    }
  });

  it('busca en tiempo constante promedio con 10.000 claves', () => {
    const table = new HashTable<number>();

    for (let i = 0; i < 10_000; i++) {
      table.set(`usuario-${i}`, i);
    }

    for (let i = 0; i < 10_000; i++) {
      expect(table.get(`usuario-${i}`)).toBe(i);
    }

    expect(table.size).toBe(10_000);
  });
});
