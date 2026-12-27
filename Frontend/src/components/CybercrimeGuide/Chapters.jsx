import { useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import chapters from './data/chapters.json';
import sections from './data/sections.json';
import support from './data/support.json';
import { Action, Checklist, CopyLink, Heading, Illustration } from './Elements.jsx';
import { consult, report } from './registry.js';

const audiences = [...new Set(chapters.flatMap((ch) => ch.audience))].sort();
const laws = sections.filter(([n]) => chapters.some((ch) => ch.sections.includes(n)));
const blank = { query: '', category: '', audience: '', law: '' };
const destinations = { 3: '#recovery', 6: '#framework', 10: '#incident', 11: '#child', 12: report };
const chapterText = chapters.map((ch) => Object.values(ch).flat().join(' ').toLowerCase());

export function Directory() {
  const [filters, setFilters] = useState(blank);
  const control = (name) => ({
    value: filters[name],
    onChange: (e) => setFilters({ ...filters, [name]: e.target.value }),
  });
  const results = chapters.map(
    (ch, i) =>
      (!filters.category || filters.category === ch.name) &&
      (!filters.audience || ch.audience.includes(filters.audience)) &&
      (!filters.law || ch.sections.includes(filters.law)) &&
      chapterText[i].includes(filters.query.toLowerCase().trim()),
  );
  return (
    <section id="directory">
      <Heading id="directory" />
      <div className="filters interactive">
        <label>
          <Search aria-hidden="true" />
          <input
            id="find"
            type="search"
            aria-label="Search cybercrimes"
            placeholder="Search fraud, WhatsApp, OTP…"
            {...control('query')}
          />
        </label>
        <select aria-label="Cybercrime category" {...control('category')}>
          <option value="">All categories</option>
          {chapters.map((ch) => (
            <option key={ch.name}>{ch.name}</option>
          ))}
        </select>
        <select aria-label="Audience" {...control('audience')}>
          <option value="">All audiences</option>
          {audiences.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <select aria-label="PECA section" {...control('law')}>
          <option value="">All PECA sections</option>
          {laws.map(([n]) => (
            <option key={n} value={n}>
              Section {n}
            </option>
          ))}
        </select>
        <button onClick={() => setFilters(blank)}>Reset</button>
      </div>
      <small className="interactive" role="status">
        {results.filter(Boolean).length} of 12 chapters
      </small>
      <div className="cards">
        {chapters.map((ch, i) => (
          <a key={ch.name} hidden={!results[i]} href={'#ch' + (i + 1)}>
            <Illustration index={i} />
            <span>
              {String(i + 1).padStart(2, '0')} &nbsp; / &nbsp; PECA § {ch.sections[0]}
            </span>
            <h3>
              {ch.name}
              <ArrowUpRight aria-hidden="true" />
            </h3>
          </a>
        ))}
      </div>
      <Action href="#cases">Compare the case studies</Action>
    </section>
  );
}

function FraudQuiz() {
  const [answer, choose] = useState('');
  const correct = 'Correct. Check the receiving account independently before releasing goods.';
  return (
    <div className="case">
      <h3>Would you release the parcel?</h3>
      <p>A buyer sends a receipt. Your wallet shows no credit. The courier is waiting.</p>
      <div className="interactive">
        <button
          className="quiz"
          onClick={() =>
            choose('Wait. A receipt can be altered. Verify the credit through your own provider.')
          }
        >
          Trust the screenshot
        </button>{' '}
        <button className="quiz" onClick={() => choose(correct)}>
          Check my wallet independently
        </button>
      </div>
      <p role="status">{answer}</p>
      <noscript>Check the receiving account independently before releasing goods.</noscript>
    </div>
  );
}

export function Chapters({ copy }) {
  return chapters.map((ch, i) => {
    const n = i + 1;
    return (
      <section id={'ch' + n} key={ch.name}>
        <div className="k">Chapter {String(n).padStart(2, '0')} / 12</div>
        <h2>{ch.name}</h2>
        <p>{ch.intro}</p>
        <figure>
          <Illustration index={i} alt={ch.name + ' illustration — ' + ch.caption} />
          <figcaption>{ch.caption}</figcaption>
        </figure>
        <p>{ch.types}</p>
        <div className="case" id={'case' + n}>
          <div className="k">Illustrative case {String(n).padStart(2, '0')}</div>
          <p>{ch.case}</p>
        </div>
        <dl>
          <dt>Warning signs</dt>
          <dd>{ch.sign}</dd>
          <dt>First response</dt>
          <dd>{ch.act}</dd>
          <dt>Prevention</dt>
          <dd>{ch.prevent}</dd>
        </dl>
        <div className="refs">
          Explore PECA{' '}
          {ch.sections.map((s) => (
            <a key={s} className="tag" href={'#s' + s}>
              § {s}
            </a>
          ))}
          <CopyLink id={'ch' + n} copy={copy} />
        </div>
        {n === 1 && <FraudQuiz />}
        {n === 7 && <Checklist id="bpo" />}
        {n === 8 && (
          <details>
            <summary>Compare three recordings</summary>
            {support.recordings.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </details>
        )}
        <Action href={destinations[n] || consult(n === 2 ? 'a private matter' : ch.name.toLowerCase())}>
          {ch.cta}
        </Action>
      </section>
    );
  });
}

export function Cases() {
  return (
    <section id="cases">
      <Heading id="cases" />
      <div className="casegrid">
        {chapters.map((ch, i) => (
          <a key={ch.name} href={'#case' + (i + 1)}>
            {ch.scenario} →
          </a>
        ))}
      </div>
      <Action href="#evidence">Build an evidence record</Action>
    </section>
  );
}
