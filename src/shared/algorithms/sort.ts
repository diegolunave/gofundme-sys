// Algoritmos de ordenamiento (Unidad 2 · épica E4).
// Todos reciben una función de comparación, igual que Array.prototype.sort:
//   compare(a, b) < 0  → a va antes que b
//   compare(a, b) > 0  → b va antes que a
//   compare(a, b) = 0  → da igual
// Y todos devuelven un arreglo NUEVO: no modifican el original.

export type Compare<T> = (a: T, b: T) => number;

/**
 * EJEMPLO RESUELTO · Burbuja. O(n²). Sirve como línea base en el benchmark (H4.3).
 * Recorre el arreglo intercambiando vecinos desordenados; si en una pasada no hubo
 * intercambios, ya está ordenado y se detiene antes.
 */
export function bubbleSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  const result = [...items];

  for (let end = result.length - 1; end > 0; end--) {
    let swapped = false;

    for (let i = 0; i < end; i++) {
      if (compare(result[i] as T, result[i + 1] as T) > 0) {
        [result[i], result[i + 1]] = [result[i + 1] as T, result[i] as T];
        swapped = true;
      }
    }

    if (!swapped) break;
  }

  return result;
}

/**
 * Historia H4.1 · Mergesort. O(n log n) y estable.
 * Divide el arreglo en mitades, ordena cada mitad y después las combina.
 */
export function mergeSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  if (items.length <= 1) {
    return [...items];
  }

  const middle = Math.floor(items.length / 2);
  const left = mergeSort(items.slice(0, middle), compare);
  const right = mergeSort(items.slice(middle), compare);

  const result: T[] = [];
  let leftIndex = 0;
  let rightIndex = 0;

  // En caso de empate se elige primero el elemento de la izquierda.
  // Esto conserva el orden original y hace estable al algoritmo.
  while (leftIndex < left.length && rightIndex < right.length) {
    if (compare(left[leftIndex] as T, right[rightIndex] as T) <= 0) {
      result.push(left[leftIndex] as T);
      leftIndex++;
    } else {
      result.push(right[rightIndex] as T);
      rightIndex++;
    }
  }

  while (leftIndex < left.length) {
    result.push(left[leftIndex] as T);
    leftIndex++;
  }

  while (rightIndex < right.length) {
    result.push(right[rightIndex] as T);
    rightIndex++;
  }

  return result;
}

/**
 * Historia H4.1 · Quicksort. O(n log n) en promedio.
 * Usa pivote mediana-de-tres y partición de tres vías. Es iterativo para evitar
 * desbordamientos de pila con arreglos grandes o ya ordenados.
 */
export function quickSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  const result = [...items];

  if (result.length <= 1) {
    return result;
  }

  type Range = { low: number; high: number };
  const pending: Range[] = [{ low: 0, high: result.length - 1 }];

  while (pending.length > 0) {
    const range = pending.pop();
    if (!range) continue;

    const { low, high } = range;
    if (low >= high) continue;

    const middle = low + Math.floor((high - low) / 2);
    const first = result[low] as T;
    const center = result[middle] as T;
    const last = result[high] as T;

    // Selecciona la mediana de los valores de los extremos y del centro.
    let pivot: T;
    if (compare(first, center) < 0) {
      if (compare(center, last) < 0) {
        pivot = center;
      } else {
        pivot = compare(first, last) < 0 ? last : first;
      }
    } else if (compare(first, last) < 0) {
      pivot = first;
    } else {
      pivot = compare(center, last) < 0 ? last : center;
    }

    // Partición de tres vías: menores | iguales | mayores que el pivote.
    let less = low;
    let current = low;
    let greater = high;

    while (current <= greater) {
      const order = compare(result[current] as T, pivot);

      if (order < 0) {
        [result[less], result[current]] = [
          result[current] as T,
          result[less] as T,
        ];
        less++;
        current++;
      } else if (order > 0) {
        [result[current], result[greater]] = [
          result[greater] as T,
          result[current] as T,
        ];
        greater--;
      } else {
        current++;
      }
    }

    // Se agregan solo las regiones que todavía necesitan ordenarse.
    if (low < less - 1) {
      pending.push({ low, high: less - 1 });
    }
    if (greater + 1 < high) {
      pending.push({ low: greater + 1, high });
    }
  }

  return result;
}
