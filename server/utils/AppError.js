// An error that carries an HTTP status code, so the central error handler
// can turn it into the right response.
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

module.exports = AppError;