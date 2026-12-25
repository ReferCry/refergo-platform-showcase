import type { APIRoute } from 'astro';
import { SITE_CONFIG } from '@/data/site';

const STATIC_ROUTES = [
  '/',
  '/privacidad/',
  '/terminos/',
];

export const GET: APIRoute = () => {
  const lastMod = new Date().toISOString().split('T')[0];
  const urls = STATIC_ROUTES.map((route) => {
    const loc = new URL(route, SITE_CONFIG.siteUrl).toString();
    const priority = route === '/' ? '1.0' : '0.4';
    return [
      '  <url>',
      `    <loc>${loc}</loc>`,
      `    <lastmod>${lastMod}</lastmod>`,
      `    <priority>${priority}</priority>`,
      '  </url>',
    ].join('\n');
  }).join('\n');

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    '</urlset>',
  ].join('\n');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
