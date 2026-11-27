import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Learnify', short_name: 'Learnify', description: 'Turn your notes into a calm, focused learning feed.',
    start_url: '/library', display: 'standalone', background_color: '#F6F4FF', theme_color: '#001258',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
