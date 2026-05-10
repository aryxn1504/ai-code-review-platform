import { Request, Response } from 'express';
import { pool } from '../db';

export const getAdminStats = async (req: Request, res: Response) => {
  try {
    const [users, repos, reviews, pendingReviews] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM "User"'),
      pool.query('SELECT COUNT(*) FROM "Repository"'),
      pool.query('SELECT COUNT(*) FROM "CodeReview"'),
      pool.query(`SELECT COUNT(*) FROM "CodeReview" WHERE status = 'in_progress'`),
    ]);

    const recentUsers = await pool.query(
      `SELECT id, email, name, role, created_at FROM "User" ORDER BY created_at DESC LIMIT 10`
    );

    const recentReviews = await pool.query(
      `SELECT cr.*, r.name AS repo_name FROM "CodeReview" cr
       LEFT JOIN "Repository" r ON cr.repository_id = r.id
       ORDER BY cr.created_at DESC LIMIT 10`
    );

    res.json({
      stats: {
        totalUsers: parseInt(users.rows[0].count),
        totalRepositories: parseInt(repos.rows[0].count),
        totalReviews: parseInt(reviews.rows[0].count),
        pendingReviews: parseInt(pendingReviews.rows[0].count),
      },
      recentUsers: recentUsers.rows,
      recentReviews: recentReviews.rows,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch admin stats' });
  }
};
