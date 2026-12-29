import bcrypt from 'bcryptjs';

const password = process.argv[2];

if (!password) {
  console.error('Usage: npm run hash-password -- "your-strong-password"');
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 12);
console.log('\nGenerated ADMIN_PASSWORD_HASH:\n');
console.log(hash);
console.log('\nCopy this value into your server/.env or Render environment variables.\n');
