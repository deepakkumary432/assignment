const { Pool } = require('pg');
// const dotenv = require('dotenv')
// dotenv.config()

const pool = new Pool({
  user: process.env.dbusername,
  host: process.env.host,
  database: process.env.database,
  password: process.env.password,
  port: process.env.postgres_port,
});

const getUser = async (email) => {
    try{
        const query = `SELECT * FROM users WHERE email = $1`;
        const values = [email];
        const result = await pool.query(query, values);
        return result.rows[0];
    } catch (error) {
        console.error('Error fetching user:', error);
        throw new Error('Error fetching user'); 
    }
}

const createUser = async (name, email, password) => {
    try {
        const query = `INSERT INTO users (name, email, password, isverified) VALUES ($1, $2, $3, $4) RETURNING *`;
        const values = [name, email, password, false];
        const result = await pool.query(query, values);
        return result.rows[0];
    } catch (error) {
        console.error('Error creating user:', error);
        throw new Error('Error creating user'); 
    }
}

const verifyUser = async (email) => {
    try {
        const query = `UPDATE users SET isverified = $1 WHERE email = $2 RETURNING *`;
        const values = [true, email];
        const result = await pool.query(query, values);
        return result.rows[0];
    } catch (error) {
        console.error('Error verifying user:', error);
        throw new Error('Error verifying user'); 
    }

}

module.exports = {
    getUser,
    createUser,
    verifyUser
}