// Historia H4.2 · Búsqueda binaria.
// Requisito: el arreglo debe estar ORDENADO con la misma función de comparación.
// Devuelve el índice del elemento o -1 si no está. Complejidad O(log n).
import type { Compare } from './sort.ts';

export function binarySearch<T>(
  sorted: readonly T[],
  target: T,
  compare: Compare<T>,
): number {
  let low = 0;
  let high = sorted.length - 1;

  while (low <= high) {
    const middle = low + Math.floor((high - low) / 2);
    const order = compare(sorted[middle] as T, target);

    if (order === 0) {
      return middle;
    }

    if (order < 0) {
      low = middle + 1;
    } else {
      high = middle - 1;
    }
  }

  return -1;
}
