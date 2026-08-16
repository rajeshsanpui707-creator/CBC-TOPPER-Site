import { Router, Request, Response } from 'express';
import { query } from '../db';

export const studentRouter = Router();

function formatStudentRow(s: any, enrolledCourseIds: string[] = []): any {
  return {
    id: s.user_id || String(s.id),
    name: s.name || 'Student Name',
    email: s.email || '',
    mobile: s.mobile || '',
    role: s.role || 'student',
    avatar: s.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
    enrolledCourseIds: enrolledCourseIds,
    status: (s.status || 'Active').toLowerCase() === 'blocked' ? 'blocked' : 'active',
    joinDate: s.created_at ? String(s.created_at).split('T')[0] : new Date().toISOString().split('T')[0],
    lastLogin: s.last_login_at ? new Date(s.last_login_at).toLocaleString() : 'Never',
    device: 'Web Client'
  };
}

/**
 * GET /api/students
 */
studentRouter.get('/', async (req: Request, res: Response) => {
  try {
    const students: any[] = await query(
      `SELECT id, user_id, name, email, mobile, role, status, avatar_url, last_login_at, created_at, updated_at
       FROM users WHERE role = 'student' ORDER BY id DESC`
    );

    const enrollments: any[] = await query('SELECT user_id, course_id FROM student_courses WHERE status = "Active"');

    const formatted = students.map((s) => {
      const uId = s.user_id || String(s.id);
      const userEnrollments = enrollments.filter((e) => e.user_id === uId).map((e) => e.course_id);
      return formatStudentRow(s, userEnrollments);
    });

    return res.status(200).json({
      status: 'success',
      code: 200,
      message: 'Students fetched successfully.',
      data: formatted,
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: err.message || 'Database error fetching students.',
      data: null
    });
  }
});

/**
 * GET /api/students/:id
 */
studentRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const students: any[] = await query(
      `SELECT id, user_id, name, email, mobile, role, status, avatar_url, last_login_at, created_at, updated_at
       FROM users WHERE (user_id = ? OR id = ?) AND role = 'student' LIMIT 1`,
      [id, id]
    );

    if (students.length === 0) {
      return res.status(404).json({
        status: 'error',
        code: 404,
        message: 'Student not found.',
        data: null
      });
    }

    const uId = students[0].user_id || String(students[0].id);
    const enrollments: any[] = await query('SELECT course_id FROM student_courses WHERE user_id = ? AND status = "Active"', [uId]);
    const courseIds = enrollments.map((e) => e.course_id);

    return res.status(200).json({
      status: 'success',
      code: 200,
      message: 'Student fetched successfully.',
      data: formatStudentRow(students[0], courseIds),
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: err.message,
      data: null
    });
  }
});

/**
 * POST /api/students
 */
studentRouter.post('/', async (req: Request, res: Response) => {
  try {
    const { name, email, mobile, enrolledCourseIds, status } = req.body;
    const user_id = 'ST' + String(Date.now()).slice(-6);

    await query(
      `INSERT INTO users (user_id, name, email, mobile, role, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'student', ?, NOW(), NOW())`,
      [
        user_id,
        name || 'New Student',
        (email || `student_${user_id}@cbctopper.com`).toLowerCase(),
        mobile || '9876543210',
        (status || 'active').toLowerCase() === 'blocked' ? 'Blocked' : 'Active'
      ]
    );

    if (Array.isArray(enrolledCourseIds) && enrolledCourseIds.length > 0) {
      for (const courseId of enrolledCourseIds) {
        const enrollment_id = 'ENR' + String(Date.now()).slice(-6);
        await query(
          'INSERT INTO student_courses (enrollment_id, user_id, course_id, enrollment_type, status, created_at) VALUES (?, ?, ?, "manual_admin", "Active", NOW())',
          [enrollment_id, user_id, courseId]
        );
      }
    }

    return res.status(200).json({
      status: 'success',
      code: 200,
      message: 'Student registered successfully.',
      data: { user_id, name, email, mobile },
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: err.message || 'Database error registering student.',
      data: null
    });
  }
});

/**
 * PUT /api/students/:id
 */
studentRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, email, mobile, status } = req.body;

    await query(
      `UPDATE users SET
         name = COALESCE(?, name),
         email = COALESCE(?, email),
         mobile = COALESCE(?, mobile),
         status = COALESCE(?, status),
         updated_at = NOW()
       WHERE user_id = ? OR id = ?`,
      [
        name || null,
        email ? email.toLowerCase() : null,
        mobile || null,
        status ? (status.toLowerCase() === 'blocked' ? 'Blocked' : 'Active') : null,
        id,
        id
      ]
    );

    return res.status(200).json({
      status: 'success',
      code: 200,
      message: 'Student updated successfully.',
      data: null,
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: err.message,
      data: null
    });
  }
});

/**
 * DELETE /api/students/:id
 */
studentRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM users WHERE user_id = ? OR id = ?', [id, id]);

    return res.status(200).json({
      status: 'success',
      code: 200,
      message: 'Student deleted successfully.',
      data: null,
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: err.message,
      data: null
    });
  }
});

/**
 * PUT /api/students/:id/block
 */
studentRouter.put('/:id/block', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const newStatus = (status || '').toLowerCase() === 'blocked' ? 'Blocked' : 'Active';

    await query('UPDATE users SET status = ?, updated_at = NOW() WHERE user_id = ? OR id = ?', [newStatus, id, id]);

    return res.status(200).json({
      status: 'success',
      code: 200,
      message: `Student status updated to ${newStatus}.`,
      data: null,
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: err.message,
      data: null
    });
  }
});

/**
 * POST /api/students/:id/logout
 */
studentRouter.post('/:id/logout', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await query('UPDATE user_sessions SET is_active = 0 WHERE user_id = ? OR user_id = (SELECT user_id FROM users WHERE id = ?)', [id, id]);

    return res.status(200).json({
      status: 'success',
      code: 200,
      message: 'Student session terminated.',
      data: null,
      timestamp: new Date().toISOString()
    });
  } catch (err: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: err.message,
      data: null
    });
  }
});