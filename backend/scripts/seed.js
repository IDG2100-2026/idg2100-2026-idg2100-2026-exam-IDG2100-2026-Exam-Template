require('dotenv').config(); // this will load the .env file so we can connect to mongo

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');
const Match = require('../src/models/Match');
const Tournament = require('../src/models/Tournament');
const Comment = require('../src/models/Comment');

const seed = async () => {
  // this will connect to the database before doing anything
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  // this will delete everything in all collections so we start fresh every time
  await User.deleteMany({});
  await Match.deleteMany({});
  await Tournament.deleteMany({});
  await Comment.deleteMany({});
  console.log('Cleared existing data');

  // this will hash the shared dummy password once and reuse it for all seed users
  // we never store plain text passwords, even in seed data
  const hashedPassword = await bcrypt.hash('password123', 10);

  // this will create 4 users, one admin and three regular users with different elo ratings
  const users = await User.insertMany([
    { username: 'admin',    email: 'admin@test.com',    password: hashedPassword, age: 29, role: 'admin',  eloRating: 1200 },
    { username: 'nicolai',  email: 'nicolai@test.com',  password: hashedPassword, age: 22, eloRating: 1100 },
    { username: 'aliaksei', email: 'aliaksei@test.com', password: hashedPassword, age: 29, eloRating: 1050 },
    { username: 'carlos',   email: 'carlos@test.com',   password: hashedPassword, age: 32, eloRating: 950  },
  ]);
  console.log('Created users');

  // this will destructure the users array so we can use them by name below
  const [admin, nicolai, aliaksei, carlos] = users;

  // this will create two completed matches with scores and winners already set
  const match1 = await Match.create({
    player1: nicolai._id,
    player2: aliaksei._id,
    category: { rounds: 5, rules: 'straights', timeControl: 10 },
    score: { player1: 3, player2: 2 }, // nicolai won 3 rounds, aliaksei won 2
    winnerId: nicolai._id,
    status: 'completed',
  });

  const match2 = await Match.create({
    player1: aliaksei._id,
    player2: carlos._id,
    category: { rounds: 3, rules: 'no-straights', timeControl: 5 },
    score: { player1: 2, player2: 1 }, // aliaksei won 2 rounds, carlos won 1
    winnerId: aliaksei._id,
    status: 'completed',
  });
  console.log('Created matches');

  const tournaments = await Tournament.insertMany([
    {
      title: 'Spring Championship 2026',
      description: 'The first major tournament of the year. Open to all registered players.',
      createdBy: admin._id,
      startDate: new Date('2026-05-01'),
      category: { rounds: 5, rules: 'straights', timeControl: 10 },
      participants: [nicolai._id, aliaksei._id, carlos._id],
      status: 'upcoming',
      trophy: { title: 'Spring Trophy' },
    },
    {
      title: 'Nordic Open 2026',
      description: 'Exclusive to players from the Nordic countries.',
      createdBy: admin._id,
      startDate: new Date('2026-05-15'),
      category: { rounds: 3, rules: 'no-straights', timeControl: 5 },
      participants: [nicolai._id],
      status: 'upcoming',
      trophy: { title: 'Nordic Medal' },
      location: 'Norway, Sweden, Denmark, Finland',
    },
    {
      title: 'Elite Invitational',
      description: 'Only the highest rated players qualify for this prestigious event.',
      createdBy: admin._id,
      startDate: new Date('2026-06-01'),
      category: { rounds: 7, rules: 'straights', timeControl: 15 },
      participants: [nicolai._id, aliaksei._id],
      status: 'upcoming',
      trophy: { title: 'Elite Cup' },
      eloRange: { min: 1000, max: null },
    },
    {
      title: 'Beginners Cup',
      description: 'A friendly tournament for newer players to get some competitive experience.',
      createdBy: admin._id,
      startDate: new Date('2026-06-20'),
      category: { rounds: 3, rules: 'straights', timeControl: 15 },
      participants: [carlos._id],
      status: 'upcoming',
      trophy: { title: 'Beginners Badge' },
      eloRange: { min: null, max: 1050 },
    },
    {
      title: 'Summer Grand Prix',
      description: 'The biggest tournament of the summer season. All players welcome.',
      createdBy: admin._id,
      startDate: new Date('2026-07-10'),
      category: { rounds: 5, rules: 'no-straights', timeControl: 10 },
      participants: [nicolai._id, aliaksei._id, carlos._id],
      status: 'upcoming',
      trophy: { title: 'Grand Prix Trophy' },
    },
  ]);
  console.log('Created tournaments');

  // this will create some comments on the matches and the tournament
  await Comment.insertMany([
    { authorId: nicolai._id,  text: 'Great match!',                 targetType: 'Match',      targetId: match1._id },
    { authorId: aliaksei._id, text: 'Good game everyone',           targetType: 'Match',      targetId: match1._id },
    { authorId: carlos._id,   text: 'Excited for this tournament!', targetType: 'Tournament', targetId: tournaments[0]._id },
  ]);
  console.log('Created comments');

  console.log('Seed complete!');

  // this will close the database connection and exit the script
  await mongoose.disconnect();
  process.exit(0);
};

// this will run the seed function and catch any errors
seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
