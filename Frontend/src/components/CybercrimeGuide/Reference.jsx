import { Printer } from 'lucide-react';
import { Action, Checklist, CopyLink, Heading } from './Elements.jsx';
import sections from './data/sections.json';
import support from './data/support.json';
import faq from './data/faq.json';
import { consult, report } from './registry.js';

function lawSource(number) {
  const n = parseInt(number, 10);
  const page =
    n < 10
      ? 19
      : n < 17
        ? 20
        : n < 21
          ? 21
          : n === 21
            ? 22
            : n < 24
              ? 23
              : n === 24
                ? 24
                : n <= 29
                  ? 25
                  : n === 43
                    ? 35
                    : 36;
  return support.links[0][1] + '#page=' + page;
}

export function LegalExplorer({ copy, query, setQuery }) {
  const term = query
    .toLowerCase()
    .trim()
    .replace(/^(section\s*|§\s*)/, '');
  const matches = sections.map((row) =>
    /^\d+[a-z]?$/.test(term) ? row[0].toLowerCase() === term : row.join(' ').toLowerCase().includes(term),
  );
  const count = matches.filter(Boolean).length;
  return (
    <>
      <section id="law">
        <Heading id="law" />
        <p>{support.law.paragraphs[1]}</p>
        <label className="search interactive">
          Search the law
          <input
            type="search"
            id="legal"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try 14, forgery or stalking"
          />
        </label>
        <small className="interactive" role="status">
          {count} {count === 1 ? 'provision' : 'provisions'} found
        </small>
        {sections.map(([n, name, what, example, cost, status], i) => (
          <details key={n} className="provision" id={'s' + n} hidden={!matches[i]}>
            <summary>
              <span>§ {n}</span>
              {name}
            </summary>
            <div>
              <p>{what}</p>
              <p>{example}</p>
              <dl>
                <dt>Penalty</dt>
                <dd>{cost}</dd>
                <dt>Procedure</dt>
                <dd>{status}</dd>
              </dl>
              <div className="refs">
                <Action href={lawSource(n)}>Read section {n}</Action>
                <Action href="#sources">Source notes</Action>
                <CopyLink id={'s' + n} copy={copy} />
              </div>
            </div>
          </details>
        ))}
        <Action href="#framework">Explore relevant legislation</Action>
      </section>
      <section id="framework">
        <Heading id="framework" />
        {support.framework.items.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <Action href={support.links[0][1]}>Open the consolidated Act</Action>{' '}
        <Action href="https://pakistancode.gov.pk/">Check federal legislation</Action>
      </section>
    </>
  );
}

export function ResponseCentre({ onPrint }) {
  return (
    <>
      <section id="help">
        <Heading id="help" />
        {support.responses.map(([q, a, path], i) => (
          <details key={q} id={'response' + i}>
            <summary>{q}</summary>
            <p>{a}</p>
            <Action href={path}>Read related guidance</Action>
          </details>
        ))}
        <p>
          <a href="tel:1799">NCCIA 1799</a> · <a href="tel:15">Police 15</a> ·{' '}
          <a href="https://www.nccia.gov.pk/contact.html">Office directory</a>
        </p>
        <Action href={report}>Register an NCCIA complaint</Action>
      </section>
      <section id="evidence">
        <Heading id="evidence" />
        <Checklist id="record" />
        {support.evidence.paragraphs.slice(1).map((p) => (
          <p key={p}>{p}</p>
        ))}
        <button className="cta interactive" onClick={onPrint} id="save">
          <Printer aria-hidden="true" /> Print checklist or save as PDF ↓
        </button>
        <Action href="https://www.nccia.gov.pk/helpline.html">Read the official reporting guidance</Action>
      </section>
      <section id="rights">
        <Heading id="rights" />
        {support.rights.paragraphs.slice(1).map((p) => (
          <p key={p}>{p}</p>
        ))}
        <Action href={consult('an inquiry')}>Discuss your legal defence</Action>
      </section>
      <section id="safety">
        <Heading id="safety" />
        {['recovery', 'child', 'incident', 'tech'].map((id) => (
          <Checklist id={id} key={id} />
        ))}
        <Action href="#bpo">Review the campaign checklist</Action>
      </section>
    </>
  );
}

export function Questions() {
  return (
    <>
      <section id="faq">
        <Heading id="faq" />
        {faq.map(([q, a, url], i) => (
          <details key={q} id={'faq-' + (i + 1)}>
            <summary>{q}</summary>
            <p>{a}</p>
            <Action href={url}>Check source</Action>
          </details>
        ))}
        <Action href={consult()}>Ask a cybercrime lawyer</Action>
      </section>
      <section id="sources">
        <Heading id="sources" />
        {support.links.map(([name, url]) => (
          <Action key={name} href={url}>
            {name}
          </Action>
        ))}
        <Action href="/blogs">Explore other legal articles</Action>
      </section>
    </>
  );
}
