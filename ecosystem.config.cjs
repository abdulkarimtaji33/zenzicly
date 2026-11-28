module.exports = { apps: [
  { name: 'zenzicly-api', cwd: '/var/www/zenzicly/api', script: 'dist/main.js', max_memory_restart: '300M', time: true },
  { name: 'zenzicly-web', cwd: '/var/www/zenzicly/web', script: 'server.js', max_memory_restart: '350M', time: true,
    env: { PORT: 4830, HOSTNAME: '127.0.0.1', INTERNAL_API: 'http://127.0.0.1:4820/api', INTERNAL_API_ORIGIN: 'http://127.0.0.1:4820', PUBLIC_URL: 'https://zenzicly.com' } },
] };
