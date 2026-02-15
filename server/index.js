// const { Server } = require('socket.io');
// const { createServer } = require('http');
// const { createAdapter } = require('@socket.io/redis-adapter');
// const { createClient } = require('redis');
// require('dotenv').config();

// const httpServer = createServer();

// // Create Socket.IO server
// const io = new Server(httpServer, {
//   cors: {
//     origin: [
//       process.env.CLIENT_URL || "http://localhost:3000",
//       "http://localhost:3001",
//       "http://localhost:3002"
//     ],
//     methods: ["GET", "POST"],
//     credentials: true
//   },
//   path: "/api/socket/io",
//   transports: ["polling", "websocket"], // Polling first, then upgrade
//   allowEIO3: true
// });

// // Remove this line if it exists:
// // adapter: createAdapter
// // Connect to Redis
// const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
// const pubClient = createClient({ url: redisUrl });
// const subClient = pubClient.duplicate();

// // Track connected users per server (for debugging)
// const connectedUsers = new Set();

// Promise.all([pubClient.connect(), subClient.connect()]).then(() => {
//   console.log('✅ Connected to Redis');
  
//   // Set up Redis adapter for multi-server support
//   io.adapter(createAdapter(pubClient, subClient));
//   console.log('✅ Redis adapter configured');
  
//   // Log when messages cross servers
//   io.of('/').adapter.on('create-room', (room) => {
//     console.log(`📢 Room created: ${room}`);
//   });
  
//   io.of('/').adapter.on('join-room', (room, id) => {
//     console.log(`👥 User ${id} joined room: ${room}`);
//   });
  
//   io.of('/').adapter.on('leave-room', (room, id) => {
//     console.log(`👋 User ${id} left room: ${room}`);
//   });
// });

// // Track server ID for debugging
// const serverId = `server-${Math.random().toString(36).substr(2, 6)}`;
// console.log(`🆔 Server ID: ${serverId}`);

// // Handle client connections
// io.on('connection', (socket) => {
//   console.log(`🔌 [${serverId}] New client: ${socket.id}`);
//   connectedUsers.add(socket.id);
  
//   // Send server ID to client (for debugging)
//   socket.emit('server:info', { serverId, connections: connectedUsers.size });
  
//   // Handle joining channels/rooms
//   socket.on('channel:join', (channelId) => {
//     socket.join(channelId);
//     console.log(`📌 [${serverId}] User ${socket.id} joined channel ${channelId}`);
    
//     // Notify others in channel
//     socket.to(channelId).emit('user:joined', {
//       userId: socket.id,
//       channelId,
//       serverId
//     });
//   });
  
//   // Handle leaving channels
//   socket.on('channel:leave', (channelId) => {
//     socket.leave(channelId);
//     console.log(`🚪 [${serverId}] User ${socket.id} left channel ${channelId}`);
//   });
  
//   // Handle messages (YOUR EXISTING MESSAGE LOGIC GOES HERE)
//   socket.on('message:send', (data) => {
//     console.log(`💬 [${serverId}] Message to ${data.channelId}: ${data.content.substring(0, 20)}...`);
    
//     // Broadcast to channel (Redis automatically sends to other servers)
//     io.to(data.channelId).emit('message:new', {
//       ...data,
//       _serverId: serverId, // Add server ID for debugging
//       _timestamp: Date.now()
//     });
//   });
  
//   // Handle direct messages
//   socket.on('dm:send', (data) => {
//     console.log(`✉️ [${serverId}] DM to ${data.recipientId}`);
    
//     // Send to specific user (if they're on any server, Redis finds them)
//     io.to(data.recipientId).emit('dm:new', {
//       ...data,
//       _serverId: serverId
//     });
//   });
  
//   // Handle disconnection
//   socket.on('disconnect', () => {
//     console.log(`❌ [${serverId}] Client disconnected: ${socket.id}`);
//     connectedUsers.delete(socket.id);
    
//     // Broadcast to all servers that user left
//     io.emit('user:offline', { userId: socket.id });
//   });
  
