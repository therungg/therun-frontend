/** @type {import('next').NextConfig} */
const nextConfig = {
    cacheComponents: true,
    partialPrefetching: false,
    // The admin API-reference page reads docs/openapi/*.yaml at request time;
    // keep those bundled into the server trace.
    outputFileTracingIncludes: {
        '/admin/api-docs': ['./docs/openapi/**/*'],
    },
    typescript: {
        ignoreBuildErrors: true,
    },
    reactCompiler: true,
    experimental: {
        serverActions: {
            bodySizeLimit: '25mb',
        },
    },
    reactStrictMode: true,
    images: {
        // No Vercel image optimization — every transformation is billed and
        // the sources (Twitch avatars, IGDB covers) are already CDN-sized.
        // next/image renders a plain <img> with the original URL.
        unoptimized: true,
    },
    async headers() {
        return [
            {
                source: '/:path*',
                headers: [
                    { key: 'tdm-reservation', value: '1' },
                    {
                        key: 'tdm-policy',
                        value: 'https://therun.gg/terms#scraping-and-ai',
                    },
                ],
            },
            {
                source: '/:dir(lightmode)?/:file(favicon-16x16.png|favicon-32x32.png|favicon.ico)',
                headers: [
                    {
                        key: 'Cache-Control',
                        value: 'public, max-age=2592000',
                    },
                ],
            },
        ];
    },
    async redirects() {
        return [
            {
                source: '/change-appearance',
                destination: '/settings/appearance',
                permanent: false,
            },
            {
                source: '/livesplit',
                destination: '/settings/livesplit',
                permanent: false,
            },
            {
                source: '/upload-key',
                destination: '/settings/livesplit',
                permanent: false,
            },
            {
                source: '/stories/manage',
                destination: '/settings/story-mode',
                permanent: false,
            },
            {
                source: '/games-v2/:path*',
                destination: '/games/:path*',
                permanent: true,
            },
            {
                source: '/game/:path*',
                destination: '/games/:path*',
                permanent: true,
            },
        ];
    },
};

module.exports = nextConfig;
