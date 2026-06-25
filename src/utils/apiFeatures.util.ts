import { Order } from 'sequelize';

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  order?: 'asc' | 'desc';
}

export function buildPagination(query: PaginationQuery) {
  const page = query.page && query.page > 0 ? query.page : 1;
  const limit = query.limit && query.limit > 0 ? Math.min(query.limit, 100) : 10;
  return { page, limit, offset: (page - 1) * limit };
}

// مهم: sortBy لازم يكون whitelist، مش يتمرر زي ما هو لـ Sequelize —
// عشان منمنعش حد يفرض ترتيب على عمود مش متوقع أو يستغل اسم عمود غير موجود
export function buildSort(
  query: PaginationQuery,
  opts: { allowedSortFields: string[]; defaultSortField?: string }
): Order {
  const sortBy = query.sortBy && opts.allowedSortFields.includes(query.sortBy)
    ? query.sortBy
    : opts.defaultSortField ?? 'createdAt';
  return [[sortBy, query.order === 'asc' ? 'ASC' : 'DESC']];
}

export function buildMeta(totalItems: number, page: number, limit: number) {
  return { page, limit, totalItems, totalPages: Math.ceil(totalItems / limit) };
}