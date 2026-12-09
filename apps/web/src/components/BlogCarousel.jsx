import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowRight, Newspaper } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import pb from '@/lib/pocketbaseClient.js';

const FALLBACK_IMAGE = 'https://horizons-cdn.hostinger.com/4bca9213-ade7-4627-bc4a-71ccb08cae1d/e4455fb3603bbbdee963b61f97adbe43.png';
const AUTOPLAY_INTERVAL = 5000;

export default function BlogCarousel() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const records = await pb.collection('blog_posts').getList(1, 5, {
          sort: '-published_date,-created',
          filter: 'is_published=true',
          $autoCancel: false
        });
        setPosts(records.items);
      } catch (error) {
        console.error('Error fetching blog carousel posts:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const goTo = useCallback((index) => {
    setCurrent(((index % posts.length) + posts.length) % posts.length);
  }, [posts.length]);

  const next = useCallback(() => {
    setCurrent((c) => (c + 1) % Math.max(posts.length, 1));
  }, [posts.length]);

  const prev = useCallback(() => {
    setCurrent((c) => (c - 1 + posts.length) % Math.max(posts.length, 1));
  }, [posts.length]);

  useEffect(() => {
    if (isPaused || posts.length <= 1) return undefined;
    timerRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % posts.length);
    }, AUTOPLAY_INTERVAL);
    return () => clearInterval(timerRef.current);
  }, [isPaused, posts.length]);

  const getImageUrl = (post) => {
    const file = Array.isArray(post?.featured_image) ? post.featured_image[0] : post?.featured_image;
    if (file) return pb.files.getUrl(post, file);
    return FALLBACK_IMAGE;
  };

  const getExcerpt = (post) => {
    if (post?.excerpt) return post.excerpt;
    if (post?.content) {
      const text = post.content.replace(/<[^>]*>?/gm, '');
      return text.substring(0, 140).trim() + '…';
    }
    return '';
  };

  if (loading) {
    return (
      <div className="w-full max-w-5xl mx-auto">
        <Skeleton className="h-[300px] md:h-[400px] w-full rounded-2xl" />
      </div>
    );
  }

  if (posts.length === 0) return null;

  const activePost = posts[current];

  return (
    <div
      className="relative w-full max-w-5xl mx-auto"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onMouseDown={() => setIsPaused(true)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Latest blog articles"
    >
      <div className="relative overflow-hidden rounded-2xl shadow-xl border border-border/50 bg-card">
        <div className="relative h-[320px] sm:h-[380px] md:h-[440px]">
          <AnimatePresence initial={false}>
            <motion.div
              key={activePost.id}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 will-change-transform"
              aria-roledescription="slide"
              aria-label={`${current + 1} of ${posts.length}`}
            >
              <Link to={`/blog/${activePost.slug}`} className="block w-full h-full group/slide">
                <div className="relative w-full h-full">
                  <img
                    src={getImageUrl(activePost)}
                    alt={activePost.title}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover/slide:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold uppercase tracking-wider mb-3 shadow-md">
                      <Newspaper className="w-3.5 h-3.5" />
                      Latest News
                    </div>
                    <h3 className="text-white text-xl sm:text-2xl md:text-3xl font-bold mb-2 line-clamp-2 max-w-3xl leading-snug drop-shadow-sm">
                      {activePost.title}
                    </h3>
                    <p className="text-white/85 text-sm md:text-base line-clamp-2 max-w-2xl mb-4 leading-relaxed">
                      {getExcerpt(activePost)}
                    </p>
                    <span className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-lg font-semibold text-sm transition-all shadow-md group-hover/slide:gap-3">
                      Read more
                      <ArrowRight className="w-4 h-4 transition-transform" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Arrow navigation */}
        {posts.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-11 md:h-11 rounded-full bg-black/30 hover:bg-black/55 backdrop-blur-sm flex items-center justify-center text-white transition-all hover:scale-105 active:scale-95"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={next}
              className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-11 md:h-11 rounded-full bg-black/30 hover:bg-black/55 backdrop-blur-sm flex items-center justify-center text-white transition-all hover:scale-105 active:scale-95"
              aria-label="Next slide"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Indicators */}
        {posts.length > 1 && (
          <div className="absolute bottom-4 right-5 z-20 flex items-center gap-2">
            {posts.map((post, i) => (
              <button
                key={post.id}
                type="button"
                onClick={() => goTo(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === current ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
                }`}
                aria-label={`Go to slide ${i + 1}`}
                aria-selected={i === current}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
