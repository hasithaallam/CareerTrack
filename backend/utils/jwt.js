import jwt from 'jsonwebtoken';
import config from '../config/env.js';

const generateToken = (userId) => {
  return jwt.sign({ userId }, config.jwtSecret, {
	expiresIn: '7d',
  });
};

const verifyToken = (token) => {
  return jwt.verify(token, config.jwtSecret);
};

export { generateToken, verifyToken };
