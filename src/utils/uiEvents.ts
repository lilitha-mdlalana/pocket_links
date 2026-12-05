// Lets any page open the "Add link" form, which lives in the dashboard layout.
type Listener = () => void;

const openCreateListeners = new Set<Listener>();

export function openCreateLink() {
  openCreateListeners.forEach((listener) => listener());
}

export function onOpenCreateLink(listener: Listener): () => void {
  openCreateListeners.add(listener);
  return () => openCreateListeners.delete(listener);
}
