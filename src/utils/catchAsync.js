/**
 * Wraps an async Express handler so rejected promises are forwarded to next(),
 * removing the need for try/catch boilerplate in every controller.
 */
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = catchAsync;
