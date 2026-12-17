import type { MetadataRoute } from 'next';
import { getAllDocs, getAllSpecs } from '@/lib/content';
import { getAllPosts } from '@/lib/blog';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = [
    '/', '/remote', '/workflows', '/docs', '/specs', '/blog',
    ...(await getAllDocs()).map(({ slug }) => '/docs/' + slug),
    ...(await getAllSpecs()).map(({ slug }) => '/specs/' + slug),
    ...getAllPosts().map(({ slug }) => '/blog/' + slug),
  ];
  return paths.map(path => ({ url: new URL(path, 'https://www.sir.sh').href }));
}
