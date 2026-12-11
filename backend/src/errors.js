export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const badRequest = (message = 'Некорректный запрос', details) => new AppError(400, 'VALIDATION_ERROR', message, details);
export const unauthorized = (message = 'Требуется авторизация') => new AppError(401, 'UNAUTHORIZED', message);
export const forbidden = (message = 'Недостаточно прав') => new AppError(403, 'FORBIDDEN', message);
export const notFound = (message = 'Не найдено') => new AppError(404, 'NOT_FOUND', message);
export const conflict = (message = 'Конфликт данных') => new AppError(409, 'CONFLICT', message);
