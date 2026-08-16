import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { query, pool } from '../db';

export const courseRouter = Router();

/**
 * Format raw DB course row into frontend Course object format
 */
function formatCourseRow(c: any, chapters: any[] = []): any {
  let instructorObj = {
    name: c.instructor || 'Dr. Rajesh Sharma',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
    role: 'Senior Master Faculty'
  };

  if (typeof c.instructor === 'string' && c.instructor.startsWith('{')) {
    try {
      instructorObj = JSON.parse(c.instructor);
    } catch (e) {}
  }

  return {
    id: c.course_id || String(c.id),
    code: c.course_code || c.course_id || 'CRS001',
    title: c.course_name || c.title || 'Untitled Course',
    category: c.category_name || c.category || 'Class 12',
    level: c.level || c.category_name || 'Class 12 Board & Competitive',
    thumbnail: c.thumbnail_url || c.thumbnail || 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?q=80&w=800&auto=format&fit=crop',
    shortDescription: c.description || 'Comprehensive learning course with video lectures and practice tests.',
    fullDescription: c.description || 'Full course curriculum covering theory, solved examples, notes and tests.',
    totalChapters: c.total_chapters !== undefined ? Number(c.total_chapters) : (chapters.length || 1),
    totalLectures: c.total_lectures !== undefined ? Number(c.total_lectures) : 12,
    progress: c.progress !== undefined ? Number(c.progress) : 0,
    price: c.price !== undefined ? Number(c.price) : 2999,
    rating: c.rating !== undefined ? Number(c.rating) : 4.9,
    enrolledCount: c.enrolledCount !== undefined ? Number(c.enrolledCount) : 120,
    visibility: (c.status === 'Active' || c.visibility === 'public') ? 'public' : 'draft',
    instructor: instructorObj,
    chapters: chapters || [],
    tags: [c.category_name || 'CBSE', 'CBC TOPPER']
  };
}

/**
 * GET /api/courses
 */
courseRouter.get('/', async (req: Request, res: Response) => {
  try {
    const dbCourses: any[] = await query(
      'SELECT id, course_id, course_code, course_name, slug, category_id, category_name, description, thumbnail_url, price, sale_price, total_chapters, instructor, display_order, status, created_at, updated_at FROM courses ORDER BY display_order ASC, id ASC'
    );

    const dbSections: any[] = await query(
      'SELECT id, section_id, course_id, title, description, display_order FROM course_sections ORDER BY display_order ASC, id ASC'
    );

    const dbContents: any[] = await query(
      'SELECT id, content_id, course_id, section_id, parent_id, title, type, file_url, mime_type, file_size_bytes, duration, display_order, is_free_preview, visibility FROM course_contents ORDER BY display_order ASC, id ASC'
    );

    const formattedCourses = dbCourses.map((c) => {
      const courseSections = dbSections.filter((s) => s.course_id === c.course_id);
      const chapters = courseSections.map((sec, idx) => {
        const secItems = dbContents.filter((cnt) => cnt.section_id === sec.section_id || cnt.course_id === c.course_id);
        return {
          id: sec.section_id || String(sec.id),
          chapterNumber: sec.display_order || idx + 1,
          title: sec.title,
          description: sec.description || '',
          items: secItems.map((item) => ({
            id: item.content_id || String(item.id),
            title: item.title,
            type: item.type,
            parentId: item.parent_id || null,
            duration: item.duration || '20:00',
            size: item.file_size_bytes ? `${(item.file_size_bytes / (1024 * 1024)).toFixed(1)} MB` : '2.5 MB',
            videoUrl: item.file_url || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            pdfUrl: item.file_url || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
            description: item.title,
            completed: false,
            dateAdded: new Date().toISOString().split('T')[0]
          }))
        };
      });

      return formatCourseRow(c, chapters);
    });

    return res.json({
      status: 'success',
      code: 200,
      message: 'Courses fetched successfully.',
      data: formattedCourses,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: error.message || 'Database error fetching courses.',
      data: null
    });
  }
});

/**
 * GET /api/courses/:id
 */
courseRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const courses: any[] = await query(
      'SELECT * FROM courses WHERE course_id = ? OR id = ? LIMIT 1',
      [id, id]
    );

    if (!courses || courses.length === 0) {
      return res.status(404).json({
        status: 'error',
        code: 404,
        message: 'Course not found.',
        data: null
      });
    }

    const course = courses[0];
    const sections: any[] = await query(
      'SELECT * FROM course_sections WHERE course_id = ? ORDER BY display_order ASC',
      [course.course_id]
    );

    const contents: any[] = await query(
      'SELECT * FROM course_contents WHERE course_id = ? ORDER BY display_order ASC',
      [course.course_id]
    );

    const chapters = sections.map((sec, idx) => ({
      id: sec.section_id || String(sec.id),
      chapterNumber: sec.display_order || idx + 1,
      title: sec.title,
      description: sec.description || '',
      items: contents.filter((c) => c.section_id === sec.section_id).map((item) => ({
        id: item.content_id || String(item.id),
        title: item.title,
        type: item.type,
        parentId: item.parent_id || null,
        duration: item.duration,
        videoUrl: item.file_url,
        completed: false
      }))
    }));

    return res.json({
      status: 'success',
      code: 200,
      message: 'Course details fetched.',
      data: formatCourseRow(course, chapters),
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: error.message || 'Database error fetching course.',
      data: null
    });
  }
});

