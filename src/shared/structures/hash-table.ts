// Historia H3.4 · Tabla hash con manejo de colisiones. Escríbela a mano.
// NO uses Map ni objetos como diccionario por dentro: el punto es construir la tuya.
//
// Pasos sugeridos:
//   1. Un arreglo de "cubetas" (buckets) de tamaño fijo, por ejemplo 64.
//   2. Una función hash que convierta la clave (texto) en un índice de ese arreglo.
//   3. Colisiones por encadenamiento: cada cubeta guarda una lista de pares [clave, valor].
//   4. Cuando el factor de carga (elementos / cubetas) pase de 0.75, duplica el arreglo
//      y reubica todo (rehash).
//
// Criterio de aceptación: búsqueda en tiempo constante promedio con 10.000 registros.

type HashEntry<V> = {
  key: string;
  value: V;
};

export class HashTable<V> {
  #buckets: HashEntry<V>[][] = Array.from(
    { length: 64 },
    () => [],
  );

  #length = 0;

  #hash(key: string): number {
    let hash = 0;

    for (let i = 0; i < key.length; i++) {
      hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
    }

    return hash % this.#buckets.length;
  }

  #rehash(): void {
    const oldBuckets = this.#buckets;

    this.#buckets = Array.from(
      { length: oldBuckets.length * 2 },
      () => [],
    );

    this.#length = 0;

    for (const bucket of oldBuckets) {
      for (const entry of bucket) {
        this.set(entry.key, entry.value);
      }
    }
  }

  set(key: string, value: V): void {
    const index = this.#hash(key);
    let bucket = this.#buckets[index];

    if (!bucket) {
      bucket = [];
      this.#buckets[index] = bucket;
    }

    for (const entry of bucket) {
      if (entry.key === key) {
        entry.value = value;
        return;
      }
    }

    bucket.push({ key, value });
    this.#length++;

    if (this.#length / this.#buckets.length > 0.75) {
      this.#rehash();
    }
  }

  get(key: string): V | undefined {
    const index = this.#hash(key);
    const bucket = this.#buckets[index];

    for (const entry of bucket) {
      if (entry.key === key) {
        return entry.value;
      }
    }

    return undefined;
  }

  has(key: string): boolean {
    const index = this.#hash(key);
    const bucket = this.#buckets[index];

    for (const entry of bucket) {
      if (entry.key === key) {
        return true;
      }
    }

    return false;
  }

  delete(key: string): boolean {
    const index = this.#hash(key);
    const bucket = this.#buckets[index];

    if (!bucket) {
      return false;
    }

    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i].key === key) {
        bucket.splice(i, 1);
        this.#length--;
        return true;
      }
    }

    return false;
  }

  get size(): number {
    return this.#length;
  }
}
