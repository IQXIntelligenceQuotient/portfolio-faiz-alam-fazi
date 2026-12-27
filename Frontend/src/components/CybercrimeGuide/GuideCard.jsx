import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { assetRoot, displayDate, guidePath, minutes } from './registry.js';

export default function GuideCard({ post }) {
  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#edc182]/40 bg-[#0b1c21] text-white transition-colors hover:border-[#edc182]">
      <Link to={guidePath} tabIndex={-1} aria-hidden="true">
        <img
          src={assetRoot + 'justice-800.webp'}
          width="800"
          height="450"
          alt="Lady Justice with scales and digital code"
          fetchPriority="high"
          className="aspect-video w-full object-cover"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#edc182]">
          <span className="rounded-full border border-[#edc182]/40 px-3 py-1 font-bold uppercase tracking-wider">
            {post.category_name}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock size={14} />
            {minutes} min read
          </span>
          {post.published_at ? (
            <time dateTime={post.published_at}>{displayDate(post.published_at)}</time>
          ) : (
            <span>Draft</span>
          )}
        </div>
        <h2 className="font-serif text-2xl leading-tight">
          <Link to={guidePath}>{post.title}</Link>
        </h2>
        <p className="text-sm leading-relaxed text-slate-300">{post.excerpt}</p>
        <div className="mt-auto flex items-center gap-3 text-sm">
          <img
            src={assetRoot + 'portrait.webp'}
            alt=""
            className="size-10 rounded-full"
            width="40"
            height="40"
          />
          <div>
            {post.author}
            <small className="block text-slate-300">{post.designation}</small>
          </div>
        </div>
        <Link
          to={guidePath}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#edc182] hover:underline"
        >
          Read Complete Guide <ArrowRight size={17} />
        </Link>
      </div>
    </article>
  );
}
