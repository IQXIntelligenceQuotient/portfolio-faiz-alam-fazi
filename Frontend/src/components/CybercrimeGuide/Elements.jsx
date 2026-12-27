import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import support from './data/support.json';
import { assetRoot } from './registry.js';

export function Action({ href, children, className = 'cta' }) {
  const internal = href.startsWith('#') || /^\/(?!\/)/.test(href);
  if (
    !internal &&
    !/^https:\/\/(?:www\.)?(?:na\.gov\.pk|mis\.ihc\.gov\.pk|(?:complaint\.)?nccia\.gov\.pk|pakistancode\.gov\.pk|digitalrightsmonitor\.pk|sbp\.org\.pk|punjabpolice\.gov\.pk|techdestination\.com|wa\.me)\//.test(
      href,
    )
  )
    throw new Error('Unrecognised guide link');
  const Icon = internal ? ArrowRight : ArrowUpRight;
  return (
    <a className={className} href={href} referrerPolicy="no-referrer">
      {children} <Icon aria-hidden="true" />
    </a>
  );
}

export function Heading({ id }) {
  const { label, title, paragraphs } = support[id];
  return (
    <>
      <div className="k">{label}</div>
      <h2>{title}</h2>
      <p>{paragraphs[0]}</p>
    </>
  );
}

export function Illustration({ index, alt = '' }) {
  return (
    <img
      src={assetRoot + 'chapter-' + String(index).padStart(2, '0') + '.webp'}
      alt={alt}
      width="500"
      height="242"
      loading="lazy"
      decoding="async"
    />
  );
}

export function Checklist({ id }) {
  const { title, items } = support.checklists[id];
  const [checked, setChecked] = useState([]);
  const count = checked.filter(Boolean).length;
  return (
    <fieldset id={id}>
      <legend>{title}</legend>
      {items.map((item, i) => (
        <label key={item}>
          <input
            type="checkbox"
            checked={!!checked[i]}
            onChange={(e) => {
              const next = checked.slice();
              next[i] = e.target.checked;
              setChecked(next);
            }}
          />
          {item}
        </label>
      ))}
      <output aria-live="polite" className="interactive">
        {count} of {items.length} checked
      </output>
      {id === 'tech' && (
        <div className="assessment interactive" role="status">
          <strong>Business compliance assessment</strong>
          <progress aria-label="Compliance steps reviewed" value={count} max={items.length} />
          {count === items.length
            ? 'All four checks reviewed. Confirm your obligations with counsel.'
            : 'Next check — ' + items.find((_, i) => !checked[i])}
        </div>
      )}
    </fieldset>
  );
}

export function CopyLink({ id, copy }) {
  return (
    <button
      className="copy interactive"
      onClick={() => copy(id)}
      aria-label={
        'Copy link to ' + (id.startsWith('s') ? 'section ' + id.slice(1) : 'chapter ' + id.slice(2))
      }
    >
      Copy link
    </button>
  );
}
