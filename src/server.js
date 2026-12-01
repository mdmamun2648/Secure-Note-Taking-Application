require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');

const { MONGODB_URI, JWT_SECRET, PORT = 3000 } = process.env;
if (!MONGODB_URI || !JWT_SECRET) {
  console.error('MONGODB_URI and JWT_SECRET must be set (see .env.example)');
  process.exit(1);
}

(async () => {
  await mongoose.connect(MONGODB_URI);
  // Make sure the schema.index() definitions exist in the database
  await mongoose.syncIndexes();
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
