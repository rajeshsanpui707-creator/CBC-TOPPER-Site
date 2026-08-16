import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { query } from '../db';

export const logRouter = Router();

function formatLogRow(l: any): any {
  let detailsText = l.details || '';
  if (typeof l.details === 'object' && l.details !== null) {
    detailsText = JSON.stringify(l.details);
  }

  let cat = l.module || 'System';
  if (l.action) {
    if (l.action.includes('Login')) cat = 'Login';
    else if (l.action.includes('Logout')) cat = 'Logout';
    else if (l.action.includes('Course')) cat = 'Course Assigned';
    else if (l.action.includes('Content') || l.action.includes('Upload')) cat = 'Content Uploaded';
    else if (l.action.includes('Block') && !l.action.includes('Unblock')) cat = 'Student Blocked';
    else if (l.action.includes('Unblock')) cat = 'Student Unblocked';
    else if (l.action.includes('Setting')) cat = 'Settings Changed';
  }

  return {
    id: l.log_id || String(l.id),
    userId: l.user_id || 'SYSTEM',
    userName: l.user_name || (l.user_id ? `User ${l.user_id}` : 'System Admin'),
    userEmail: l.user_email || 'admin@cbctopper.com',
    userRole: l.user_role || 'Super Admin',
    action: l.action || 'System Action',
    actionCategory: cat,
    timestamp: l.created_at ? new Date(l.created_at).toISOString().replace('T', ' ').substring(0, 19) : new Date().toISOString().replace('T', ' ').substring(0, 19),
    ipAddress: l.ip_address || '127.0.0.1',
    deviceInfo: l.user_agent || 'Web Browser',
    status: l.action?.toLowerCase().includes('fail') ? 'failed' : (l.action?.toLowerCase().includes('block') ? 'warning' : 'success'),
    details: detailsText || 'Action completed successfully.'
  };
}

/**
 * GET /api/logs
 */
logRouter.get('/', async (req: Request, res: Response) => {
  try {
    const logs = await query(
      'SELECT id, log_id, user_id, action, module, details, ip_address, user_agent, created_at FROM activity_logs ORDER BY id DESC LIMIT 100'
    );

    const formatted = logs.map(formatLogRow);

    return res.json({
      status: 'success',
      code: 200,
      message: 'Activity logs retrieved.',
      data: formatted,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: error.message || 'Database error fetching activity logs.',
      data: null
    });
  }
});

/**
 * POST /api/logs
 */
logRouter.post(
  '/',
  [
    body('action').notEmpty().trim().withMessage('Action name is required')
  ],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        code: 400,
        message: 'Validation failed',
        data: errors.array()
      });
    }

    try {
      const { action, user_id, details, module } = req.body;
      const log_id = 'LOG' + String(Date.now());
      const clientIp = req.ip || (req.headers['x-forwarded-for'] as string) || null;
      const userAgent = req.get('User-Agent') || null;

      await query(
        'INSERT INTO activity_logs (log_id, user_id, action, module, details, ip_address, user_agent, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())',
        [
          log_id,
          user_id || null,
          action,
          module || 'SYSTEM',
          typeof details === 'object' ? JSON.stringify(details) : details || null,
          clientIp,
          userAgent
        ]
      );

      return res.json({
        status: 'success',
        code: 200,
        message: 'Log recorded successfully.',
        data: { log_id },
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      return res.status(500).json({
        status: 'error',
        code: 500,
        message: error.message || 'Database error writing activity log.',
        data: null
      });
    }
  }
);

/**
 * DELETE /api/logs/:id
 */
logRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM activity_logs WHERE log_id = ? OR id = ?', [id, id]);

    return res.json({
      status: 'success',
      code: 200,
      message: 'Log entry deleted.',
      data: null,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: error.message || 'Database error deleting log entry.',
      data: null
    });
  }
});

/**
 * DELETE /api/logs
 */
logRouter.delete('/', async (req: Request, res: Response) => {
  try {
    await query('TRUNCATE TABLE activity_logs');

    return res.json({
      status: 'success',
      code: 200,
      message: 'All activity logs cleared.',
      data: null,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: error.message || 'Database error clearing activity logs.',
      data: null
    });
  }
});

