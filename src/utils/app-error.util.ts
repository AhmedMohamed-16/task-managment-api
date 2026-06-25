export class AppError extends Error {
  public statusCode: number;
  public status: 'fail' | 'error';
  public isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    // إذا كان الكود يبدأ بـ 4 (مثل 404) تكون الحالة fail، غير ذلك تكون error (مثل 500)
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true; // نعم، هذا خطأ متوقع منا وليس انهياراً في السيرفر

    Error.captureStackTrace(this, this.constructor);
  }
}