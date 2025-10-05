import { createClient } from 'redis';

const client = createClient({
  url: 'redis://127.0.0.1:6379' // Local Redis connection
});

client.on('error', (err) => console.error('❌ Redis Error:', err));

async function connectRedis() {
  await client.connect();
  console.log('✅ Connected to Redis');
}

// Add a new user
async function addUser(id, name, email) {
  const key = `user:${id}`;
  await client.hSet(key, { name, email });
  console.log(`👤 Added user: ${name} (${email})`);
}

// Get one user
async function getUser(id) {
  const key = `user:${id}`;
  const user = await client.hGetAll(key);
  console.log(`📋 User ${id}:`, user);
  return user;
}

// Get all users
async function getAllUsers() {
  const keys = await client.keys('user:*');
  const users = [];
  for (const key of keys) {
    const user = await client.hGetAll(key);
    users.push({ id: key.split(':')[1], ...user });
  }

  console.log('📦 All users:', users);
  return users;
}

// Delete all users (cleanup)
async function clearUsers() {
  const keys = await client.keys('user:*');
  if (keys.length > 0) {
    await client.del(keys);
    console.log(`🗑️ Cleared ${keys.length} users`);
  } else {
    console.log('🧹 No users to clear');
  }
}

async function main() {
  await connectRedis();
  await clearUsers();

  // Add a few users
  await addUser(1, 'Alice', 'alice@example.com');
  await addUser(2, 'Bob', 'bob@example.com');
  await addUser(3, 'Charlie', 'charlie@example.com');

  // Get single user
  await getUser(2);

  // Get all users
  await getAllUsers();

  await client.disconnect();
  console.log('🔌 Disconnected from Redis');
}

main().catch(console.error);