/**
 * POST /api/courses
 */
courseRouter.post(
  '/',
  [
    body('title').optional().trim(),
    body('course_name').optional().trim(),
    body('price').optional().isNumeric().withMessage('Price must be a number')
  ],
  async (req: Request, res: Response) => {
    try {
      const {
        code,
        course_code,
        title,
        course_name,
        slug,
        category,
        category_name,
        shortDescription,
        description,
        thumbnail,
        thumbnail_url,
        price,
        instructor,
        visibility,
        status
      } = req.body;

      const cName = title || course_name || 'New Course';
      const cCode = (code || course_code || 'CRS' + String(Date.now()).slice(-6)).toUpperCase();
      const course_id = 'CRS' + String(Date.now()).slice(-6);
      const generatedSlug = slug || cName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

      let instructorStr = typeof instructor === 'object' ? JSON.stringify(instructor) : (instructor || 'Dr. Rajesh Sharma');

      await query(
        `INSERT INTO courses (course_id, course_code, course_name, slug, category_name, description, thumbnail_url, price, instructor, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          course_id,
          cCode,
          cName,
          generatedSlug,
          category || category_name || 'Class 12',
          shortDescription || description || null,
          thumbnail || thumbnail_url || null,
          price ? parseFloat(price) : 2999.00,
          instructorStr,
          (visibility === 'public' || status === 'Active') ? 'Active' : 'Hidden'
        ]
      );

      // Create a default initial chapter
      const secId = 'SEC' + String(Date.now()).slice(-6);
      await query(
        'INSERT INTO course_sections (section_id, course_id, title, description, display_order, created_at) VALUES (?, ?, ?, ?, 1, NOW())',
        [secId, course_id, 'Chapter 1: Foundations & Overview', 'Initial core concepts and course orientation.']
      );

      const insertedRows = await query('SELECT * FROM courses WHERE course_id = ? LIMIT 1', [course_id]);

      return res.json({
        status: 'success',
        code: 200,
        message: 'Course created successfully.',
        data: formatCourseRow(insertedRows[0], [{ id: secId, chapterNumber: 1, title: 'Chapter 1: Foundations & Overview', description: '', items: [] }]),
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      return res.status(500).json({
        status: 'error',
        code: 500,
        message: error.message || 'Database error creating course.',
        data: null
      });
    }
  }
);

/**
 * PUT /api/courses/:id
 */
courseRouter.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, course_name, code, course_code, price, shortDescription, description, thumbnail, thumbnail_url, visibility, status } = req.body;

    const cName = title || course_name;
    const cCode = code || course_code;
    const cDesc = shortDescription || description;
    const cThumb = thumbnail || thumbnail_url;
    const cStatus = (visibility === 'public' || status === 'Active') ? 'Active' : 'Hidden';

    await query(
      `UPDATE courses SET
         course_name = COALESCE(?, course_name),
         course_code = COALESCE(?, course_code),
         price = COALESCE(?, price),
         description = COALESCE(?, description),
         thumbnail_url = COALESCE(?, thumbnail_url),
         status = COALESCE(?, status),
         updated_at = NOW()
       WHERE course_id = ? OR id = ?`,
      [cName || null, cCode || null, price !== undefined ? parseFloat(price) : null, cDesc || null, cThumb || null, cStatus || null, id, id]
    );

    return res.json({
      status: 'success',
      code: 200,
      message: 'Course updated successfully.',
      data: null,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: error.message || 'Database error updating course.',
      data: null
    });
  }
});

/**
 * DELETE /api/courses/:id
 */
courseRouter.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM courses WHERE course_id = ? OR id = ?', [id, id]);

    return res.json({
      status: 'success',
      code: 200,
      message: 'Course deleted successfully.',
      data: null,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: error.message || 'Database error deleting course.',
      data: null
    });
  }
});

/**
 * POST /api/courses/:id/enroll
 */
courseRouter.post('/:id/enroll', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.body.userId || req.body.user_id || 'ST001';
    const enrollment_id = 'ENR' + String(Date.now()).slice(-6);

    await query(
      `INSERT INTO student_courses (enrollment_id, user_id, course_id, enrollment_type, status, enrollment_date, created_at)
       VALUES (?, ?, ?, 'manual_admin', 'Active', NOW(), NOW())
       ON DUPLICATE KEY UPDATE status = 'Active', updated_at = NOW()`,
      [enrollment_id, userId, id]
    );

    return res.json({
      status: 'success',
      code: 200,
      message: 'Enrolled in course successfully.',
      data: { enrollment_id, user_id: userId, course_id: id },
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: error.message || 'Database error processing course enrollment.',
      data: null
    });
  }
});

/**
 * POST /api/courses/:id/chapters
 */
courseRouter.post('/:id/chapters', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;
    const section_id = 'SEC' + String(Date.now()).slice(-6);

    await query(
      'INSERT INTO course_sections (section_id, course_id, title, description, display_order, created_at) VALUES (?, ?, ?, ?, 1, NOW())',
      [section_id, id, title || 'New Chapter', description || null]
    );

    return res.json({
      status: 'success',
      code: 200,
      message: 'Chapter created successfully.',
      data: { section_id, course_id: id, title, description },
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: error.message || 'Database error adding chapter.',
      data: null
    });
  }
});

/**
 * POST /api/courses/:id/chapters/:chapterId/items
 */
courseRouter.post('/:id/chapters/:chapterId/items', async (req: Request, res: Response) => {
  try {
    const { id, chapterId } = req.params;
    const { title, type, duration, videoUrl, fileUrl, description, parentId } = req.body;
    const content_id = 'CNT' + String(Date.now()).slice(-6);

    await query(
      `INSERT INTO course_contents (content_id, course_id, section_id, parent_id, title, type, file_url, duration, display_order, visibility, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 'visible', NOW(), NOW())`,
      [
        content_id,
        id,
        chapterId,
        parentId || null,
        title || 'Untitled Item',
        type || 'lecture',
        videoUrl || fileUrl || null,
        duration || null
      ]
    );

    return res.json({
      status: 'success',
      code: 200,
      message: 'Content item added to chapter successfully.',
      data: { content_id, course_id: id, section_id: chapterId, title, type },
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: error.message || 'Database error adding chapter item.',
      data: null
    });
  }
});

/**
 * PUT /api/courses/:id/chapters/:chapterId/items/:itemId
 */
courseRouter.put('/:id/chapters/:chapterId/items/:itemId', async (req: Request, res: Response) => {
  try {
    const { itemId } = req.params;
    const { title, type, videoUrl, fileUrl, duration } = req.body;

    await query(
      `UPDATE course_contents SET
         title = COALESCE(?, title),
         type = COALESCE(?, type),
         file_url = COALESCE(?, file_url),
         duration = COALESCE(?, duration),
         updated_at = NOW()
       WHERE content_id = ? OR id = ?`,
      [title || null, type || null, videoUrl || fileUrl || null, duration || null, itemId, itemId]
    );

    return res.json({
      status: 'success',
      code: 200,
      message: 'Chapter item updated successfully.',
      data: null,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: error.message || 'Database error updating chapter item.',
      data: null
    });
  }
});

/**
 * PUT /api/courses/:id/chapters/:chapterId/items/:itemId/move
 */
courseRouter.put('/:id/chapters/:chapterId/items/:itemId/move', async (req: Request, res: Response) => {
  try {
    const { itemId } = req.params;
    const { parentId } = req.body;

    await query(
      'UPDATE course_contents SET parent_id = ?, updated_at = NOW() WHERE content_id = ? OR id = ?',
      [parentId || null, itemId, itemId]
    );

    return res.json({
      status: 'success',
      code: 200,
      message: 'Chapter item moved successfully.',
      data: null,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: error.message || 'Database error moving chapter item.',
      data: null
    });
  }
});

/**
 * DELETE /api/courses/:id/chapters/:chapterId/items/:itemId
 */
courseRouter.delete('/:id/chapters/:chapterId/items/:itemId', async (req: Request, res: Response) => {
  try {
    const { itemId } = req.params;
    await query('DELETE FROM course_contents WHERE content_id = ? OR id = ?', [itemId, itemId]);

    return res.json({
      status: 'success',
      code: 200,
      message: 'Chapter item deleted successfully.',
      data: null,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: error.message || 'Database error deleting chapter item.',
      data: null
    });
  }
});

/**
 * PUT /api/courses/:id/chapters/:chapterId/items/:itemId/complete
 */
courseRouter.put('/:id/chapters/:chapterId/items/:itemId/complete', async (req: Request, res: Response) => {
  try {
    const { id, itemId } = req.params;
    const userId = (req.body && req.body.userId) || 'ST001';

    await query(
      `INSERT INTO user_content_progress (user_id, course_id, content_id, is_completed, completed_at, updated_at)
       VALUES (?, ?, ?, 1, NOW(), NOW())
       ON DUPLICATE KEY UPDATE is_completed = 1, completed_at = NOW(), updated_at = NOW()`,
      [userId, id, itemId]
    );

    return res.json({
      status: 'success',
      code: 200,
      message: 'Item marked as completed.',
      data: null,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: error.message || 'Database error completing item.',
      data: null
    });
  }
});

