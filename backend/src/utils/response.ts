import { Response } from 'express';
import { ApiResponse, PaginationMeta } from '../types';
import { HTTP_STATUS } from '../constants';

export const sendSuccess = <T>(
  res: Response,
  data: T,
  message: string,
  statusCode: number = HTTP_STATUS.OK,
  meta?: PaginationMeta | Record<string, unknown>,
): Response => {
  const response: ApiResponse<T> = { success: true, message, data };
  if (meta) response.meta = meta;
  return res.status(statusCode).json(response);
};

export const sendCreated = <T>(
  res: Response,
  data: T,
  message: string,
): Response => sendSuccess(res, data, message, HTTP_STATUS.CREATED);

export const sendError = (
  res: Response,
  message: string,
  statusCode = HTTP_STATUS.INTERNAL_ERROR,
  errors?: { field: string; message: string }[],
): Response => {
  const response: ApiResponse = { success: false, message };
  if (errors) response.errors = errors;
  return res.status(statusCode).json(response);
};

export const buildPaginationMeta = (
  total: number,
  page: number,
  limit: number,
): PaginationMeta => {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};
