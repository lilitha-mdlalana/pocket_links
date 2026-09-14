// utils/categoryEvents.ts
type Listener = () => void;

const listeners = new Set<Listener>();

export function emitCategoryChanged() {
  listeners.forEach((listener) => listener());
}

export function onCategoryChanged(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
