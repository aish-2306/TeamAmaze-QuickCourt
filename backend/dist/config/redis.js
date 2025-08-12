"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectRedis = connectRedis;
exports.getRedisClient = getRedisClient;
exports.disconnectRedis = disconnectRedis;
exports.setCache = setCache;
exports.getCache = getCache;
exports.deleteCache = deleteCache;
exports.clearCachePattern = clearCachePattern;
const redis_1 = require("redis");
let redisClient;
async function connectRedis() {
    try {
        redisClient = (0, redis_1.createClient)({
            url: process.env['REDIS_URL'] || 'redis://localhost:6379',
        });
        redisClient.on('error', (err) => {
            console.error('Redis Client Error:', err);
        });
        redisClient.on('connect', () => {
            console.log('✅ Redis connected successfully');
        });
        await redisClient.connect();
    }
    catch (error) {
        console.error('❌ Redis connection failed:', error);
        throw error;
    }
}
function getRedisClient() {
    if (!redisClient) {
        throw new Error('Redis client not initialized. Call connectRedis() first.');
    }
    return redisClient;
}
async function disconnectRedis() {
    try {
        if (redisClient) {
            await redisClient.quit();
            console.log('✅ Redis connection closed');
        }
    }
    catch (error) {
        console.error('❌ Error closing Redis connection:', error);
    }
}
async function setCache(key, value, ttlSeconds = 3600) {
    const client = getRedisClient();
    await client.setEx(key, ttlSeconds, JSON.stringify(value));
}
async function getCache(key) {
    const client = getRedisClient();
    const value = await client.get(key);
    return value ? JSON.parse(value) : null;
}
async function deleteCache(key) {
    const client = getRedisClient();
    await client.del(key);
}
async function clearCachePattern(pattern) {
    const client = getRedisClient();
    const keys = await client.keys(pattern);
    if (keys.length > 0) {
        await client.del(keys);
    }
}
//# sourceMappingURL=redis.js.map