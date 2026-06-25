import { Sequelize } from 'sequelize';
import logger from '@utils/logger.util';

const {
  NODE_ENV,
  DATABASE_URL,
  DB_HOST,
  DB_PORT,
  DB_NAME,
  DB_USER,
  DB_PASSWORD,
  DB_LOGGING
} = process.env;

const isProduction = NODE_ENV === 'production';

// Fail-fast: لو الإعدادات الأساسية ناقصة، نوقف التطبيق فورًا بـ رسالة واضحة
// بدل ما نسيب Sequelize يرمي error غامض بعدين عند أول query
function assertConfig(): void {
  if (DATABASE_URL) return;

  const missing = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'].filter(
    (key) => !process.env[key]
  );

  if (missing.length > 0) {
    throw new Error(
      `Missing required DB env vars: ${missing.join(', ')}. ` +
        'Set DATABASE_URL or provide all individual DB_* variables.'
    );
  }
}

assertConfig();

// لوج الـ SQL queries بيتسجل عن طريق الـ logger بتاعنا (Winston/Pino)
// مش console.log، عشان يتجمع مع باقي اللوجز بنفس الـ format/transport
// ومُعطّل في production إلا لو طلبته بصريح (DB_LOGGING=true) — لتقليل النويز ولأسباب أمنية (SQL قد يحتوي بيانات حساسة)
const logging =
  !isProduction || DB_LOGGING === 'true'
    ? (sql: string) => logger.debug(sql)
    : false;

const pool = {
  max: 10,
  min: 0,
  acquire: 30000, // أقصى وقت انتظار للحصول على connection من الـ pool (ms)
  idle: 10000 // أقصى وقت idle قبل ما الـ connection يتقفل (ms)
};

// أي Postgres مُدار (Render / Supabase / Railway / Heroku) بيطلب SSL في production
// rejectUnauthorized: false هنا لأن معظم الموفرين دول بيستخدموا self-signed certs على مستوى الـ proxy
// لو عندك CA certificate رسمي من الموفر، الأفضل تستخدمه بدل ما تعطّل التحقق خالص
const dialectOptions = isProduction
  ? {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    }
  : {};

export const sequelize = DATABASE_URL
  ? new Sequelize(DATABASE_URL, {
      dialect: 'postgres',
      dialectOptions,
      logging,
      pool
    })
  : new Sequelize({
      dialect: 'postgres',
      host: DB_HOST,
      port: DB_PORT ? parseInt(DB_PORT, 10) : 5432,
      database: DB_NAME,
      username: DB_USER,
      password: DB_PASSWORD,
      dialectOptions,
      logging,
      pool
    });