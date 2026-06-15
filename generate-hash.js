require('dotenv').config();
const bcrypt = require('bcrypt');

async function generateHash(password) {
    const saltRounds = 12;
    try {
        const hash = await bcrypt.hash(password, saltRounds);
        console.log('\n========================================');
        console.log('Generated Hash for "' + password + '":');
        console.log(hash);
        console.log('========================================\n');
        console.log('Copy this hash into your server.js users array:');
        console.log('passwordHash: \'' + hash + '\'');
    } catch (error) {
        console.error('Error generating hash:', error);
    }
}

// call the function
generateHash('mypassword');