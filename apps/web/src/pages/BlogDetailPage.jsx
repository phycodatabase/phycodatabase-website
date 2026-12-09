import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, Clock, User, Share2, Tag, AlertCircle } from 'lucide-react';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import BlogCard from '@/components/BlogCard.jsx';
import BlogContent from '@/components/BlogContent.jsx';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import pb from '@/lib/pocketbaseClient.js';
import { calculateReadingTime } from '@/lib/calculateReadingTime.js';

export default function BlogDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      setLoading(true);
      setError(false);
      try {
        console.log(`[BlogDetailPage] Fetching post with slug: ${slug}`);
        // Fetch current post
        const result = await pb.collection('blog_posts').getFirstListItem(`slug="${slug}" && is_published=true`, {
          $autoCancel: false
        });
        console.log('[BlogDetailPage] Post fetched successfully:', result);
        setPost(result);

        // Fetch related posts (latest 3 excluding current)
        const relatedRes = await pb.collection('blog_posts').getList(1, 3, {
          filter: `id != "${result.id}" && is_published=true`,
          sort: '-published_date,-created',
          $autoCancel: false
        });
        setRelatedPosts(relatedRes.items);
      } catch (err) {
        console.error('[BlogDetailPage] Error fetching post:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (slug) fetchPost();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 py-12">
          <div className="container mx-auto px-4 max-w-4xl">
            <Skeleton className="h-10 w-24 mb-8" />
            <Skeleton className="h-12 w-3/4 mb-6" />
            <div className="flex gap-4 mb-8">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-6 w-32" />
            </div>
            <Skeleton className="w-full aspect-[21/9] rounded-2xl mb-12" />
            <div className="space-y-4">
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-5/6" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center py-24">
          <div className="text-center max-w-md px-4">
            <AlertCircle className="w-16 h-16 text-destructive mx-auto mb-6" />
            <h1 className="text-3xl font-bold mb-4">Post Not Found</h1>
            <p className="text-muted-foreground mb-8">
              The article you're looking for doesn't exist or has been removed.
            </p>
            <Button onClick={() => navigate('/blog')}>
              Back to Blog
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const imageUrl = post.featured_image 
    ? pb.files.getUrl(post, post.featured_image) 
    : 'https://horizons-cdn.hostinger.com/4bca9213-ade7-4627-bc4a-71ccb08cae1d/e4455fb3603bbbdee963b61f97adbe43.png';
  
  const readingTime = calculateReadingTime(post.content);
  
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: post.title,
        url: window.location.href,
      }).catch(err => console.error(err));
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <>
      <Helmet>
        <title>{`${post.title} | PhycoDatabase Blog`}</title>
        <meta name="description" content={post.excerpt || `Read ${post.title} on PhycoDatabase`} />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1">
          <article className="py-12 md:py-20">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
              <Link 
                to="/blog" 
                className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors mb-8 md:mb-12"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to all posts
              </Link>

              <header className="mb-10 text-center">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-foreground tracking-tight text-balance leading-tight mb-6">
                  {post.title}
                </h1>
                
                <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-primary" />
                    <span>{post.author || 'Editorial Team'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    <time dateTime={post.published_date}>{formatDate(post.published_date || post.created)}</time>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    <span>{readingTime} min read</span>
                  </div>
                </div>
              </header>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="mb-12 rounded-2xl overflow-hidden shadow-lg border border-border/50 bg-muted aspect-[21/9] relative"
              >
                <img 
                  src={imageUrl} 
                  alt={post.title} 
                  className="w-full h-full object-cover"
                />
              </motion.div>

              <div className="flex justify-between items-center mb-8 pb-4 border-b border-border">
                <div className="flex gap-2">
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-semibold uppercase tracking-wider">
                    <Tag className="w-3 h-3 mr-1.5" />
                    Article
                  </span>
                </div>
                <Button variant="ghost" size="sm" onClick={handleShare} className="text-muted-foreground hover:text-foreground">
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </Button>
              </div>

              {/* Render Content dynamically using BlogContent component */}
              <BlogContent content={post.content} />

            </div>
          </article>

          {relatedPosts.length > 0 && (
            <section className="py-20 bg-muted/30 border-t border-border">
              <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
                <h2 className="text-3xl font-bold mb-10 text-foreground">Read Next</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {relatedPosts.map(related => (
                    <BlogCard key={related.id} post={related} />
                  ))}
                </div>
              </div>
            </section>
          )}
        </main>

        <Footer />
      </div>
    </>
  );
}