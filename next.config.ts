/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: __dirname,
  },
  allowedDevOrigins: [
    'localhost',
    '127.0.0.1',
    '192.168.0.29',
    '172.20.10.6',
    '172.29.89.243',
    '192.168.1.70',
    '192.168.0.41', // Ton IP réseau actuelle
  ],
};

module.exports = nextConfig;