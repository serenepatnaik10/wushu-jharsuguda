import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { DEFAULT_ROLES } from '../config/permissions.js';
import Role from '../models/Role.js';
import User from '../models/User.js';
import { MIN_PASSWORD_LENGTH } from '../shared/validators/authSchemas.js';

// Creates the real initial Platform Admin. Email and password are asked at
// runtime (password input is hidden in interactive terminals) and are never
// written to source code or logs; only the bcrypt hash is stored. The
// minimum length is the shared general policy (10); the separate 12-character
// rule applies only to the demo seed password.

let readerStarted = false;
let currentLine = '';
let echoInput = true;
const queuedLines = [];
const lineWaiters = [];

function deliverLine(line) {
  if (lineWaiters.length > 0) lineWaiters.shift()(line);
  else queuedLines.push(line);
}

function startReader() {
  if (readerStarted) return;
  readerStarted = true;
  if (process.stdin.isTTY) process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.on('data', (chunk) => {
    const text = chunk.toString();
    // Only echo single-character keystrokes; pasted multi-line chunks stay hidden.
    const echoThisChunk = process.stdin.isTTY && echoInput && text.length === 1;
    for (const ch of text) {
      if (ch === '\u0003') {
        if (process.stdin.isTTY) process.stdin.setRawMode(false);
        process.stdout.write('\n');
        process.exit(130);
      }
      if (ch === '\r' || ch === '\n') {
        const line = currentLine;
        currentLine = '';
        if (process.stdin.isTTY) process.stdout.write('\n');
        deliverLine(line);
      } else if (ch === '\u007f' || ch === '\b') {
        if (currentLine.length > 0) {
          currentLine = currentLine.slice(0, -1);
          if (echoThisChunk) process.stdout.write('\b \b');
        }
      } else if (ch >= ' ') {
        currentLine += ch;
        if (echoThisChunk) process.stdout.write(ch);
      }
    }
  });
}

function promptValue(question, { hidden = false } = {}) {
  process.stdout.write(question);
  echoInput = !hidden;
  startReader();
  return new Promise((resolve) => {
    if (queuedLines.length > 0) {
      resolve(queuedLines.shift());
      return;
    }
    lineWaiters.push((line) => resolve(line));
  });
}

async function main() {
  const email = (await promptValue('Platform Admin email: ')).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('A valid email address is required.');
  }

  const password = await promptValue(`Platform Admin password (minimum ${MIN_PASSWORD_LENGTH} characters): `, { hidden: true });
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
  }
  const confirmation = await promptValue('Repeat password: ', { hidden: true });
  if (confirmation !== password) {
    throw new Error('Passwords do not match.');
  }

  await connectDB(env.mongodbUri);
  try {
    const platformRoleSpec = DEFAULT_ROLES.find((role) => role.isPlatformScope);
    let role = (await Role.findOne({ name: platformRoleSpec.name, isPlatformScope: true }).lean()) || (await Role.findOne({ isPlatformScope: true }).lean());
    if (!role) {
      role = await Role.create({
        name: platformRoleSpec.name,
        description: platformRoleSpec.description,
        isPlatformScope: true,
        isSystem: true,
        permissions: [...platformRoleSpec.permissions],
        associationId: null,
      });
    }

    const existing = await User.findOne({ email }).lean();
    if (existing) {
      throw new Error(`An account with email ${email} already exists. Refusing to overwrite it; sign in and change the password from the admin panel instead.`);
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({
      name: 'Platform Administrator',
      email,
      passwordHash,
      roleId: role._id,
      associationId: null,
      isActive: true,
    });
    console.log(`Platform Admin account created for ${email}.`);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
  process.exit(0);
}

main().catch((err) => {
  console.error(`Failed to create Platform Admin: ${err.message}`);
  process.exit(1);
});
