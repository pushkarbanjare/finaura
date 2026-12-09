import Redis from "ioredis";

let redisClient: Redis | null = null;

export function getRedisClient() {
    if (!redisClient) {
        redisClient = new Redis({
            host: process.env.REDIS_HOST,
            port: Number(process.env.REDIS_PORT),
            password: process.env.REDIS_PASSWORD,
            maxRetriesPerRequest: 2,
        });

        redisClient.on("error", (err) => {
            console.error("Redis connection error:", err);
        });
    }
    return redisClient;
}