const mysql = require('mysql2/promise');
const config = require('./index');

let pool = null;

const createPool = () => {
  if (!pool) {
    pool = mysql.createPool({
      host: config.db.host,
      port: config.db.port,
      user: config.db.user,
      password: config.db.password,
      database: config.db.database,
      waitForConnections: config.db.waitForConnections,
      connectionLimit: config.db.connectionLimit,
      queueLimit: config.db.queueLimit
    });
  }
  return pool;
};

const query = async (sql, params = []) => {
  const pool = createPool();
  const [results] = await pool.execute(sql, params);
  return results;
};

const getConnection = async () => {
  const pool = createPool();
  return await pool.getConnection();
};

module.exports = {
  createPool,
  query,
  getConnection
};
