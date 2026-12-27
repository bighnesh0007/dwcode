import { type MetadataRoute } from 'next';
import { serverApi } from '@/lib/serverApi';

// The problem list comes from the backend at request time (serverApi uses
// cache: 'no-store'). Without this the build tries to prerender the sitemap,
// the fetch throws Next's dynamic-usage signal, the catch below swallowed it,
// and the static-routes fallback was baked in for good: no problem URLs, ever.
export const dynamic = 'force-dynamic';

const STATIC_ROUTES = [
  '',
  '/problems',
  '/contests',
  '/leaderboard',
  '/playground',
  '/store',
  '/blog',
  '/roadmap',
  '/roadmap/beginner',
  '/roadmap/integration',
  '/roadmap/interviews',
  '/certification',
  '/contribute',
  '/mentors',
  '/jobs',
  '/privacy',
  '/terms',
  '/sign-in',
  '/sign-up',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://dwcode.vercel.app';
  const staticEntries = STATIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 1,
  }));

  try {
    // Public data: never vary the sitemap by visitor.
    const problems = await serverApi<{ slug: string; createdAt?: string }[]>('/api/v1/problems', { asUser: false });
    const problemEntries = problems.map((problem) => ({
      url: `${baseUrl}/problems/${problem.slug}`,
      lastModified: problem.createdAt ? new Date(problem.createdAt) : new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));
    return [...staticEntries, ...problemEntries];
  } catch (error) {
    // API unreachable: still serve every static route.
    console.error('Error generating sitemap:', error);
    return staticEntries;
  }
}