//   // Handle errors
//   socket.on('error', (error) => {
//     console.error(`🔥 [${serverId}] Socket error:`, error);
//   });
// });

// // Log server stats every 30 seconds
// setInterval(() => {
//   const stats = {
//     serverId,
//     connections: connectedUsers.size,
//     rooms: io.sockets.adapter.rooms.size,
//     timestamp: Date.now()
//   };
//   console.log(`📊 [${serverId}] Stats:`, stats);
  
//   // Broadcast stats to admin channel (optional)
//   io.emit('server:stats', stats);
// }, 30000);

// // Handle process termination
// process.on('SIGTERM', () => {
//   console.log(`🛑 [${serverId}] Shutting down...`);
//   io.close();
//   pubClient.quit();
//   subClient.quit();
//   process.exit(0);
// });

// const PORT = process.env.PORT || 3001;
// httpServer.listen(PORT, () => {
//   console.log(`🚀 [${serverId}] Socket.IO server running on port ${PORT}`);
// });





// const { Server } = require('socket.io');
// const { createServer } = require('http');
// require('dotenv').config();

// const httpServer = createServer();

// const io = new Server(httpServer, {
//   cors: {
//     origin: "http://localhost:3000",
//     methods: ["GET", "POST"],
//     credentials: true
//   },
//   path: "/api/socket/io",
//   transports: ["polling", "websocket"],
//   allowEIO3: true,
//   pingTimeout: 60000,
//   pingInterval: 25000
// });

// const serverId = `server-${Math.random().toString(36).substr(2, 6)}`;

// io.on('connection', (socket) => {
//   console.log(`✅ [${serverId}] Client connected: ${socket.id}`);
//   socket.emit('server:info', { serverId });
  
//   socket.on('disconnect', () => {
//     console.log(`❌ [${serverId}] Client disconnected: ${socket.id}`);
//   });
// });

// const PORT = process.env.PORT || 3001;
// httpServer.listen(PORT, () => {
//   console.log(`🚀 [${serverId}] Server running on port ${PORT}`);
// });

// const { Server } = require('socket.io');
// const http = require('http');

// const httpServer = http.createServer((req, res) => {
//   console.log(`📡 HTTP request: ${req.url}`);
//   if (req.url === '/api/socket/io') {
//     res.writeHead(200, { 'Content-Type': 'text/plain' });
//     res.end('0');
//     return;
//   }
//   res.writeHead(404);
//   res.end();
// });

// const io = new Server(httpServer, {
//   cors: {
//     origin: "http://localhost:3000",
//     methods: ["GET", "POST"]
//   },
//   path: "/api/socket/io"
// });

// const serverId = `server-${Math.random().toString(36).substr(2, 6)}`;

// io.on('connection', (socket) => {
//   console.log(`✅ Client connected: ${socket.id}`);
//   socket.emit('server:info', { serverId });
// });

// const PORT = 3001;
// httpServer.listen(PORT, '0.0.0.0', () => {
//   console.log(`🚀 Server running on http://localhost:${PORT}`);
//   console.log(`📡 Test URL: http://localhost:${PORT}/api/socket/io`);
// });




















// const { Kafka } = require('kafkajs');

// // Kafka producer setup
// const kafka = new Kafka({
//   clientId: `server-${Math.random()}`,
//   brokers: ['localhost:9092']
// });
// const producer = kafka.producer();
// producer.connect().then(() => console.log('✅ Kafka producer connected'));


// const { Server } = require('socket.io');
// const http = require('http');
// const { createAdapter } = require('@socket.io/redis-adapter');
// const { createClient } = require('redis');
// require('dotenv').config();

// // Create HTTP server with explicit request handling
// const httpServer = http.createServer((req, res) => {
//   // Handle preflight OPTIONS requests explicitly
//   if (req.method === 'OPTIONS') {
//     res.writeHead(204, {
//       'Access-Control-Allow-Origin': 'http://localhost:3000',
//       'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
//       'Access-Control-Allow-Headers': 'Content-Type, Authorization',
//       'Access-Control-Allow-Credentials': 'true'
//     });
//     res.end();
//     return;
//   }
  
