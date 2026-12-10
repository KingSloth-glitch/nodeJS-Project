import { createClient } from 'redis';

const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
});

redisClient.on('error', (err) => {
  console.error('Redis Client Error', err);
});

export async function connectRedis() {
  try {
    await redisClient.connect();
    console.log('Redis ansluten');
  } catch (error) {
    console.error('Fel vid anslutning till Redis:', error);
    process.exit(1);
  }
}

export default redisClient;
