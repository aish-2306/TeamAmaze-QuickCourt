"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.asyncHandler = exports.createError = exports.OperationalError = exports.errorHandler = void 0;
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
const errorHandler = (error, req, _res, _next) => {
    let statusCode = 500;
    let message = 'Internal Server Error';
    let details = null;
    if (error instanceof zod_1.ZodError) {
        statusCode = 400;
        message = 'Validation Error';
        details = error.errors.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
            code: err.code
        }));
    }
    else if (error instanceof client_1.Prisma.PrismaClientKnownRequestError) {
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
    else if (error.statusCode) {
        statusCode = error.statusCode;
        message = error.message;
    }
    else if (error.name === 'JsonWebTokenError') {
        statusCode = 401;
        message = 'Invalid Token';
    }
    else if (error.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Token Expired';
    }
    else if (error.name === 'CastError') {
        statusCode = 400;
        message = 'Invalid ID Format';
    }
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
exports.errorHandler = errorHandler;
class OperationalError extends Error {
    constructor(message, statusCode = 500) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.OperationalError = OperationalError;
const createError = (message, statusCode = 500) => {
    return new OperationalError(message, statusCode);
};
exports.createError = createError;
const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
exports.asyncHandler = asyncHandler;
//# sourceMappingURL=errorHandler.js.map