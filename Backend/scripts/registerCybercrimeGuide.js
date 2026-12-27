// Standalone CMS seed for the Backend deployment. Never updates posts or sends mail.
const guide = require('./cybercrimePublication.json');

async function registerGuide(client, authorId, { publish = false } = {}) {
  if (!Number.isSafeInteger(authorId) || authorId < 1) throw new Error('Provide the existing CMS author ID');
  if (publish && guide.approved !== true) throw new Error('Guide has not been approved');
  const first = async (sql, values) => (await client.query(sql, values)).rows[0];
  await client.query('BEGIN');
  try {
    const author = await first('SELECT id FROM users WHERE id=$1', [authorId]);
    if (!author) throw new Error('Unknown CMS author');
    const existing = await first('SELECT * FROM posts WHERE slug=$1', [guide.slug]);
    if (publish && existing?.status === 'published' && existing.published_at &&
        existing.author_id === authorId && existing.title === guide.title) {
      await client.query('COMMIT');
      return existing;
    }
    if (existing) throw new Error('Guide slug already registered. Review the existing post.');
    if (publish && !await first("SELECT id FROM posts WHERE author_id=$1 AND status='published' LIMIT 1", [authorId])) {
      throw new Error('Expected an existing published author');
    }
    const categorySlug = 'cybercrime-law';
    const tagSlug = 'technology-law-digital-rights';
    await client.query('INSERT INTO categories(name,slug) VALUES($1,$2) ON CONFLICT(slug) DO NOTHING', [
      guide.category_name,
      categorySlug,
    ]);
    const category = await first('SELECT id FROM categories WHERE slug=$1 AND name=$2', [
      categorySlug,
      guide.category_name,
    ]);
    if (!category) throw new Error('Existing category has a different name');
    await client.query(
      'INSERT INTO tags(name,slug,category_id) VALUES($1,$2,$3) ON CONFLICT(slug) DO NOTHING',
      [guide.secondary, tagSlug, category.id],
    );
    const tag = await first('SELECT id FROM tags WHERE slug=$1 AND name=$2', [tagSlug, guide.secondary]);
    if (!tag) throw new Error('Existing tag has a different name');
    await client.query(
      'INSERT INTO category_tag_rel(category_id, tag_id) VALUES($1,$2) ON CONFLICT DO NOTHING',
      [category.id, tag.id],
    );
    const post = await first(
      `INSERT INTO posts(title,slug,seo_title,meta_description,excerpt,content,featured_image,
                         category_id,author_id,status,published_at,publish_date)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$11) RETURNING *`,
      [
        guide.title,
        guide.slug,
        guide.seo_title,
        guide.meta_description,
        guide.excerpt,
        guide.intro,
        'https://faizalamfaizi.com/guides/cybercrime/social.jpg',
        category.id,
        author.id,
        publish ? 'published' : 'draft',
        publish ? new Date() : null,
      ],
    );
    await client.query('INSERT INTO post_tags(post_id,tag_id) VALUES($1,$2)', [post.id, tag.id]);
    await client.query('COMMIT');
    return post;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}

module.exports = registerGuide;
if (require.main === module) {
  const pool = require('../src/config/db');
  (async () => {
    const client = await pool.connect();
    try {
      const post = await registerGuide(client, Number(process.argv[2]), { publish: process.argv[3] === '--publish' });
      console.log('CMS guide', post.slug, post.status, post.id);
    } finally {
      client.release();
    }
  })()
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
