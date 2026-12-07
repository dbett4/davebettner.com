import { githubUrl, linkedinUrl } from './site-links';
export const siteUrl = 'https://davebettner.com';
export const profileHeadline = 'Enterprise Solutions Architect & Applied AI Builder';
export const siteTitle = `Dave Bettner | ${profileHeadline}`;
export const siteDescription = 'Dave Bettner is an Enterprise Solutions Architect and Applied AI Builder with 10+ years in financial reporting, enterprise integrations, and customer delivery.';
export const identitySeoLead = siteDescription;
export const personSchema = {
 '@type': 'Person',
 '@id': siteUrl + '/#person',
 name: 'Dave Bettner',
 givenName: 'Dave',
 familyName: 'Bettner',
 url: siteUrl,
 image: [siteUrl + '/images/dave-bettner-headshot-square.webp', siteUrl + '/images/dave-bettner-headshot-portrait-640.webp', siteUrl + '/images/dave-bettner-profile-social.jpg'],
 description: siteDescription,
 jobTitle: profileHeadline,
 homeLocation: { '@type': 'Place', name: 'Des Moines, Iowa' },
 knowsAbout: ['Enterprise solutions architecture', 'Solutions engineering', 'Deployment strategy', 'Applied AI delivery', 'Financial reporting', 'API integration', 'SSO', 'ERP integration', 'Python', 'Model Context Protocol', 'AI evaluation'],
 sameAs: [linkedinUrl, githubUrl],
};
export const websiteSchema = {
 '@type': 'WebSite',
 '@id': siteUrl + '/#website',
 name: 'Dave Bettner',
 url: siteUrl + '/',
 inLanguage: 'en-US',
 publisher: { '@id': siteUrl + '/#person' },
};

export function createPageSchema({ title, description, url, isProfile = false }: {
 title: string; description: string; url: string; isProfile?: boolean;
}) {
 return {
  '@type': isProfile ? 'ProfilePage' : 'WebPage',
  '@id': url + '#webpage',
  name: title, description, url, inLanguage: 'en-US',
  isPartOf: { '@id': siteUrl + '/#website' },
  ...(isProfile ? { mainEntity: { '@id': siteUrl + '/#person' } } : { about: { '@id': siteUrl + '/#person' } }),
 };
}
export const nonIndexPathPrefixes = ['/mockups'];
export function isIndexablePath(pathname: string): boolean {
 if (pathname.replace(/\/$/, '') === '/lab/accounting-acceptance') return false;
 return !pathname.startsWith('/404') && !nonIndexPathPrefixes.some(prefix => pathname.startsWith(prefix));
}
