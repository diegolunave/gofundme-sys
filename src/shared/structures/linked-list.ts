type Node<T> = {
  value: T;
  next: Node<T> | null;
  prev: Node<T> | null;
};

export class DoublyLinkedList<T> {
  #head: Node<T> | null = null;
  #tail: Node<T> | null = null;
  #length: number = 0;

  append(value: T): void {
    const newNode: Node<T> = {
      value,
      next: null,
      prev: null,
    };

    if (this.#head === null) {
      this.#head = newNode;
      this.#tail = newNode;
    } else {
      newNode.prev = this.#tail;
      this.#tail!.next = newNode;
      this.#tail = newNode;
    }

    this.#length++;
  }

  prepend(value: T): void {
    const newNode: Node<T> = {
      value,
      next: null,
      prev: null,
    };

    if (this.#head === null) {
      this.#head = newNode;
      this.#tail = newNode;
    } else {
      newNode.next = this.#head;
      this.#head.prev = newNode;
      this.#head = newNode;
    }

    this.#length++;
  }

  get size(): number {
    return this.#length;
  }

  removeAt(index: number): T | undefined {
    if (index < 0 || index >= this.#length) {
      return undefined;
    }

    let current = this.#head;

    for (let i = 0; i < index; i++) {
      current = current!.next;
    }

    if (current!.prev !== null) {
      current!.prev.next = current!.next;
    } else {
      this.#head = current!.next;
    }

    if (current!.next !== null) {
      current!.next.prev = current!.prev;
    } else {
      this.#tail = current!.prev;
    }

    this.#length--;

    return current!.value;
  }

    toArray(): T[] {
    const result: T[] = [];
    let current = this.#head;

    while (current !== null) {
      result.push(current.value);
      current = current.next;
    }

    return result;
  }
}
