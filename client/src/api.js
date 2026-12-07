async function readError(response, fallback) {
  const data = await response.json().catch(() => ({}));
  return data.error || fallback;
}

export async function fetchLinks() {
  const response = await fetch("/api/links");
  if (!response.ok) {
    throw new Error(await readError(response, "Could not load links."));
  }
  return response.json();
}

export async function createLink(link) {
  const response = await fetch("/api/links", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(link),
  });
  if (!response.ok) {
    throw new Error(await readError(response, "Could not save link."));
  }
  return response.json();
}

export async function deleteLink(id) {
  const response = await fetch(`/api/links/${id}`, { method: "DELETE" });
  if (!response.ok) {
    throw new Error(await readError(response, "Could not delete link."));
  }
}
