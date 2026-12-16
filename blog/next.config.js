const { withContentlayer } = require('next-contentlayer')

/** @type {import('next').NextConfig} */
const nextConfig = {
	output: 'export',
	transpilePackages: ['@site/design'],
	reactStrictMode: true, swcMinify: false
}

module.exports = withContentlayer(nextConfig)