//   // For all other requests, let Socket.IO handle
//   res.writeHead(200);
//   res.end();
// });

// // Socket.IO server configuration
// const io = new Server(httpServer, {
//   cors: {
//     origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002'],
//     methods: ['GET', 'POST', 'OPTIONS'],
//     credentials: true,
//     allowedHeaders: ['Content-Type', 'Authorization']
//   },
//   path: '/api/socket/io',
//   transports: ['polling', 'websocket'], // Polling first, then upgrade
//   allowEIO3: true,
//   pingTimeout: 60000,
//   pingInterval: 25000,
//   connectTimeout: 30000,
//   maxHttpBufferSize: 1e6 // 1MB max message size
// });

// // Generate unique server ID
// const serverId = `server-${Math.random().toString(36).substr(2, 6)}-${process.pid}`;
// console.log(`🆔 Server ID: ${serverId}`);

// // ============= REDIS ADAPTER SETUP WITH FALLBACK =============
// let redisAdapterEnabled = false;
// const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

// const setupRedis = async () => {
//   try {
//     const pubClient = createClient({ 
//       url: redisUrl,
//       socket: {
//         reconnectStrategy: (retries) => Math.min(retries * 100, 3000),
//         connectTimeout: 10000
//       }
//     });
    
//     const subClient = pubClient.duplicate();
    
//     // Error handlers
//     pubClient.on('error', (err) => {
//       console.error('❌ Redis pubClient error:', err.message);
//     });
    
//     subClient.on('error', (err) => {
//       console.error('❌ Redis subClient error:', err.message);
//     });
    
//     await Promise.all([
//       pubClient.connect(),
//       subClient.connect()
//     ]);
    
//     // Test Redis connection
//     await pubClient.ping();
//     console.log('✅ Redis connection test: PONG');
    
//     // Set up adapter
//     io.adapter(createAdapter(pubClient, subClient));
//     redisAdapterEnabled = true;
//     console.log('✅ Redis adapter connected - Multi-server mode ENABLED');
    
//     // Log when messages cross servers
//     io.of('/').adapter.on('error', (err) => {
//       console.error('❌ Redis adapter error:', err);
//     });
    
//   } catch (err) {
//     console.error('❌ Redis connection failed:', err.message);
//     console.log('⚠️ Falling back to single-server mode');
//     console.log('✅ Multi-server messaging will NOT work across instances');
//     redisAdapterEnabled = false;
//   }
// };

// // Initialize Redis
// setupRedis();

// // ============= CONNECTION TRACKING =============
// const connectedUsers = new Map(); // socketId -> {userId, channels}

// // ============= SOCKET EVENT HANDLERS =============
// io.on('connection', (socket) => {
//   console.log(`✅ [${serverId}] New client: ${socket.id} (Redis: ${redisAdapterEnabled ? 'ON' : 'OFF'})`);
  
//   // Send connection info to client
//   socket.emit('server:info', { 
//     serverId, 
//     redisEnabled: redisAdapterEnabled,
//     timestamp: Date.now()
//   });
  
//   // ============= CHANNEL MANAGEMENT =============
//   socket.on('channel:join', (data, callback) => {
//     try {
//       const { channelId, userId } = data;
      
//       if (!channelId) {
//         callback?.({ error: 'Channel ID required' });
//         return;
//       }
      
//       socket.join(channelId);
      
//       // Track user
//       if (!connectedUsers.has(socket.id)) {
//         connectedUsers.set(socket.id, { userId, channels: new Set() });
//       }
//       connectedUsers.get(socket.id).channels.add(channelId);
      
//       console.log(`📌 [${serverId}] User ${userId || socket.id} joined channel ${channelId}`);
      
//       // Get channel members count
//       io.in(channelId).fetchSockets().then(sockets => {
//         const memberCount = sockets.length;
//         io.to(channelId).emit('channel:members:count', { 
//           channelId, 
//           count: memberCount,
//           serverId 
//         });
//       });
      
//       callback?.({ success: true, channelId, serverId });
      
//     } catch (error) {
//       console.error('Error joining channel:', error);
//       callback?.({ error: error.message });
//     }
//   });
  
