// encode-password.js
const args = process.argv.slice(2);
if (args.length === 0) {
    console.log('Please provide your password as an argument. Usage: node encode-password.js "YourPassword"');
} else {
    console.log('Use this encoded password in your connection string:');
    console.log(encodeURIComponent(args[0]));
}
