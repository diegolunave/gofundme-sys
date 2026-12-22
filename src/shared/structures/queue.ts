// Historia H3.3 · Cola (FIFO) o cola de prioridad. Escríbela a mano.
// Úsala para procesar trabajo en orden: pedidos, turnos, notificaciones.
//
// Reto: que `dequeue` sea O(1). Pista: un arreglo con `shift()` NO es O(1).
// Si tu producto necesita prioridad, implementa un montículo (heap) binario.

type QueueNode<T> = {
  value: T;
  next: QueueNode<T> | null;
};

export class Queue<T> {

  #front: QueueNode<T> | null = null;
  #rear: QueueNode<T> | null = null;
  #length = 0;

  enqueue(value: T): void {
    const newNode: QueueNode<T> = {
      value: value,
      next: null,
    };

    if (this.#front === null) {
      this.#front = newNode;
      this.#rear = newNode;
    } else {
      this.#rear!.next = newNode;
      this.#rear = newNode;
    }

    this.#length++;
  }

  dequeue(): T | undefined {
    if (this.#front === null) {
      return undefined;
    }

    const value = this.#front.value;

    this.#front = this.#front.next;

    if (this.#front === null) {
      this.#rear = null;
    }

    this.#length--;

    return value;
  }

  peek(): T | undefined {
    return this.#front?.value;
  }

  get size(): number {
    return this.#length;
  }
}
