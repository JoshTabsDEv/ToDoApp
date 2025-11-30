// Script to create admin user with hashed password
const bcrypt = require('bcryptjs');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('Enter admin username (default: admin): ', (username) => {
  const adminUsername = username || 'admin';
  
  rl.question('Enter admin password: ', (password) => {
    if (!password) {
      console.log('Password is required!');
      rl.close();
      return;
    }
    
    const hash = bcrypt.hashSync(password, 10);
    
    console.log('\n=== Admin User Created ===');
    console.log('Username:', adminUsername);
    console.log('Password Hash:', hash);
    console.log('\nSQL to insert/update user:');
    console.log(`INSERT INTO users (username, password_hash, role) VALUES ('${adminUsername}', '${hash}', 'admin')`);
    console.log('ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash);');
    console.log('\nOr update existing admin:');
    console.log(`UPDATE users SET password_hash = '${hash}' WHERE username = '${adminUsername}';`);
    
    rl.close();
  });
});

