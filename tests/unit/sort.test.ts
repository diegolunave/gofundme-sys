// Pruebas de ordenamiento y búsqueda.
import { describe, expect, it } from 'vitest';
import { bubbleSort, mergeSort, quickSort } from '../../src/shared/algorithms/sort.ts';
import { binarySearch } from '../../src/shared/algorithms/search.ts';

const byNumber = (a: number, b: number) => a - b;

describe('bubbleSort (ejemplo resuelto)', () => {
  it('ordena números de menor a mayor', () => {
    expect(bubbleSort([5, 3, 8, 1, 9, 2], byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
  });

  it('no modifica el arreglo original', () => {
    const original = [3, 1, 2];
    bubbleSort(original, byNumber);
    expect(original).toEqual([3, 1, 2]);
  });

  it('maneja arreglos vacíos, de un elemento y con repetidos', () => {
    expect(bubbleSort([], byNumber)).toEqual([]);
    expect(bubbleSort([7], byNumber)).toEqual([7]);
    expect(bubbleSort([2, 1, 2, 1], byNumber)).toEqual([1, 1, 2, 2]);
  });

  it('ordena objetos por cualquier criterio', () => {
    const people = [{ name: 'Ana', age: 30 }, { name: 'Luis', age: 21 }];
    expect(bubbleSort(people, (a, b) => a.age - b.age).map((p) => p.name)).toEqual(['Luis', 'Ana']);
  });
});

describe('mergeSort (H4.1)', () => {
  it('ordena números de menor a mayor', () => {
    expect(mergeSort([5, 3, 8, 1, 9, 2], byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
  });

  it('es estable: los elementos iguales conservan su orden original', () => {
    const records = [
      { group: 2, name: 'primero' },
      { group: 1, name: 'segundo' },
      { group: 2, name: 'tercero' },
      { group: 1, name: 'cuarto' },
    ];

    const ordered = mergeSort(records, (a, b) => a.group - b.group);
    expect(ordered.map((item) => item.name)).toEqual([
      'segundo',
      'cuarto',
      'primero',
      'tercero',
    ]);
  });

  it('da el mismo resultado que Array.prototype.sort con 10.000 números', () => {
    // Generador determinista: la prueba es reproducible en cada ejecución.
    let seed = 123456789;
    const values = Array.from({ length: 10_000 }, () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return (seed % 200001) - 100000;
    });

    const expected = [...values].sort(byNumber);
    expect(mergeSort(values, byNumber)).toEqual(expected);
  });
});

describe('quickSort (H4.1)', () => {
  it('ordena números de menor a mayor', () => {
    expect(quickSort([5, 3, 8, 1, 9, 2], byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
  });

  it('ordena un arreglo ya ordenado de 10.000 elementos sin desbordar la pila', () => {
    const ordered = Array.from({ length: 10_000 }, (_, index) => index);
    const result = quickSort(ordered, byNumber);

    expect(result).toEqual(ordered);
    expect(result).not.toBe(ordered);
  });
});

describe('binarySearch (H4.2)', () => {
  it('encuentra el índice de un elemento existente', () => {
    expect(binarySearch([1, 3, 5, 7, 9], 7, byNumber)).toBe(3);
  });

  it('devuelve -1 si el elemento no está', () => {
    expect(binarySearch([1, 3, 5, 7, 9], 4, byNumber)).toBe(-1);
    expect(binarySearch([], 4, byNumber)).toBe(-1);
  });
});
