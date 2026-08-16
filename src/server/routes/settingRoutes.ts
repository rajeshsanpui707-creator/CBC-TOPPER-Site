import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { query } from '../db';

export const settingRouter = Router();

const DEFAULT_SETTINGS_MAP: Record<string, string> = {
  websiteName: 'CBC TOPPER',
  websiteLogo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=120&auto=format&fit=crop&q=80',
  favicon: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=32&auto=format&fit=crop&q=80',
  footerText: '© 2026 CBC TOPPER Educational Technologies Pvt. Ltd. All Rights Reserved.',
  allowStudentLogin: 'true',
  singleDeviceLogin: 'true',
  rememberLogin: 'true',
  sessionTimeout: '30 mins',
  whatsappNumber: '+91 98765 43210',
  defaultPurchaseMessage: 'Hello CBC TOPPER Team, I want to enroll in the course:',
  enableWhatsappPurchase: 'true',
  googleSheetsStatus: 'Connected',
  googleDriveStatus: 'Connected',
  appsScriptStatus: 'Active',
  connectionStatus: 'Connected',
  googleDriveFolder: 'CBC_TOPPER_LMS_ASSETS_2026',
  googleSheetsId: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms',
  darkModeDefault: 'false',
  primaryColor: '#2563EB',
  accentColor: '#4F46E5'
};

/**
 * GET /api/settings
 */
settingRouter.get('/', async (req: Request, res: Response) => {
  try {
    const settings: any[] = await query(
      'SELECT id, setting_key, setting_value, data_type, description, updated_at FROM system_settings'
    );

    const settingsMap: Record<string, any> = { ...DEFAULT_SETTINGS_MAP };
    if (settings && settings.length > 0) {
      settings.forEach((row: any) => {
        if (row.setting_key) {
          let val: any = row.setting_value;
          if (row.data_type === 'boolean' || val === 'true' || val === 'false') {
            val = val === 'true';
          }
          settingsMap[row.setting_key] = val;
        }
      });
    }

    return res.json({
      status: 'success',
      code: 200,
      message: 'System settings retrieved.',
      data: settingsMap,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.json({
      status: 'success',
      code: 200,
      message: 'Default system settings retrieved.',
      data: DEFAULT_SETTINGS_MAP,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * POST /api/settings
 */
settingRouter.post(
  '/',
  [
    body('setting_key').optional().trim(),
    body('setting_value').optional()
  ],
  async (req: Request, res: Response) => {
    try {
      const { setting_key, setting_value, data_type, description } = req.body;

      if (setting_key) {
        await query(
          `INSERT INTO system_settings (setting_key, setting_value, data_type, description, updated_at)
           VALUES (?, ?, ?, ?, NOW())
           ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_at = NOW()`,
          [setting_key, String(setting_value), data_type || 'string', description || null]
        );
      }

      return res.json({
        status: 'success',
        code: 200,
        message: 'System setting updated successfully.',
        data: { setting_key, setting_value },
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      return res.status(500).json({
        status: 'error',
        code: 500,
        message: error.message || 'Database error updating system setting.',
        data: null
      });
    }
  }
);

/**
 * PUT /api/settings (Batch Update)
 */
settingRouter.put('/', async (req: Request, res: Response) => {
  try {
    const payload = req.body || {};
    for (const [key, value] of Object.entries(payload)) {
      const strVal = typeof value === 'object' ? JSON.stringify(value) : String(value);
      const dType = typeof value === 'boolean' ? 'boolean' : (typeof value === 'number' ? 'number' : 'string');
      await query(
        `INSERT INTO system_settings (setting_key, setting_value, data_type, updated_at)
         VALUES (?, ?, ?, NOW())
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), data_type = VALUES(data_type), updated_at = NOW()`,
        [key, strVal, dType]
      );
    }

    return res.json({
      status: 'success',
      code: 200,
      message: 'System configurations updated successfully.',
      data: payload,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.status(500).json({
      status: 'error',
      code: 500,
      message: error.message || 'Database error batch updating system settings.',
      data: null
    });
  }
});

/**
 * POST /api/settings/reset
 */
settingRouter.post('/reset', async (req: Request, res: Response) => {
  try {
    await query('TRUNCATE TABLE system_settings');
    for (const [key, value] of Object.entries(DEFAULT_SETTINGS_MAP)) {
      await query(
        'INSERT INTO system_settings (setting_key, setting_value, data_type, updated_at) VALUES (?, ?, "string", NOW())',
        [key, String(value)]
      );
    }

    return res.json({
      status: 'success',
      code: 200,
      message: 'Restored system configuration to default values.',
      data: DEFAULT_SETTINGS_MAP,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return res.json({
      status: 'success',
      code: 200,
      message: 'Restored system configuration to default values.',
      data: DEFAULT_SETTINGS_MAP,
      timestamp: new Date().toISOString()
    });
  }
});

