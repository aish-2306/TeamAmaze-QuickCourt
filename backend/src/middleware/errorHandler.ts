import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';

export interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

export const errorHandler = (
  error: AppError | ZodError | Prisma.PrismaClientKnownRequestError,
  req: Request,
  _res: Response,
  _next: NextFunction
) => {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let details: any = null;

  // Handle Zod validation errors
  if (error instanceof ZodError) {
    statusCode = 400;
    message = 'Validation Error';
    details = error.errors.map((err: any) => ({
      field: err.path.join('.'),
      message: err.message,
      code: err.code
    }));
  }
  // Handle Prisma errors
  else if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        statusCode = 409;
        message = 'Duplicate Entry';
        details = `A record with this ${error.meta?.['target']} already exists`;
        break;
      case 'P2025':
        statusCode = 404;
        message = 'Record Not Found';
        details = 'The requested record could not be found';
        break;
      case 'P2003':
        statusCode = 400;
        message = 'Foreign Key Constraint';
        details = 'Referenced record does not exist';
        break;
      default:
        statusCode = 400;
        message = 'Database Error';
        details = error.message;
    }
  }
  // Handle custom AppErrors
  else if (error.statusCode) {
    statusCode = error.statusCode;
    message = error.message;
  }
  // Handle other known errors
  else if (error.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid Token';
  } else if (error.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token Expired';
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID Format';
  }

  // Log error in development
  if (process.env['NODE_ENV'] === 'development') {
    console.error('Error Details:', {
      message: error.message,
      stack: error.stack,
      url: req.url,
      method: req.method,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user?.id
    });
  }

  // Send error response
  _res.status(statusCode).json({
    error: {
      message,
      statusCode,
      timestamp: new Date().toISOString(),
      path: req.url,
      method: req.method,
      ...(details && { details }),
      ...(process.env['NODE_ENV'] === 'development' && { stack: error.stack })
    }
  });
};

// Custom error class for operational errors
export class OperationalError extends Error implements AppError {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

// Utility function to create operational errors
export const createError = (message: string, statusCode: number = 500) => {
  return new OperationalError(message, statusCode);
};

// Async error wrapper for route handlers
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}; 