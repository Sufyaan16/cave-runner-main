import { Handler } from '@netlify/functions';
import mysql from 'mysql2/promise';

import bcrypt from 'bcryptjs';
import jsonwebtoken from 'jsonwebtoken';

const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }
  if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
    return {
      statusCode: 500,
      body: JSON.stringify({ message: 'Server auth configuration is missing' }),
    };
  }

  if (!event.body) {
    return { statusCode: 400, body: JSON.stringify({ message: 'Missing request body' }) };
  }

  const params = JSON.parse(event.body);
  const {
    username, password, country, characters,
  }: any = params;
  if (!username || username.length < 3) {
    return {
      statusCode: 400, body: 'your username is too short',
    };
  }

  if (!password || password.length < 5) {
    return {
      statusCode: 400, body: 'Your password is too short',
    };
  }

  if (!country) {
    return {
      statusCode: 400, body: 'Please select a valid country',
    };
  }
  let connection: mysql.Connection | null = null;

  try {
    connection = await mysql.createConnection(process.env.DATABASE_URL);

    const [userExists]:any = await connection.execute(
      'SELECT * FROM players WHERE username = ?',
      [username.toLowerCase()],
    );
    if (userExists.length) {
      return {
        statusCode: 409, body: JSON.stringify({ message: 'User already exists!' }),
      };
    }
    const encryptedPassword = bcrypt.hashSync(password, 10);
    const [createdUser] : any = await connection.execute(
      'INSERT INTO players( username, password, country, characters) VALUES (?, ?, ?, ?)',
      [username.toLowerCase(), encryptedPassword, country, characters],
    );
    const token = jsonwebtoken.sign(
      {
        id: createdUser.insertId,
        username,
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 730,
      },
      process.env.JWT_SECRET,
    );
    return {
      statusCode: 200, body: JSON.stringify({ token }),
    };
  } catch (error) {
    return { statusCode: 500, body: JSON.stringify({ error: 'Failed fetching data' }) };
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

// eslint-disable-next-line import/prefer-default-export
export { handler };
