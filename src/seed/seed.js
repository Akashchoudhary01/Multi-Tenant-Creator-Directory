require('dotenv').config();
const { connectDB, disconnectDB } = require('../config/db');
const Agency = require('../models/Agency');
const User = require('../models/User');
const Creator = require('../models/Creator');
const logger = require('../utils/logger');

/**
 * Populates the database with two tenants, a handful of users across all three
 * roles, and a small creator roster - including one creator shared between two
 * agencies (with different private notes each) to make tenant isolation easy
 * to demonstrate manually via curl/Postman.
 *
 * Run with: npm run seed
 */
const run = async () => {
  await connectDB();

  logger.info('Clearing existing collections...');
  await Promise.all([Agency.deleteMany({}), User.deleteMany({}), Creator.deleteMany({})]);

  logger.info('Seeding agencies...');
  const [acme, globex] = await Agency.create([
    { name: 'Acme Talent', plan: 'free' },
    { name: 'Globex Media', plan: 'pro' },
  ]);

  logger.info('Seeding users...');
  const [acmeOwner, acmeAdmin, acmeMember, globexOwner] = await User.create([
    { name: 'Alice Owner', email: 'alice@acme.test', role: 'owner', agency: acme._id },
    { name: 'Aaron Admin', email: 'aaron@acme.test', role: 'admin', agency: acme._id },
    { name: 'Mia Member', email: 'mia@acme.test', role: 'member', agency: acme._id },
    { name: 'Gary Owner', email: 'gary@globex.test', role: 'owner', agency: globex._id },
  ]);

  logger.info('Seeding creators...');
  const creators = await Creator.create([
    {
      name: 'Nova Reyes',
      platform: 'instagram',
      handle: '@novareyes',
      category: 'fashion',
      followersCount: 120000,
      bio: 'Fashion & lifestyle creator.',
      agencyLinks: [{ agency: acme._id, notes: 'Great engagement rate, exclusive to Acme.', addedBy: acmeOwner._id }],
    },
    {
      // Linked to BOTH agencies, each with completely different private notes -
      // this is the scenario tenantIsolation.test.js exercises directly.
      name: 'Kenji Sato',
      platform: 'youtube',
      handle: '@kenjisato',
      category: 'tech',
      followersCount: 450000,
      bio: 'Tech reviews and tutorials.',
      agencyLinks: [
        { agency: acme._id, notes: 'Booked for the Q3 campaign.', addedBy: acmeAdmin._id },
        { agency: globex._id, notes: 'Interested in gaming partnerships.', addedBy: globexOwner._id },
      ],
    },
    {
      name: 'Priya Nair',
      platform: 'tiktok',
      handle: '@priyanair',
      category: 'comedy',
      followersCount: 890000,
      bio: 'Sketch comedy and trends.',
      agencyLinks: [{ agency: globex._id, notes: 'High conversion for youth brands.', addedBy: globexOwner._id }],
    },
  ]);

  logger.info('Seed complete. Use these X-User-Id header values to test the API:');
  logger.info(`  Acme Talent (free plan) owner  -> ${acmeOwner._id}`);
  logger.info(`  Acme Talent (free plan) admin  -> ${acmeAdmin._id}`);
  logger.info(`  Acme Talent (free plan) member -> ${acmeMember._id}`);
  logger.info(`  Globex Media (pro plan) owner  -> ${globexOwner._id}`);
  logger.info(`Seeded ${creators.length} creators (one shared across both agencies).`);

  await disconnectDB();
  process.exit(0);
};

run().catch((err) => {
  logger.error('Seeding failed:', err);
  process.exit(1);
});
