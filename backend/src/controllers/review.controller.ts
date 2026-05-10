import { Request, Response } from 'express';
import { pool } from '../db';
import { runCodeReview } from '../services/ai.service';
import { reviewQueue } from '../queues/review.queue';

export const getReviews = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { repository_id } = req.query;

    let query = `
      SELECT cr.*, r.name AS repo_name
      FROM "CodeReview" cr
      JOIN "Repository" r ON cr.repository_id = r.id
      JOIN "Workspace" w ON r.workspace_id = w.id
      JOIN "WorkspaceMember" wm ON wm.workspace_id = w.id
      WHERE wm.user_id = $1
    `;
    const params: any[] = [userId];

    if (repository_id) {
      query += ` AND cr.repository_id = $2`;
      params.push(repository_id);
    }

    query += ` ORDER BY cr.created_at DESC LIMIT 50`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
};

export const createReview = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { repository_id, code, filename } = req.body;

    if (!code || !filename) {
      return res.status(400).json({ error: 'code and filename are required' });
    }

    // Insert a pending review
    const pending = await pool.query(
      `INSERT INTO "CodeReview" (repository_id, user_id, status, issues_found)
       VALUES ($1, $2, 'in_progress', 0) RETURNING *`,
      [repository_id || null, userId]
    );
    const reviewId = pending.rows[0].id;

    // Run AI review in background via BullMQ
    await reviewQueue.add(`review-${reviewId}`, {
      reviewId,
      userId,
      code,
      filename,
    });

    res.status(202).json({ 
      message: 'Review started in background', 
      reviewId,
      status: 'in_progress' 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create review' });
  }
};

export const getReviewById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`SELECT * FROM "CodeReview" WHERE id = $1`, [id]);

    if (result.rows.length === 0) return res.status(404).json({ error: 'Review not found' });

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch review' });
  }
};
