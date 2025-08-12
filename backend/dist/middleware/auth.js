"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requirePlayerOrOwner = exports.requireOwnerOrAdmin = exports.requireAdmin = exports.requireOwner = exports.requireRole = exports.authenticateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const database_1 = require("../config/database");
const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1];
        if (!token) {
            res.status(401).json({
                error: 'Access token required',
                message: 'Please provide a valid authentication token'
            });
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(token, process.env['JWT_SECRET']);
        const user = await database_1.prisma.user.findUnique({
            where: { id: decoded.id },
            select: { id: true, email: true, role: true, isVerified: true }
        });
        if (!user) {
            res.status(401).json({
                error: 'Invalid token',
                message: 'User no longer exists'
            });
            return;
        }
        if (!user.isVerified) {
            res.status(403).json({
                error: 'Account not verified',
                message: 'Please verify your email address before accessing this resource'
            });
            return;
        }
        req.user = user;
        next();
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            res.status(403).json({
                error: 'Invalid token',
                message: 'Token is invalid or expired'
            });
            return;
        }
        res.status(500).json({
            error: 'Authentication error',
            message: 'An error occurred during authentication'
        });
        return;
    }
};
exports.authenticateToken = authenticateToken;
const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                error: 'Authentication required',
                message: 'Please log in to access this resource'
            });
            return;
        }
        if (!roles.includes(req.user.role)) {
            res.status(403).json({
                error: 'Insufficient permissions',
                message: 'You do not have permission to access this resource'
            });
            return;
        }
        next();
    };
};
exports.requireRole = requireRole;
const requireOwner = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({
                error: 'Authentication required',
                message: 'Please log in to access this resource'
            });
            return;
        }
        if (req.user.role === 'ADMIN') {
            next();
            return;
        }
        if (req.user.role !== 'OWNER') {
            res.status(403).json({
                error: 'Owner access required',
                message: 'Only venue owners can access this resource'
            });
            return;
        }
        if (req.params['venueId']) {
            const venue = await database_1.prisma.venue.findUnique({
                where: { id: req.params['venueId'] },
                select: { ownerId: true }
            });
            if (!venue) {
                res.status(404).json({
                    error: 'Venue not found',
                    message: 'The specified venue does not exist'
                });
                return;
            }
            if (venue.ownerId !== req.user.id) {
                res.status(403).json({
                    error: 'Access denied',
                    message: 'You can only manage your own venues'
                });
                return;
            }
        }
        next();
    }
    catch (error) {
        res.status(500).json({
            error: 'Authorization error',
            message: 'An error occurred during authorization'
        });
        return;
    }
};
exports.requireOwner = requireOwner;
exports.requireAdmin = (0, exports.requireRole)(['ADMIN']);
exports.requireOwnerOrAdmin = (0, exports.requireRole)(['OWNER', 'ADMIN']);
exports.requirePlayerOrOwner = (0, exports.requireRole)(['PLAYER', 'OWNER']);
//# sourceMappingURL=auth.js.map