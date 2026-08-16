import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = parseInt(process.env.DB_PORT || '3306', 10);
const dbName = process.env.DB_NAME || 'cbc_topper_lms';
const dbUser = process.env.DB_USER || 'root';
const dbPassword = process.env.DB_PASSWORD || '';

if (!process.env.DB_HOST || !process.env.DB_USER) {
  console.warn('⚠️ [Database Config Warning]: Database environment variables are missing from process.env');
}

// Create MySQL connection pool using parameterized driver
export const pool = mysql.createPool({
  host: dbHost,
  port: dbPort,
  database: dbName,
  user: dbUser,
  password: dbPassword,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000
});

/**
 * Helper function to execute SQL queries using prepared statements.
 */
export async function query<T = any>(sql: string, params: any[] = []): Promise<T> {
  try {
    const [rows] = await pool.execute(sql, params);
    return rows as T;
  } catch (err: any) {
    console.error(`[MySQL Database Query Error]: ${err.message}`);
    throw err;
  }
}

/**
 * Tests the MySQL connection and logs database status.
 */
export async function testConnection(): Promise<boolean> {
  try {
    const connection = await pool.getConnection();
    console.log(`✅ [MySQL DB]: Connected successfully to ${dbName} at ${dbHost}:${dbPort}`);
    connection.release();
    return true;
  } catch (err: any) {
    console.warn(`⚠️ [MySQL DB Connection Warning]: Could not establish connection to ${dbHost}:${dbPort} (${err.message}). Make sure local MySQL Server 8.0 is running.`);
    return false;
  }
}