//   socket.on('channel:leave', (data, callback) => {
//     try {
//       const { channelId, userId } = data;
      
//       socket.leave(channelId);
      
//       // Update tracking
//       if (connectedUsers.has(socket.id)) {
//         connectedUsers.get(socket.id).channels.delete(channelId);
//       }
      
//       console.log(`🚪 [${serverId}] User ${userId || socket.id} left channel ${channelId}`);
      
//       callback?.({ success: true });
      
//     } catch (error) {
//       console.error('Error leaving channel:', error);
//       callback?.({ error: error.message });
//     }
//   });
  
//   // ============= MESSAGE HANDLING =============
//   socket.on('message:send', async (data, callback) => {
//   try {
//     const messageData = {
//       messageId: `msg_${Date.now()}`,
//       channelId: data.channelId,
//       senderId: data.senderId,
//       content: data.content,
//       type: 'channel',
//       timestamp: Date.now()
//     };
    
//     // 1. Send to Kafka
//     await producer.send({
//       topic: 'chat-messages',
//       messages: [{ value: JSON.stringify(messageData) }]
//     });
    
//     // 2. Broadcast to channel
//     io.to(data.channelId).emit('message:new', messageData);
    
//     callback({ success: true, messageId: messageData.messageId });
//   } catch (error) {
//     callback({ error: error.message });
//   }
// });
  
//   socket.on('dm:send', (data, callback) => {
//     try {
//       const { recipientId, content, senderId, messageId } = data;
      
//       if (!recipientId || !content) {
//         callback?.({ error: 'Missing required fields' });
//         return;
//       }
      
//       const messageData = {
//         messageId: messageId || `dm_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
//         type: 'direct',
//         recipientId,
//         senderId,
//         content,
//         serverId,
//         timestamp: Date.now()
//       };
      
//       console.log(`✉️ [${serverId}] DM to ${recipientId}: ${content.substring(0, 30)}...`);
      
//       // Send to specific user (Redis finds them across servers if enabled)
//       io.to(recipientId).emit('dm:new', messageData);
      
//       callback?.({ success: true, messageId: messageData.messageId });
      
//     } catch (error) {
//       console.error('Error sending DM:', error);
//       callback?.({ error: error.message });
//     }
//   });
  
//   // ============= TYPING INDICATORS =============
//   socket.on('typing:start', (data) => {
//     const { channelId, userId } = data;
//     socket.to(channelId).emit('typing:start', { channelId, userId });
//   });
  
//   socket.on('typing:stop', (data) => {
//     const { channelId, userId } = data;
//     socket.to(channelId).emit('typing:stop', { channelId, userId });
//   });
  
//   // ============= PRESENCE =============
//   socket.on('presence:update', (data) => {
//     const { status, userId } = data;
//     // Broadcast to all connected clients
//     io.emit('presence:changed', { userId, status, serverId });
//   });
  
//   // ============= DISCONNECTION =============
//   socket.on('disconnect', (reason) => {
//     console.log(`❌ [${serverId}] Client disconnected: ${socket.id}, reason: ${reason}`);
    
//     // Get user's channels before cleanup
//     const userData = connectedUsers.get(socket.id);
    
//     if (userData) {
//       // Notify channels that user left
//       userData.channels.forEach(channelId => {
//         io.to(channelId).emit('user:left', { 
//           userId: userData.userId || socket.id,
//           channelId,
//           serverId 
//         });
//       });
      
//       connectedUsers.delete(socket.id);
//     }
    
//     // Broadcast offline status
//     io.emit('presence:changed', { 
//       userId: userData?.userId || socket.id, 
//       status: 'offline',
//       serverId 
//     });
//   });
  
//   // ============= ERROR HANDLING =============
//   socket.on('error', (error) => {
//     console.error(`🔥 [${serverId}] Socket error:`, error);
//   });
// });

