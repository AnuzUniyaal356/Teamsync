// Add at the top with other requires
const http = require('http');

// Add health check server
const healthServer = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      status: 'healthy', 
      uptime: process.uptime(),
      processed: stats?.messagesProcessed || 0
    }));
  } else {
    res.writeHead(404);
    res.end();
  }
});

healthServer.listen(3000, () => {
  console.log('✅ Health check server running on port 3000');
});

const { Kafka } = require('kafkajs');
const { Pool } = require('pg');
require('dotenv').config();

const kafka = new Kafka({
  clientId: 'message-consumer',
  brokers: [process.env.KAFKA_BROKERS || 'localhost:9092']
});

const consumer = kafka.consumer({ groupId: 'message-persister-group' });

const pgPool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20
});

const run = async () => {
  // Connect to Kafka
  await consumer.connect();
  await consumer.subscribe({ topic: 'chat-messages', fromBeginning: false });
  
  console.log('✅ Kafka consumer connected');
  
  // Create table if not exists
  const client = await pgPool.connect();
  await client.query(`
    CREATE TABLE IF NOT EXISTS messages (
      id VARCHAR(255) PRIMARY KEY,
      type VARCHAR(50),
      sender_id VARCHAR(255),
      channel_id VARCHAR(255),
      recipient_id VARCHAR(255),
      content TEXT,
      created_at TIMESTAMP
    )
  `);
  client.release();
  console.log('✅ Database ready');

  // Process messages
  await consumer.run({
    eachMessage: async ({ message }) => {
      const msg = JSON.parse(message.value.toString());
      console.log(`📨 Received: ${msg.messageId}`);
      
      const client = await pgPool.connect();
      try {
        await client.query(
          `INSERT INTO messages (id, type, sender_id, channel_id, recipient_id, content, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (id) DO NOTHING`,
          [msg.messageId, msg.type, msg.senderId, msg.channelId, msg.recipientId, msg.content, new Date(msg.timestamp)]
        );
        console.log(`✅ Saved: ${msg.messageId}`);
      } catch (err) {
        console.error('❌ Save failed:', err.message);
      } finally {
        client.release();
      }
    }
  });
};

run().catch(console.error);