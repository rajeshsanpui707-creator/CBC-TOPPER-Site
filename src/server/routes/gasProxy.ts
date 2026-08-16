import { Router, Request, Response } from 'express';

export const gasProxyRouter = Router();

gasProxyRouter.post('/', async (req: Request, res: Response) => {
  try {
    const payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const route = (payload.route || payload.action || '/').toLowerCase();

    // Route matching
    if (route === '/login/request') {
      req.url = '/login/request';
      return (req.app as any).handle(req, res);
    }
    if (route === '/login/verify') {
      req.url = '/login/verify';
      return (req.app as any).handle(req, res);
    }
    if (route === '/session/validate') {
      req.url = '/session/validate';
      return (req.app as any).handle(req, res);
    }
    if (route === '/logout') {
      req.url = '/logout';
      return (req.app as any).handle(req, res);
    }
    if (route === '/courses/public' || route === '/courses') {
      req.method = 'GET';
      req.url = '/api/courses';
      return (req.app as any).handle(req, res);
    }
    if (route === '/students' || route === '/users/students') {
      req.method = 'GET';
      req.url = '/api/students';
      return (req.app as any).handle(req, res);
    }
    if (route === '/settings') {
      req.method = 'GET';
      req.url = '/api/settings';
      return (req.app as any).handle(req, res);
    }
    if (route === '/logs') {
      req.method = 'GET';
      req.url = '/api/logs';
      return (req.app as any).handle(req, res);
    }

    return res.json({
      status: 'success',
      code: 200,
      message: `Processed route ${route}`,
      data: null,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: error.message || 'Error executing gas proxy request.',
      data: null
    });
  }
});

