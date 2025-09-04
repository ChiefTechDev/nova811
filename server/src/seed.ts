// server/src/seed.ts
import 'dotenv/config';
import mongoose from 'mongoose';
import * as bcrypt from 'bcryptjs';

// Define a minimal plain Mongoose schema (no Nest decorators involved)
const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, required: true, enum: ['admin', 'contractor'], default: 'contractor' },
    organization: { type: String, trim: true }
  },
  { timestamps: true }
);

async function main() {
  const uri = process.env.MONGO_URI!;
  const conn = await mongoose.connect(uri);

  const User = conn.model('User', userSchema);

  const users = [
    { email: 'admin@nova811.test', password: 'admin123', role: 'admin', organization: 'HQ' },
    { email: 'contractor@nova811.test', password: 'contractor123', role: 'contractor', organization: 'ACME Drilling' }
  ];

  for (const u of users) {
    const exists = await User.findOne({ email: u.email });
    if (exists) {
      console.log(`User exists: ${u.email}`);
      continue;
    }
    const passwordHash = await bcrypt.hash(u.password, 10);
    await User.create({ email: u.email, passwordHash, role: u.role, organization: u.organization });
    console.log(`Seeded user: ${u.email} (${u.role})`);
  }

  await conn.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
