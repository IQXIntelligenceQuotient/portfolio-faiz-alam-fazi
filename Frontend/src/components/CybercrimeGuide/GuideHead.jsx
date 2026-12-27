import SEOHead from '../seo/SEOHead.jsx';
import { siteMeta } from '../../Data/siteMeta.js';
import { assetRoot, draftPreview, guidePath, minutes, profile } from './registry.js';
import chapters from './data/chapters.json';
import faq from './data/faq.json';
import support from './data/support.json';

const topics = [
  'Cybercrime Law',
  'Technology Law',
  'Digital Rights',
  'Electronic Evidence',
  'Online Financial Fraud',
  'Cybercrime Defence',
  'Corporate Cyber Compliance',
  'Artificial Intelligence Law',
  'Call Centre Compliance',
];
const origin = siteMeta.siteUrl;
const url = origin + guidePath;
const social = origin + assetRoot + 'social.jpg';
const ref = (name) => ({
  '@id': (['person', 'website', 'organization'].includes(name) ? origin + '/' : url) + '#' + name,
});
const entity = (type, name, values) => ({ '@type': type, ...ref(name), ...values });
const list = (pairs) =>
  pairs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item }));

export default function GuideHead({ post }) {
  const published = post.published_at;
  const modified = published && new Date(post.updated_at) > new Date(published) ? post.updated_at : published;
  const graph = [
    entity('WebSite', 'website', { name: post.author, url: origin + '/', publisher: ref('organization') }),
    entity('Organization', 'organization', {
      name: siteMeta.providerName,
      url: 'https://legalbridge.pk/',
      logo: origin + assetRoot + 'logo.webp',
    }),
    entity('Person', 'person', {
      name: post.author,
      jobTitle: post.designation,
      url: origin + profile,
      image: origin + assetRoot + 'faiz.webp',
      worksFor: ref('organization'),
      knowsAbout: topics,
    }),
    entity('WebPage', 'webpage', {
      url,
      name: post.title,
      mainEntity: ref('article'),
      isPartOf: ref('website'),
      breadcrumb: ref('breadcrumb'),
      primaryImageOfPage: ref('primaryimage'),
      hasPart: [ref('faq'), ref('directory')],
    }),
    entity('BlogPosting', 'article', {
      url,
      headline: post.title,
      alternativeHeadline: 'Recognise online threats and understand PECA',
      description: post.meta_description,
      author: ref('person'),
      publisher: ref('organization'),
      mainEntityOfPage: ref('webpage'),
      isPartOf: ref('website'),
      image: ref('primaryimage'),
      articleSection: [post.category_name, post.secondary],
      genre: 'Interactive Legal Guide',
      about: 'Cybercrime in Pakistan',
      mentions: ['PECA', 'NCCIA'],
      spatialCoverage: { '@type': 'Country', name: 'Pakistan' },
      audience: { '@type': 'Audience', audienceType: 'Individuals and businesses' },
      isAccessibleForFree: true,
      inLanguage: 'en-PK',
      timeRequired: 'PT' + minutes + 'M',
      wordCount: import.meta.env.GUIDE_WORDS,
      citation: support.links.map(([, href]) => href),
      dateCreated: post.created,
      datePublished: published,
      dateModified: modified,
    }),
    entity('ImageObject', 'primaryimage', { url: social, width: 1200, height: 630 }),
    entity('BreadcrumbList', 'breadcrumb', {
      itemListElement: list([
        ['Home', origin + '/'],
        ['Articles', origin + '/blogs'],
        [post.title, url],
      ]),
    }),
    entity('ItemList', 'directory', {
      itemListElement: list(chapters.map((ch, i) => [ch.name, url + '#ch' + (i + 1)])),
    }),
    entity('FAQPage', 'faq', {
      mainEntity: faq.map(([name, text]) => ({
        '@type': 'Question',
        name,
        acceptedAnswer: { '@type': 'Answer', text },
      })),
    }),
  ];
  return (
    <>
      <link rel="stylesheet" href={assetRoot + 'guide.css'} precedence="guide" />
      <SEOHead
        author={post.author}
        title={post.seo_title}
        description={post.meta_description}
        canonical={guidePath}
        ogType="article"
        ogImage={social}
        noindex={draftPreview}
        category={post.category_name}
        publishedTime={published}
        modifiedTime={modified}
        articleTags={topics.map((name) => ({ name }))}
        keywords="Types of cybercrimes in Pakistan, cybercrime lawyer in Lahore, PECA 2016, PECA Amendment 2025, NCCIA cybercrime complaint, cyber harassment, digital evidence in Pakistan, AI cybercrime"
        schema={{ '@context': 'https://schema.org', '@graph': graph }}
      />
    </>
  );
}
