const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const compression = require('compression');

const routes = require('./routes');
const { errorConverter, errorHandler } = require('./middleware/errorHandler.middleware');
const notFound = require('./middleware/notFound.middleware');
const { env } = require('./config/env');

/**
 * Express app factory. Exported separately from server.js so Supertest can
 * import and exercise it directly, without binding to a real network port.
 */
const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(compression());

if (env.NODE_ENV !== 'test') {
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

app.get('/health', (req, res) => res.status(200).json({ success: true, status: 'ok' }));

app.use('/api/v1', routes);

app.use(notFound);
app.use(errorConverter);
app.use(errorHandler);

module.exports = app;
