/**
 * Minimal leveled logger. In a larger production deployment this would be swapped
 * for winston/pino with structured JSON output and log shipping, but the interface
 * (info/warn/error/debug) would stay the same so no call sites would need to change.
 */
const { env } = require('../config/env');

const timestamp = () => new Date().toISOString();

const logger = {
  info: (...args) => console.log(`[INFO] ${timestamp()} -`, ...args),
  warn: (...args) => console.warn(`[WARN] ${timestamp()} -`, ...args),
  error: (...args) => console.error(`[ERROR] ${timestamp()} -`, ...args),
  debug: (...args) => {
    if (env.LOG_LEVEL === 'debug') console.debug(`[DEBUG] ${timestamp()} -`, ...args);
  },
};

module.exports = logger;
