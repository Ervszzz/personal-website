import BlogList from "./BlogList";
import SectionHeading from "./SectionHeading";
import { posts } from "../lib/posts";
import { blogLink } from "../lib/route";
import { container, split, textLink } from "./ui";

const LATEST = 3;

// Latest posts on the home page
const BlogSection = () => {
  if (posts.length === 0) return null;

  return (
    <section id="blog" className="border-t border-line py-20 md:py-28">
      <div className={`${container} ${split}`}>
        <SectionHeading title="Blog" intro="Write-ups on things I've built and what I learned along the way." />
        <div>
          <BlogList posts={posts.slice(0, LATEST)} />
          {posts.length > LATEST && (
            <a href={blogLink()} className={`${textLink} mt-4 inline-flex min-h-11 items-center`}>
              All posts
            </a>
          )}
        </div>
      </div>
    </section>
  );
};

export default BlogSection;
