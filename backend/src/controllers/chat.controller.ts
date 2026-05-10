import { Request, Response } from 'express';
import { pool } from '../db';
import { chatWithCodebase } from '../services/ai.service';

export const chatWithRepo = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { repository_id, question, codeContext, history = [] } = req.body;

    if (!question) return res.status(400).json({ error: 'question is required' });

    // Get or create a chat session
    let session;
    if (repository_id) {
      session = await pool.query(
        `SELECT * FROM "ChatSession" WHERE repository_id = $1 AND user_id = $2 ORDER BY created_at DESC LIMIT 1`,
        [repository_id, userId]
      );

      if (session.rows.length === 0) {
        session = await pool.query(
          `INSERT INTO "ChatSession" (repository_id, user_id, title) VALUES ($1, $2, $3) RETURNING *`,
          [repository_id, userId, question.slice(0, 80)]
        );
      }
    }

    const sessionId = session?.rows[0]?.id;

    // Save user message
    if (sessionId) {
      await pool.query(
        `INSERT INTO "ChatMessage" (session_id, role, content) VALUES ($1, 'user', $2)`,
        [sessionId, question]
      );
    }

    // Get AI answer
    const answer = await chatWithCodebase(question, codeContext || '', history);

    // Save assistant message
    if (sessionId) {
      await pool.query(
        `INSERT INTO "ChatMessage" (session_id, role, content) VALUES ($1, 'assistant', $2)`,
        [sessionId, answer]
      );
    }

    res.json({ answer, sessionId });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: 'Chat failed', details: error.message });
  }
};
