// db.js

// 🔐 Replace with your Neo4j Aura credentials
const URI = 'neo4j+s://7b6831b4.databases.neo4j.io';
const USER = '7b6831b4';
const PASSWORD = 'NriHE-jmZQi4QCBhzFfeIOgmyscYk2WfkcLS8NW3Ufk';

// Create driver
const driver = neo4j.driver(URI, neo4j.auth.basic(USER, PASSWORD));

// Test connection
async function initConnection() {
    try {
        const serverInfo = await driver.getServerInfo();
        console.log('✅ Connected to Neo4j Aura!', serverInfo);
    } catch (err) {
        console.error('❌ Connection failed!', err);
    }
}

initConnection();