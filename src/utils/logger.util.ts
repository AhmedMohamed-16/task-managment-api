import { createLogger, format, transports } from 'winston';

// تعريف نوع البيانات القادمة للدالة لحل مشكلة الـ Implicit any
interface LogInfo {
  timestamp?: string;
  level: string;
  message: string;
  stack?: string;
}

const logger = createLogger({
  level: process.env.NODE_ENV === 'development' ? 'debug' : 'info',
  format: format.combine(
    format.timestamp({ format: 'DD-MM-YYYY HH:mm:ss' }),
    format.errors({ stack: true }),
    format.printf((info) => {
      // عمل Destructuring آمن بعد تعريف النوع
      const { timestamp, level, message, stack } = info as LogInfo;
      return stack 
        ? `${timestamp} | [${level.toUpperCase()}] | ${message} \nStack: ${stack}`
        : `${timestamp} | [${level.toUpperCase()}] | ${message}`;
    })
  ),
  transports: [
    new transports.Console(),
    new transports.File({ filename: 'logs/error.log', level: 'error' }),
    new transports.File({ filename: 'logs/combined.log' })
  ]
});

export default logger;