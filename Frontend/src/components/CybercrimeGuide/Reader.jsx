import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  LayoutGrid,
  Scale,
  ShieldCheck,
  CircleHelp,
  Share2,
  Printer,
  X,
  ArrowUp,
} from 'lucide-react';
import chapters from './data/chapters.json';

const tabs = [
  ['overview', 'Overview', BookOpen],
  ['directory', '12 Cybercrimes', LayoutGrid],
  ['law', 'PECA Explorer', Scale],
  ['help', 'Get Help', ShieldCheck],
  ['faq', 'FAQs', CircleHelp],
];
const contents = [
  ...chapters.map((ch, i) => ['ch' + (i + 1), String(i + 1).padStart(2, '0') + '　' + ch.name]),
  ['cases', 'Case studies'],
  ['law', 'PECA explorer'],
  ['framework', 'Related laws'],
  ['help', 'Emergency response'],
  ['evidence', 'Evidence checklist'],
  ['rights', 'Rights during an inquiry'],
  ['safety', 'Safety checks'],
  ['faq', 'Common questions'],
  ['sources', 'Sources'],
  ['author', 'About the author'],
];

function Tool({ label, action, icon: Icon }) {
  return (
    <button type="button" onClick={action} title={label} aria-label={label}>
      <Icon aria-hidden="true" />
    </button>
  );
}

export function ReaderNav({ root, share, intro, children }) {
  const [active, setActive] = useState('overview');
  const index = useRef(null);
  useEffect(() => {
    const points = ['overview', 'directory', ...contents.map(([id]) => id)].map((id) =>
      root.current.querySelector('#' + id),
    );
    let frame = 0;
    function update() {
      frame = 0;
      let target;
      for (const point of points) {
        if (point.getBoundingClientRect().top > 185) break;
        target = point;
      }
      setActive(target?.id || 'overview');
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [root]);
  useEffect(() => {
    const target = index.current.querySelector('.active');
    if (target && index.current.clientHeight) {
      const top = target.offsetTop;
      if (
        top < index.current.scrollTop ||
        top + target.offsetHeight > index.current.scrollTop + index.current.clientHeight
      )
        index.current.scrollTop = top - 50;
    }
  }, [active]);

  const group =
    /^ch\d+$/.test(active) || active === 'cases'
      ? 'directory'
      : active === 'framework'
        ? 'law'
        : ['evidence', 'rights', 'safety'].includes(active)
          ? 'help'
          : ['sources', 'author'].includes(active)
            ? 'faq'
            : active;
  return (
    <>
      <div className="bar">
        <div className="wrap">
          <nav aria-label="Guide sections">
            {tabs.map(([id, name, Icon]) => (
              <a
                key={id}
                href={'#' + id}
                aria-current={group === id ? 'location' : undefined}
                className={group === id ? 'active' : ''}
              >
                <Icon aria-hidden="true" />
                {name}
              </a>
            ))}
          </nav>
          <select
            className="jump interactive"
            aria-label="Go to guide section"
            value={active}
            onChange={(e) => {
              window.location.hash = e.target.value;
            }}
          >
            <option value="overview">Overview</option>
            <option value="directory">12 Cybercrimes</option>
            {contents.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
          <div className="tools interactive">
            <Tool action={() => share('')} label="Share article" icon={Share2} />
            <Tool action={() => window.print()} label="Print or save PDF" icon={Printer} />
            <a href="#top" aria-label="Back to top" title="Back to top">
              <ArrowUp aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
      <div className="wrap">
        {intro}
        <div className="columns">
          <aside ref={index} className="index" aria-label="In this guide">
            <b>In this guide</b>
            {contents.map(([id, name]) => (
              <a
                key={id}
                href={'#' + id}
                className={active === id ? 'active' : ''}
                aria-current={active === id ? 'location' : undefined}
              >
                {name}
              </a>
            ))}
          </aside>
          <div className="reading">{children}</div>
        </div>
      </div>
    </>
  );
}

export function Sharing({ dialog, address, copy, message }) {
  return (
    <>
      <dialog ref={dialog} aria-labelledby="share-title">
        <button className="close" aria-label="Close" onClick={() => dialog.current.close()}>
          <X aria-hidden="true" />
        </button>
        <h3 id="share-title">Share this guide</h3>
        <p role="status">{message || 'Share this article with someone who needs it.'}</p>
        <input aria-label="Article link" readOnly value={address} onFocus={(e) => e.target.select()} />
        <button onClick={() => copy()}>Copy link</button>{' '}
        <a href={'https://wa.me/?text=' + encodeURIComponent(address)} referrerPolicy="no-referrer">
          WhatsApp ↗
        </a>{' '}
        <a
          href={'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(address)}
          referrerPolicy="no-referrer"
        >
          LinkedIn ↗
        </a>
      </dialog>
      <div className="toast" role="status">
        {message === 'Link copied' ? message : ''}
      </div>
    </>
  );
}
