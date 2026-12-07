import { Router } from "express";
import * as store from "../store/memory.js";

const router = Router();

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

router.get("/", async (_req, res, next) => {
  try {
    const links = await store.listLinks();
    res.json(links);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
    const url = typeof req.body?.url === "string" ? req.body.url.trim() : "";

    if (!title || !url) {
      res.status(400).json({ error: "Title and URL are required." });
      return;
    }

    if (!isHttpUrl(url)) {
      res.status(400).json({ error: "Enter a URL that starts with http:// or https://." });
      return;
    }

    const link = await store.createLink({ title, url });
    res.status(201).json(link);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const removed = await store.deleteLink(req.params.id);
    if (!removed) {
      res.status(404).json({ error: "Link not found." });
      return;
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
