/**
 * In-memory link store.
 *
 * Replace this module with a MongoDB implementation that exports the same
 * async functions — listLinks, createLink, deleteLink — and the routes
 * can stay unchanged.
 */

const links = [];

export async function listLinks() {
  return links.map((link) => ({ ...link }));
}

export async function createLink({ title, url }) {
  const link = {
    id: crypto.randomUUID(),
    title,
    url,
    createdAt: new Date().toISOString(),
  };
  links.unshift(link);
  return { ...link };
}

export async function deleteLink(id) {
  const index = links.findIndex((link) => link.id === id);
  if (index === -1) return false;
  links.splice(index, 1);
  return true;
}
