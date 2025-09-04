/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    // Proxy API requests to Nest server so we can use same-origin headers locally
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:4000/:path*'
      }
    ];
  }
};
export default nextConfig;
