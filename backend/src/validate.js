import { badRequest } from './errors.js';

export function parse(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({ field: i.path.join('.') || '_', message: i.message }));
    throw badRequest('Проверьте поля формы', details);
  }
  return result.data;
}
