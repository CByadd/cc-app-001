import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Vijos Creations | Luxury Handmade Jewellery',
    short_name: 'Vijos Creations',
    description: 'Where Elegance Meets Heritage. Premium handcrafted jewellery with natural stones, gold, and diamonds.',
    start_url: '/',
    display: 'standalone',
    background_color: '#FEFDF9',
    theme_color: '#D8A452',
    icons: [
      { src: '/favicon.ico', sizes: 'any', type: 'image/x-icon' },
    ],
  };
}
