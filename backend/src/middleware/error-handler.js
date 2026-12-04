export function errorHandler(error, _request, response, next) {
  if (response.headersSent) {
    return next(error);
  }

  let statusCode = Number(error.statusCode || error.status) || 500;
  if (error.code === '23505') statusCode = 409;
  if (error.code === '23503') statusCode = 409;
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) statusCode = 400;
  const isServerError = statusCode >= 500;
  const publicMessage = error.code === '23505'
    ? 'A record with these details already exists'
    : error.code === '23503'
      ? 'This record is still referenced by other records'
      : error.message;

  if (isServerError) {
    console.error(error);
  }

  response.status(statusCode).json({
    error: isServerError ? 'Internal server error' : publicMessage
  });
}
