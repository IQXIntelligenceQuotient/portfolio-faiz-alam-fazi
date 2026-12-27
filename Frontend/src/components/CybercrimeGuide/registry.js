import guide from './guide.json';
import { initialPost } from '../../utils/ssgData.js';
import { siteMeta } from '../../Data/siteMeta.js';

export const guidePath = '/blogs/' + guide.slug;
export const assetRoot = '/guides/cybercrime/';
export const draftPreview = import.meta.env.GUIDE_PREVIEW;
export const report = 'https://complaint.nccia.gov.pk/';
export const minutes = Math.ceil(import.meta.env.GUIDE_WORDS / 220);
export const profile = '/about-faiz-alam-faizi';

export function guidePost(posts) {
  if (draftPreview) return { ...guide, status: 'draft', interactive: true };
  const row = posts ? posts.find((p) => p.slug === guide.slug) : initialPost(guide.slug);
  if (!guide.approved || row?.status !== 'published' || !row.published_at) return null;
  return {
    ...guide,
    interactive: true,
    id: row.id,
    status: row.status,
    published_at: row.published_at,
    updated_at: row.updated_at,
    excerpt: row.excerpt || guide.excerpt,
    seo_title: row.seo_title || guide.seo_title,
    meta_description: row.meta_description || guide.meta_description,
  };
}

export function isGuide(path) {
  return path.replace(/\/$/, '') === guidePath && Boolean(guidePost());
}

export function displayDate(value) {
  return new Date(value).toLocaleDateString('en-GB', {
    timeZone: 'Asia/Karachi',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function consult(topic = 'cybercrime') {
  return (
    siteMeta.whatsappUrl +
    '?text=' +
    encodeURIComponent(
      'Hello Faiz Alam Faizi, I would like to arrange a confidential consultation about ' + topic + '.',
    )
  );
}
