import { Request, Response, NextFunction } from 'express';
import logger from '@utils/logger.util';
import { AppError } from '@src/utils/app-error.util';

export const errorHandler = (
  err: AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // 🟢 في مرحلة التطوير: نريد كل التفاصيل الممكنة لإصلاح المشكلة
  if (process.env.NODE_ENV === 'development') {
    return res.status(err.statusCode).json({
      status: err.status,
      error: err,
      message: err.message,
      stack: err.stack
    });
  }

  // 🟢 في مرحلة الإنتاج (السيرفر الحي): لا نريد تسريب تفاصيل الكود
  if (process.env.NODE_ENV === 'production') {
    // إذا كان خطأ متوقعاً قمنا بإنشائه عبر AppError
    if (err.isOperational) {
      return res.status(err.statusCode).json({
        status: err.status,
        message: err.message
      });
    } 
    
    // إذا كان خطأ غير متوقع من قاعدة البيانات أو كود خاطئ (مثل Sequelize)
    logger.error('Unexpected Error ||', err);
    return res.status(500).json({
      status: 'error',
      message: 'Something went wrong!'
    });
  }
};