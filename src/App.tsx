import { useEffect } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import About from "./components/About";
import FeaturedWork from "./components/FeaturedWork";
import WorkExperience from "./components/WorkExperience";
import Projects from "./components/Projects";
import BlogSection from "./components/BlogSection";
import Testimonials from "./components/Testimonials";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import BackToTop from "./components/BackToTop";
import BlogIndexPage from "./components/BlogIndexPage";
import BlogPostPage from "./components/BlogPostPage";
import { getRoute } from "./lib/route";

function App() {
  const route = getRoute();

  // The browser looks for #section before React has rendered it, so go there now
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, []);

  return (
    <div className="min-h-screen bg-bg text-ink">
      <a
        href="#main"
        className="fixed left-4 top-2 z-[60] -translate-y-20 rounded-md bg-accent px-4 py-3 font-medium text-accent-ink focus:translate-y-0"
      >
        Skip to content
      </a>
      <Header route={route} />
      <main id="main" tabIndex={-1} className="pt-16 focus:outline-none">
        {route.page === "home" && (
          <>
            <Hero />
            <FeaturedWork />
            <WorkExperience />
            <Projects />
            <BlogSection />
            <About />
            <Testimonials />
            <Contact />
          </>
        )}
        {route.page === "blog" && <BlogIndexPage />}
        {route.page === "post" && <BlogPostPage slug={route.slug} />}
      </main>
      <Footer />

      <BackToTop />
    </div>
  );
}

export default App;