// // ============= SERVER STATS =============
// setInterval(() => {
//   const stats = {
//     serverId,
//     connections: io.engine.clientsCount,
//     rooms: io.sockets.adapter.rooms.size,
//     redisEnabled: redisAdapterEnabled,
//     memory: process.memoryUsage(),
//     uptime: process.uptime()
//   };
//   console.log(`📊 [${serverId}] Stats:`, stats);
  
//   // Emit to admin channel (if needed)
//   io.emit('server:stats', stats);
// }, 30000);

// // ============= GRACEFUL SHUTDOWN =============
// process.on('SIGTERM', () => {
//   console.log(`🛑 [${serverId}] Shutting down...`);
//   io.close();
//   process.exit(0);
// });

// process.on('SIGINT', () => {
//   console.log(`🛑 [${serverId}] Shutting down...`);
//   io.close();
//   process.exit(0);
// });

// // ============= START SERVER =============
// const PORT = process.env.PORT || 3001;
// httpServer.listen(PORT, '0.0.0.0', () => {
//   console.log(`🚀 [${serverId}] Server running on port ${PORT}`);
//   console.log(`📡 WebSocket endpoint: ws://localhost:${PORT}/api/socket/io`);
//   console.log(`🔗 CORS enabled for: http://localhost:3000`);
//   console.log(`📦 Redis: ${redisAdapterEnabled ? 'CONNECTED' : 'DISCONNECTED (fallback mode)'}`);
// });





const { Server } = require('socket.io');
const http = require('http');
const { createAdapter } = require('@socket.io/redis-adapter');
const { createClient } = require('redis');
const { Kafka } = require('kafkajs');
require('dotenv').config();

// ============= HELPER FUNCTIONS =============
const maskRedisUrl = (url) => {
  if (!url) return 'none';
  return url.replace(/rediss?:\/\/[^:]+:[^@]*@/, 'redis://***:***@');
};

// ============= HTTP SERVER WITH HEALTH CHECK =============
const httpServer = http.createServer((req, res) => {
  // Handle preflight OPTIONS requests
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': 'http://localhost:3000',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Credentials': 'true'
    });
    res.end();
    return;
  }

  // Health check endpoint
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      status: 'healthy', 
      serverId,
      connections: io?.engine?.clientsCount || 0,
      uptime: process.uptime(),
      timestamp: Date.now()
    }));
    return;
  }
});

