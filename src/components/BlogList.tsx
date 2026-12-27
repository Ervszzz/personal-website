import { blogLink } from "../lib/route";
import { formatDate, type Post } from "../lib/posts";

const BlogList = ({ posts }: { posts: Post[] }) => (
  <ol className="border-t border-line">
    {posts.map((post) => (
      <li key={post.slug} className="border-b border-line">
        <a href={blogLink(post.slug)} className="group block py-7">
          <h3 className="max-w-[32ch] text-2xl font-semibold leading-tight tracking-tight text-ink transition-colors group-hover:text-accent">
            {post.title}
          </h3>
          <p className="mt-2 max-w-[65ch] leading-relaxed text-ink/85">{post.summary}</p>
          <p className="mt-3 flex flex-wrap gap-x-4 font-mono text-xs text-muted">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span>{post.readingMinutes} min read</span>
          </p>
        </a>
      </li>
    ))}
  </ol>
);

export default BlogList;
