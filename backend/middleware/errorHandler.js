import AppError from '../utils/AppError.js';

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
	error = new AppError(`Resource not found with id of ${err.value}`, 404);
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
	error = new AppError('Duplicate field value entered', 400);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
	const messages = Object.values(err.errors).map(e => e.message);
	error = new AppError(messages.join(', '), 400);
  }

  res.status(error.statusCode || 500).json({
	success: false,
	error: error.message || 'Server Error',
  });
};

export default errorHandler;
