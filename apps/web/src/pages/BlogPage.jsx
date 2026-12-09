import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Search, PenLine, FileText, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import BlogCard from '@/components/BlogCard.jsx';
import BreadcrumbNav from '@/components/BreadcrumbNav.jsx';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import pb from '@/lib/pocketbaseClient.js';

export default function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  
  // Auth state
  const canManage = pb.authStore.isValid;
  
  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const perPage = 12;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1); // Reset page on new search
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      try {
        let filterParts = ['is_published=true'];
        
        if (debouncedSearch) {
          const searchSafe = debouncedSearch.replace(/"/g, '\\"');
          filterParts.push(`(title ~ "${searchSafe}" || excerpt ~ "${searchSafe}")`);
        }
        
        const result = await pb.collection('blog_posts').getList(page, perPage, {
          sort: '-published_date,-created',
          filter: filterParts.join(' && '),
          $autoCancel: false
        });

        setPosts(result.items);
        setTotalPages(result.totalPages);
      } catch (error) {
        console.error('Error fetching blog posts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [page, debouncedSearch]);

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  return (
    <>
      <Helmet>
        <title>Blog & Insights | PhycoDatabase</title>
        <meta name="description" content="Read the latest news, research insights, and articles about algae conservation and taxonomy in Indonesia." />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1 py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <BreadcrumbNav 
                items={[
                  { label: 'Home', href: '/' },
                  { label: 'Blog' }
                ]}
              />
              
              {canManage && (
                <Button asChild variant="default" className="w-full sm:w-auto shadow-sm">
                  <Link to="/manage-blog">
                    <Shield className="w-4 h-4 mr-2" />
                    Manage Blog
                  </Link>
                </Button>
              )}
            </div>

            <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                  <PenLine className="w-4 h-4" />
                  Editorial
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-foreground mb-4 tracking-tight" style={{ letterSpacing: '-0.02em' }}>
                  Blog & Insights
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Discover the latest updates, field research notes, and educational articles from our team of phycologists.
                </p>
              </div>

              <div className="w-full md:w-80 shrink-0">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search articles..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 bg-card"
                  />
                </div>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="flex flex-col gap-4">
                    <Skeleton className="h-56 w-full rounded-xl" />
                    <Skeleton className="h-6 w-full" />
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2 mt-2" />
                  </div>
                ))}
              </div>
            ) : posts.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                  {posts.map((post, index) => (
                    <motion.div 
                      key={post.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.05 }}
                    >
                      <BlogCard post={post} />
                    </motion.div>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-4 mt-8 pt-8 border-t border-border">
                    <Button 
                      variant="outline" 
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      Previous
                    </Button>
                    <span className="text-sm font-medium text-muted-foreground">
                      Page {page} of {totalPages}
                    </span>
                    <Button 
                      variant="outline" 
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <div className="empty-state-container py-24">
                <FileText className="w-16 h-16 text-muted-foreground/40 mb-4" />
                <h3 className="text-2xl font-bold text-foreground mb-2">No articles found</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto text-center">
                  We couldn't find any blog posts matching your search query "{searchQuery}".
                </p>
                {searchQuery && (
                  <Button onClick={handleClearSearch} variant="default">
                    Clear Search
                  </Button>
                )}
              </div>
            )}
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}