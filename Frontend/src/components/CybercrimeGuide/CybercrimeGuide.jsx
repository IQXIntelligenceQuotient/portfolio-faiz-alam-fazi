import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Clock, ShieldCheck } from 'lucide-react';
import { initialPosts } from '../../utils/ssgData.js';
import { sitePath } from '../../utils/deployment.js';
import {
  guidePath,
  guidePost,
  displayDate,
  assetRoot,
  profile,
  consult,
  minutes,
  report,
} from './registry.js';
import GuideHead from './GuideHead.jsx';
import { Action, Heading } from './Elements.jsx';
import { Directory, Chapters, Cases } from './Chapters.jsx';
import { ReaderNav, Sharing } from './Reader.jsx';
import { LegalExplorer, Questions, ResponseCentre } from './Reference.jsx';
import support from './data/support.json';

function Hero({ post }) {
  return (
    <div className="hero" id="top">
      <img
        className="justice"
        src={assetRoot + 'justice.webp'}
        width="1672"
        height="941"
        fetchPriority="high"
        srcSet={[800, 1200, 1672]
          .map(
            (w) =>
              sitePath(assetRoot + (w === 1672 ? 'justice.webp' : 'justice-' + w + '.webp')) + ' ' + w + 'w',
          )
          .join(', ')}
        sizes="(max-width: 720px) 110vw, (max-width: 1150px) 1050px, 75vw"
        alt="Lady Justice holding scales against a backdrop of digital code"
      />
      <div className="wrap">
        <nav aria-label="Breadcrumb" className="crumb">
          <a href="/">Home</a> / <a href="/blogs">Articles</a> / <span aria-current="page">Cyber Law</span>
        </nav>
        <div className="k">Cyber law &nbsp; · &nbsp; Legal guide</div>
        <h1>
          Types of Digital &amp; <br />
          Cybercrimes <br />
          <em>in Pakistan</em>
        </h1>
        <p>{post.intro}</p>
        <div className="by">
          <img src={assetRoot + 'portrait.webp'} alt={post.author} width="48" height="48" />
          <div>
            <a href={profile}>
              <strong>{post.author}</strong>
            </a>
            <small>{post.designation}</small>
          </div>
          <span>
            <Clock aria-hidden="true" />
            {minutes} min read
          </span>
        </div>
        {post.published_at && (
          <small>
            <time dateTime={post.published_at}>{displayDate(post.published_at)}</time>
          </small>
        )}
        <div className="actions">
          <a href="#directory" className="gold">
            Explore cybercrimes <ArrowDown aria-hidden="true" />
          </a>
          <Action className="ghost" href={report}>
            Report to NCCIA
          </Action>
        </div>
      </div>
    </div>
  );
}

function Introduction() {
  return (
    <>
      <section id="overview">
        <div>
          <Heading id="overview" />
          <Action href="#law">Find the relevant law</Action>
        </div>
        <aside>
          <ShieldCheck aria-hidden="true" />
          <h3>Facing a cybercrime?</h3>
          <p>Choose what happened to see immediate steps, evidence to keep and where to report.</p>
          <Action href="#help">Get help now</Action>
        </aside>
      </section>
      <Directory />
    </>
  );
}

