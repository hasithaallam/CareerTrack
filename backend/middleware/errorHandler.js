
import AppError from '../utils/AppError.js';

const errorHandler = (err, req, res, next) => {
  let error = err;

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    error = new AppError(
      `Resource not found with id of ${err.value}`,
      404
    );
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];

    error = new AppError(
      field
        ? `Duplicate value entered for ${field}`
        : 'Duplicate field value entered',
      400
    );
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(
      (item) => item.message
    );

    error = new AppError(messages.join(', '), 400);
  }

  const statusCode = error.statusCode || 500;

  const message =
    statusCode >= 500
      ? 'Internal Server Error'
      : error.message || 'Something went wrong';

  res.status(statusCode).json({
    success: false,
    error: {
      message,
      statusCode,
    },
  });
};

export default errorHandler;