// ============= SOCKET.IO SERVER CONFIG =============
const io = new Server(httpServer, {
  cors: {
    origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002'],
    methods: ['GET', 'POST', 'OPTIONS'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization']
  },
  path: '/api/socket/io',
  transports: ['polling', 'websocket'],
  allowEIO3: true,
  pingTimeout: 60000,
  pingInterval: 25000,
  connectTimeout: 30000,
  maxHttpBufferSize: 1e6
});

// ============= SERVER ID =============
const serverId = process.env.SERVER_ID || `server-${Math.random().toString(36).substr(2, 6)}-${process.pid}`;
console.log(`🆔 Server ID: ${serverId}`);

// ============= KAFKA PRODUCER SETUP =============
let kafkaProducer = null;
let kafkaConnected = false;

const setupKafka = async () => {
  try {
    const kafka = new Kafka({
      clientId: process.env.KAFKA_CLIENT_ID || `chat-producer-${serverId}`,
      brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
      retry: {
        initialRetryTime: 100,
        retries: 8,
        maxRetryTime: 30000
      }
    });

    kafkaProducer = kafka.producer({
      allowAutoTopicCreation: true,
      transactionTimeout: 30000
    });

    await kafkaProducer.connect();
    kafkaConnected = true;
    console.log('✅ Kafka producer connected');

    // Create topic if not exists
    const admin = kafka.admin();
    await admin.connect();
    const topics = await admin.listTopics();
    if (!topics.includes(process.env.KAFKA_TOPIC || 'chat-messages')) {
      await admin.createTopics({
        topics: [{ 
          topic: process.env.KAFKA_TOPIC || 'chat-messages',
          numPartitions: 3,
          replicationFactor: 1
        }]
      });
      console.log(`📁 Created Kafka topic: ${process.env.KAFKA_TOPIC || 'chat-messages'}`);
    }
    await admin.disconnect();

  } catch (err) {
    console.error('❌ Kafka connection failed:', err.message);
    console.log('⚠️ Continuing without Kafka (messages will not be persisted)');
    kafkaConnected = false;
  }
};

// Initialize Kafka
setupKafka();

// ============= REDIS CONNECTION WITH UPSTASH SSL SUPPORT =============
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const isTls = redisUrl.startsWith('rediss://');

console.log(`🔌 Connecting to Redis: ${maskRedisUrl(redisUrl)}`);

// Create Redis clients with proper SSL config for Upstash
const pubClient = createClient({ 
  url: redisUrl,
  socket: {
    tls: isTls,
    rejectUnauthorized: false,
    connectTimeout: 10000,
    keepAlive: 3000
  },
  pingInterval: 4000,
  commandsQueueMaxLength: 1000
});

const subClient = pubClient.duplicate();

// Redis error handlers
pubClient.on('error', (err) => {
  console.error('❌ Redis pubClient error:', err.message);
});

subClient.on('error', (err) => {
  console.error('❌ Redis subClient error:', err.message);
});

pubClient.on('connect', () => {
  console.log('🔄 Redis pubClient connecting...');
});

subClient.on('connect', () => {
  console.log('🔄 Redis subClient connecting...');
});

pubClient.on('ready', () => {
  console.log('✅ Redis pubClient ready');
});

subClient.on('ready', () => {
  console.log('✅ Redis subClient ready');
});

pubClient.on('end', () => {
  console.log('❌ Redis pubClient connection closed');
});

subClient.on('end', () => {
  console.log('❌ Redis subClient connection closed');
});

// Connect to Redis with retry logic
const connectRedis = async (retries = 5) => {
  for (let i = 0; i < retries; i++) {
    try {
      await Promise.all([
        pubClient.connect(),
        subClient.connect()
      ]);
      
      // Test connection with ping
      await pubClient.ping();
      console.log('✅ Redis connection test: PONG');
      
      // Set up adapter
      io.adapter(createAdapter(pubClient, subClient));
      console.log('✅ Redis adapter connected - Multi-server mode ENABLED');
      
      // Log Redis info
      const info = await pubClient.info('server');
      const versionMatch = info.match(/redis_version:(.*)/);
      if (versionMatch) {
        console.log(`📦 Redis version: ${versionMatch[1].trim()}`);
      }
      
      return true;
    } catch (err) {
      console.error(`❌ Redis connection attempt ${i + 1}/${retries} failed:`, err.message);
      
      // Close clients if they're partially connected
      try {
        if (pubClient.isOpen) await pubClient.quit();
        if (subClient.isOpen) await subClient.quit();
      } catch (e) {
        // Ignore close errors
      }
      
      if (i < retries - 1) {
        const delay = 2000 * (i + 1);
        console.log(`⏳ Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  console.log('⚠️ Falling back to single-server mode (Redis disconnected)');
  return false;
};

// Initialize Redis
connectRedis();

// ============= CONNECTION TRACKING =============
const connectedUsers = new Map();

// ============= SOCKET EVENT HANDLERS =============
io.on('connection', (socket) => {
  console.log(`✅ [${serverId}] New client: ${socket.id} (Redis: ${pubClient.isReady ? 'ON' : 'OFF'}, Kafka: ${kafkaConnected ? 'ON' : 'OFF'})`);
  
  // Send connection info to client
  socket.emit('server:info', { 
    serverId, 
    redisEnabled: pubClient.isReady,
    kafkaEnabled: kafkaConnected,
    timestamp: Date.now()
  });

  // ============= CHANNEL MANAGEMENT =============
  socket.on('channel:join', (data, callback) => {
    try {
      const { channelId, userId } = data;
      
      if (!channelId) {
        callback?.({ error: 'Channel ID required' });
        return;
      }
      
      socket.join(channelId);
      
      // Track user
      if (!connectedUsers.has(socket.id)) {
        connectedUsers.set(socket.id, { userId, channels: new Set() });
      }
      connectedUsers.get(socket.id).channels.add(channelId);
      
      // Store in Redis if connected
      if (pubClient.isReady) {
        pubClient.sAdd(`channel:${channelId}:members`, userId || socket.id).catch(console.error);
      }
      
      console.log(`📌 [${serverId}] User ${userId || socket.id} joined channel ${channelId}`);
      
      // Get channel members count
      io.in(channelId).fetchSockets().then(sockets => {
        const memberCount = sockets.length;
        io.to(channelId).emit('channel:members:count', { 
          channelId, 
          count: memberCount,
          serverId 
        });
      });
      
      callback?.({ success: true, channelId, serverId });
      
    } catch (error) {
      console.error('Error joining channel:', error);
      callback?.({ error: error.message });
    }
  });

  socket.on('channel:leave', (data, callback) => {
    try {
      const { channelId, userId } = data;
      
      socket.leave(channelId);
      
      // Update tracking
      if (connectedUsers.has(socket.id)) {
        connectedUsers.get(socket.id).channels.delete(channelId);
      }
      
      // Remove from Redis
      if (pubClient.isReady) {
        pubClient.sRem(`channel:${channelId}:members`, userId || socket.id).catch(console.error);
      }
      
      console.log(`🚪 [${serverId}] User ${userId || socket.id} left channel ${channelId}`);
      
      callback?.({ success: true });
      
    } catch (error) {
      console.error('Error leaving channel:', error);
      callback?.({ error: error.message });
    }
  });

  // ============= MESSAGE HANDLING =============
  socket.on('message:send', async (data, callback) => {
    try {
      const { channelId, content, senderId, messageId, type = 'channel' } = data;
      
      if (!channelId || !content) {
        callback?.({ error: 'Missing required fields' });
        return;
      }
      
      const messageData = {
        messageId: messageId || `msg_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        type,
        channelId,
        senderId,
        content,
        serverId,
        timestamp: Date.now()
      };
      
      console.log(`💬 [${serverId}] Message to ${channelId}: ${content.substring(0, 30)}...`);
      
      // Send to Kafka for persistence if connected
      let kafkaResult = null;
      if (kafkaConnected && kafkaProducer) {
        try {
          kafkaResult = await kafkaProducer.send({
            topic: process.env.KAFKA_TOPIC || 'chat-messages',
            messages: [{
              key: channelId,
              value: JSON.stringify(messageData),
              headers: {
                'source': serverId,
                'type': 'channel'
              }
            }]
          });
        } catch (kafkaError) {
          console.error('❌ Kafka send failed:', kafkaError.message);
        }
      }
      
      // Broadcast to channel (Redis handles cross-server)
      io.to(channelId).emit('message:new', {
        ...messageData,
        _persisted: !!kafkaResult
      });
      
      // Send acknowledgment
      callback?.({ 
        success: true, 
        messageId: messageData.messageId,
        serverId,
        timestamp: messageData.timestamp,
        persisted: !!kafkaResult
      });
      
    } catch (error) {
      console.error('Error sending message:', error);
      callback?.({ error: error.message });
    }
  });

  socket.on('dm:send', async (data, callback) => {
    try {
      const { recipientId, content, senderId, messageId } = data;
      
      if (!recipientId || !content) {
        callback?.({ error: 'Missing required fields' });
        return;
      }
      
      const messageData = {
        messageId: messageId || `dm_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        type: 'direct',
        recipientId,
        senderId,
        content,
        serverId,
        timestamp: Date.now()
      };
      
      console.log(`✉️ [${serverId}] DM to ${recipientId}: ${content.substring(0, 30)}...`);
      
      // Send to Kafka
      if (kafkaConnected && kafkaProducer) {
        try {
          await kafkaProducer.send({
            topic: process.env.KAFKA_TOPIC || 'chat-messages',
            messages: [{
              key: recipientId,
              value: JSON.stringify(messageData),
              headers: {
                'source': serverId,
                'type': 'direct'
              }
            }]
          });
        } catch (kafkaError) {
          console.error('❌ Kafka send failed:', kafkaError.message);
        }
      }
      
      // Send to specific user (Redis finds them across servers)
      io.to(recipientId).emit('dm:new', messageData);
      
      callback?.({ success: true, messageId: messageData.messageId });
      
    } catch (error) {
      console.error('Error sending DM:', error);
      callback?.({ error: error.message });
    }
  });

  // ============= TYPING INDICATORS =============
  socket.on('typing:start', (data) => {
    const { channelId, userId } = data;
    socket.to(channelId).emit('typing:start', { channelId, userId, serverId });
  });

  socket.on('typing:stop', (data) => {
    const { channelId, userId } = data;
    socket.to(channelId).emit('typing:stop', { channelId, userId, serverId });
  });

  // ============= PRESENCE =============
  socket.on('presence:update', (data) => {
    const { status, userId } = data;
    
    // Store in Redis
    if (pubClient.isReady) {
      pubClient.set(`presence:${userId}`, status, { EX: 60 }).catch(console.error);
    }
    
    // Broadcast to all connected clients
    io.emit('presence:changed', { userId, status, serverId });
  });

  // ============= DISCONNECTION =============
  socket.on('disconnect', async (reason) => {
    console.log(`❌ [${serverId}] Client disconnected: ${socket.id}, reason: ${reason}`);
    
    // Get user's channels before cleanup
    const userData = connectedUsers.get(socket.id);
    
    if (userData) {
      // Remove from Redis channels
      if (pubClient.isReady) {
        for (const channelId of userData.channels) {
          await pubClient.sRem(`channel:${channelId}:members`, userData.userId || socket.id).catch(console.error);
        }
      }
      
      // Notify channels that user left
      userData.channels.forEach(channelId => {
        io.to(channelId).emit('user:left', { 
          userId: userData.userId || socket.id,
          channelId,
          serverId 
        });
      });
      
      connectedUsers.delete(socket.id);
    }
    
    // Broadcast offline status
    io.emit('presence:changed', { 
      userId: userData?.userId || socket.id, 
      status: 'offline',
      serverId 
    });
  });

  // ============= ERROR HANDLING =============
  socket.on('error', (error) => {
    console.error(`🔥 [${serverId}] Socket error:`, error);
  });
});

// ============= SERVER STATS =============
setInterval(() => {
  const stats = {
    serverId,
    connections: io?.engine?.clientsCount || 0,
    rooms: io?.sockets?.adapter?.rooms?.size || 0,
    redisConnected: pubClient?.isReady || false,
    kafkaConnected,
    memory: process.memoryUsage(),
    uptime: process.uptime()
  };
  console.log(`📊 [${serverId}] Stats:`, stats);
  
  // Emit to admin channel
  io.emit('server:stats', stats);
}, 30000);

// ============= GRACEFUL SHUTDOWN =============
const gracefulShutdown = async () => {
  console.log(`🛑 [${serverId}] Shutting down gracefully...`);
  
  // Notify all clients
  io.emit('server:shutdown', { 
    message: 'Server is restarting, please reconnect',
    timestamp: Date.now()
  });
  
  // Wait for clients to acknowledge
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Close Redis connections
  try {
    if (pubClient.isReady) await pubClient.quit();
    if (subClient.isReady) await subClient.quit();
    console.log('✅ Redis connections closed');
  } catch (err) {
    console.error('Error closing Redis:', err.message);
  }
  
  // Close Kafka connection
  try {
    if (kafkaProducer) await kafkaProducer.disconnect();
    console.log('✅ Kafka producer disconnected');
  } catch (err) {
    console.error('Error closing Kafka:', err.message);
  }
  
  // Close Socket.IO server
  io.close(() => {
    console.log('✅ Socket.IO server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// ============= START SERVER =============
const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 [${serverId}] Server running on port ${PORT}`);
  console.log(`📡 WebSocket endpoint: ws://localhost:${PORT}/api/socket/io`);
  console.log(`🔗 CORS enabled for: http://localhost:3000`);
  console.log(`📦 Redis: ${redisUrl ? 'CONFIGURED' : 'NOT CONFIGURED'}`);
  console.log(`📨 Kafka: ${process.env.KAFKA_BROKERS || 'NOT CONFIGURED'}`);
});