function AuthorAndReading({ post }) {
  const related = initialPosts()
    .filter(
      (p) =>
        p.status === 'published' &&
        p.slug !== post.slug &&
        /^[a-z0-9_-]+$/i.test(p.slug) &&
        /office-data|social-media|evidence|criminal-breach|cyber/i.test(p.slug),
    )
    .slice(0, 3);
  return (
    <>
      <section id="author">
        <div className="k">{support.author.label}</div>
        <h2>{post.author}</h2>
        <img
          className="portrait"
          src={assetRoot + 'portrait.webp'}
          width="126"
          height="126"
          alt={post.author}
          loading="lazy"
        />
        <strong>{post.designation}</strong>
        {support.author.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <Action href={profile}>View professional profile</Action>
      </section>
      <section id="related">
        <div className="k">Further reading</div>
        <h2>Related articles</h2>
        {related.map((p) => (
          <Action key={p.slug} href={'/blogs/' + p.slug}>
            {p.title}
          </Action>
        ))}
        <Action href="/technology-ip-cyber-law-pakistan">Technology, IP and cyber law practice</Action>
      </section>
    </>
  );
}

function Consultation({ post }) {
  return (
    <section className="consultation" aria-label="Planning a consultation">
      <div className="wrap">
        <div className="k">Legal consultation</div>
        <h2>Your digital rights matter.</h2>
        <p>
          Start with a short description of the issue. Please keep passwords, identity documents and private
          evidence out of the initial message.
        </p>
        <div className="actions">
          <Action className="gold" href={consult()}>
            Request a consultation
          </Action>
          <Action className="ghost" href="/contact?topic=cybercrime">
            Contact the office
          </Action>
        </div>
        <small>
          Prepared {displayDate(post.created)} · General legal information only. Individual matters require an
          assessment of their facts. Reading this guide does not create a lawyer–client relationship.
        </small>
        <a href="#top">Back to top ↑</a>
      </div>
    </section>
  );
}

export default function CybercrimeGuide() {
  const post = guidePost();
  const root = useRef(null);
  const dialog = useRef(null);
  const timer = useRef();
  const [lawQuery, setLawQuery] = useState('');
  const [message, setMessage] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    const article = root.current;
    article.classList.add('enhanced');
    let frame;
    function jump() {
      cancelAnimationFrame(frame);
      const id = window.location.hash.slice(1);
      if (!/^[a-z0-9-]+$/i.test(id)) return;
      const target = document.getElementById(id);
      if (!target || !article.contains(target)) return;
      if (target.hidden) setLawQuery('');
      frame = requestAnimationFrame(() => {
        if (target.tagName === 'DETAILS') target.open = true;
        target.scrollIntoView({ behavior: 'instant', block: 'start' });
      });
    }
    let restore;
    function beforePrint() {
      if (restore) return;
      const elements = [...article.querySelectorAll('details,[hidden]')].map((el) => [
        el,
        el.open,
        el.hidden,
      ]);
      restore = () =>
        elements.forEach(([el, open, hidden]) => {
          if (open !== undefined) el.open = open;
          el.hidden = hidden;
        });
      elements.forEach(([el]) => {
        if (el.tagName === 'DETAILS') el.open = true;
        el.hidden = false;
      });
    }
    function afterPrint() {
      restore?.();
      restore = null;
      article.classList.remove('checklist-only');
    }
    jump();
    window.addEventListener('hashchange', jump);
    window.addEventListener('beforeprint', beforePrint);
    window.addEventListener('afterprint', afterPrint);
    return () => {
      clearTimeout(timer.current);
      cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', jump);
      window.removeEventListener('beforeprint', beforePrint);
      window.removeEventListener('afterprint', afterPrint);
    };
  }, []);

  const link = (id) => window.location.origin + sitePath(guidePath) + (id ? '#' + id : '');
  function share(id, note = '') {
    setAddress(link(id));
    setMessage(note);
    if (!dialog.current.open) dialog.current.showModal();
  }
  async function copy(id) {
    try {
      await navigator.clipboard.writeText(id ? link(id) : address);
      if (!dialog.current) return;
      dialog.current.close();
      setMessage('Link copied');
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setMessage(''), 2300);
    } catch {
      if (!dialog.current) return;
      share(id || address.split('#')[1] || '', 'Select and copy this address.');
      dialog.current.querySelector('input').select();
    }
  }
  return (
    <article ref={root} className="cyber-guide">
      <GuideHead post={post} />
      <Hero post={post} />
      <ReaderNav root={root} share={share} intro={<Introduction />}>
        <Chapters copy={copy} />
        <Cases />
        <LegalExplorer copy={copy} query={lawQuery} setQuery={setLawQuery} />
        <ResponseCentre
          onPrint={() => {
            root.current.classList.add('checklist-only');
            window.print();
          }}
        />
        <Questions />
        <AuthorAndReading post={post} />
      </ReaderNav>
      <Consultation post={post} />
      <Sharing address={address} dialog={dialog} copy={copy} message={message} />
    </article>
  );
}
