import { Request, Response } from 'express';
import { pool } from '../db';
import { repoSyncQueue } from '../queues/repo.sync.queue';

export const getRepositories = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const result = await pool.query(
      `SELECT r.*, w.name AS workspace_name
       FROM "Repository" r
       JOIN "Workspace" w ON r.workspace_id = w.id
       JOIN "WorkspaceMember" wm ON wm.workspace_id = w.id
       WHERE wm.user_id = $1
       ORDER BY r.created_at DESC`,
      [userId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch repositories' });
  }
};

export const createRepository = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { name, description, github_url } = req.body;

    // Get or create a default workspace for the user
    let workspace = await pool.query(
      `SELECT w.id FROM "Workspace" w
       JOIN "WorkspaceMember" wm ON wm.workspace_id = w.id
       WHERE wm.user_id = $1 AND w.owner_id = $1 LIMIT 1`,
      [userId]
    );

    let workspaceId: string;
    if (workspace.rows.length === 0) {
      const newWorkspace = await pool.query(
        `INSERT INTO "Workspace" (name, owner_id) VALUES ($1, $2) RETURNING id`,
        ['My Workspace', userId]
      );
      workspaceId = newWorkspace.rows[0].id;
      await pool.query(
        `INSERT INTO "WorkspaceMember" (workspace_id, user_id, role) VALUES ($1, $2, 'owner')`,
        [workspaceId, userId]
      );
    } else {
      workspaceId = workspace.rows[0].id;
    }

    const result = await pool.query(
      `INSERT INTO "Repository" (name, description, workspace_id, github_url, status)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [name, description || null, workspaceId, github_url || null, github_url ? 'syncing' : 'active']
    );

    const newRepo = result.rows[0];

    if (github_url) {
      await repoSyncQueue.add(`sync-${newRepo.id}`, {
        repositoryId: newRepo.id,
        userId,
        githubUrl: github_url,
      });
    }

    res.status(201).json(newRepo);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create repository' });
  }
};

export const syncRepository = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;

    const result = await pool.query(
      `SELECT * FROM "Repository" WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Repository not found' });
    const repo = result.rows[0];

    if (!repo.github_url) return res.status(400).json({ error: 'Repository has no GitHub URL' });

    await pool.query(`UPDATE "Repository" SET status = 'syncing' WHERE id = $1`, [id]);

    await repoSyncQueue.add(`manual-sync-${id}-${Date.now()}`, {
      repositoryId: id,
      userId,
      githubUrl: repo.github_url,
    });

    res.json({ message: 'Sync started' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to trigger sync' });
  }
};

export const getRepositoryById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user.id;

    const result = await pool.query(
      `SELECT r.* FROM "Repository" r
       JOIN "Workspace" w ON r.workspace_id = w.id
       JOIN "WorkspaceMember" wm ON wm.workspace_id = w.id
       WHERE r.id = $1 AND wm.user_id = $2`,
      [id, userId]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Repository not found' });

    // Also fetch latest reviews
    const reviews = await pool.query(
      `SELECT * FROM "CodeReview" WHERE repository_id = $1 ORDER BY created_at DESC LIMIT 5`,
      [id]
    );

    res.json({ ...result.rows[0], reviews: reviews.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch repository' });
  }
};

export const deleteRepository = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await pool.query(`DELETE FROM "Repository" WHERE id = $1`, [id]);
    res.json({ message: 'Repository deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete repository' });
  }
};
