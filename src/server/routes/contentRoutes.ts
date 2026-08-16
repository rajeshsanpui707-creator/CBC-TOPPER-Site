import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { body, validationResult } from 'express-validator';
import { query } from '../db';

export const contentRouter = Router();

// Configure Multer for file uploads with strict MIME type and file extension validation
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname).toLowerCase());
  }
});

const allowedMimeTypes = [
  'application/pdf',
  'video/mp4',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/zip',
  'application/x-zip-compressed'
];

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB maximum limit
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExts = ['.pdf', '.mp4', '.jpg', '.jpeg', '.png', '.doc', '.docx', '.ppt', '.pptx', '.zip'];
    if (allowedMimeTypes.includes(file.mimetype) || allowedExts.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`File format ${ext} (${file.mimetype}) is not permitted. Only documents, PDFs, videos, and images are allowed.`));
    }
  }
});

/**
 * GET /api/contents?course_id=CRS001
 */
contentRouter.get('/', async (req: Request, res: Response) => {
  try {
    const course_id = req.query.course_id as string;
    let contents: any[] = [];

    if (course_id) {
      contents = await query(
        'SELECT id, content_id, course_id, section_id, parent_id, title, type, file_url, mime_type, file_size_bytes, duration, display_order, is_free_preview, visibility, created_at, updated_at FROM course_contents WHERE course_id = ? ORDER BY display_order ASC, id ASC',
        [course_id]
      );
    } else {
      contents = await query(
        'SELECT id, content_id, course_id, section_id, parent_id, title, type, file_url, mime_type, file_size_bytes, duration, display_order, is_free_preview, visibility, created_at, updated_at FROM course_contents ORDER BY display_order ASC, id ASC'
      );
    }

    return res.json({
      status: 'success',
      code: 200,
      message: 'Course contents retrieved successfully.',
      data: contents,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: error.message || 'Database error retrieving course contents.',
      data: null
    });
  }
});

/**
 * POST /api/contents
 */
contentRouter.post(
  '/',
  [
    body('course_id').notEmpty().trim().withMessage('Course ID is required'),
    body('title').notEmpty().trim().withMessage('Content title is required'),
    body('type').isIn(['folder', 'video', 'audio', 'pdf', 'doc', 'ppt', 'zip', 'html', 'txt', 'test']).withMessage('Invalid content type')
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
      const {
        course_id,
        section_id,
        parent_id,
        title,
        type,
        file_url,
        mime_type,
        file_size_bytes,
        duration,
        display_order,
        is_free_preview,
        visibility
      } = req.body;

      const content_id = 'CNT' + String(Date.now()).slice(-6);

      await query(
        `INSERT INTO course_contents (content_id, course_id, section_id, parent_id, title, type, file_url, mime_type, file_size_bytes, duration, display_order, is_free_preview, visibility, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          content_id,
          course_id,
          section_id || null,
          parent_id || null,
          title,
          type,
          file_url || null,
          mime_type || null,
          file_size_bytes ? parseInt(file_size_bytes, 10) : null,
          duration || null,
          display_order ? parseInt(display_order, 10) : 1,
          is_free_preview ? 1 : 0,
          visibility || 'visible'
        ]
      );

      const insertedRows: any[] = await query(
        'SELECT id, content_id, course_id, section_id, parent_id, title, type, file_url, mime_type, file_size_bytes, duration, display_order, is_free_preview, visibility, created_at, updated_at FROM course_contents WHERE content_id = ? LIMIT 1',
        [content_id]
      );

      return res.json({
        status: 'success',
        code: 200,
        message: 'Content created successfully in database.',
        data: insertedRows[0],
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      return res.status(500).json({
        status: 'error',
        code: 500,
        message: error.message || 'Database error creating course content.',
        data: null
      });
    }
  }
);

/**
 * POST /api/contents/upload
 */
contentRouter.post('/upload', (req: Request, res: Response, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        status: 'error',
        code: 400,
        message: err.message || 'File upload validation error.',
        data: null
      });
    }

    const file = req.file;
    if (!file) {
      return res.status(400).json({
        status: 'error',
        code: 400,
        message: 'No file provided for upload.',
        data: null
      });
    }

    const fileUrl = `/uploads/${file.filename}`;
    return res.json({
      status: 'success',
      code: 200,
      message: 'File uploaded successfully.',
      data: {
        file_url: fileUrl,
        filename: file.filename,
        original_name: file.originalname,
        size_bytes: file.size,
        mime_type: file.mimetype
      },
      timestamp: new Date().toISOString()
    });
  });
});
