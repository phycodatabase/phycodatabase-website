import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import HeaderEditModal from './HeaderEditModal.jsx';
import BlogCarousel from './BlogCarousel.jsx';
import pb from '@/lib/pocketbaseClient.js';

export default function HeaderSection() {
  const [headerData, setHeaderData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(pb.authStore.isValid);

  useEffect(() => {
    const unsubscribe = pb.authStore.onChange((token) => {
      setIsAuthenticated(!!token);
    });
    return () => unsubscribe();
  }, []);

  const fetchHeaderContent = async () => {
    try {
      setLoading(true);
      const records = await pb.collection('header_content').getList(1, 1, {
        sort: '-created',
        $autoCancel: false
      });
      
      if (records.items.length > 0) {
        setHeaderData(records.items[0]);
      }
    } catch (error) {
      console.error('Error fetching header content:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHeaderContent();
  }, []);

  const handleEditSuccess = (updatedRecord) => {
    setHeaderData(updatedRecord);
  };

  if (loading) {
    return (
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-muted/20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-20">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <Skeleton className="h-16 md:h-24 w-3/4 mx-auto rounded-xl" />
            <Skeleton className="h-6 md:h-8 w-full max-w-2xl mx-auto rounded-lg" />
            <Skeleton className="h-6 md:h-8 w-5/6 max-w-2xl mx-auto rounded-lg" />
            <div className="flex justify-center gap-4 pt-8">
              <Skeleton className="h-12 w-40 rounded-lg" />
              <Skeleton className="h-12 w-40 rounded-lg" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  // If no data or not active, and user is not admin, show fallback or nothing
  if ((!headerData || !headerData.is_active) && !isAuthenticated) {
    return null; // Or a default fallback hero
  }

  const bannerFile = Array.isArray(headerData?.banner_image) ? headerData.banner_image[0] : headerData?.banner_image;
  const imageUrl = typeof bannerFile === 'string' && bannerFile
    ? pb.files.getUrl(headerData, bannerFile)
    : null;

  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden group">
      {/* Background Image with Gradient Overlay */}
      <div className="absolute inset-0 z-0" style={{
        backgroundImage: imageUrl ? `url(${imageUrl})` : 'none',
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}>
        <div className="hero-gradient-overlay" />
      </div>

      {/* Admin Edit Button */}
      {isAuthenticated && (
        <div className="absolute top-6 right-6 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={() => setIsEditModalOpen(true)}
            className="shadow-lg"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit Header
          </Button>
        </div>
      )}

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.6 }} 
          className="w-full text-center lg:text-left"
        >
          {!headerData?.is_active && isAuthenticated && (
            <div className="inline-block mb-6 px-3 py-1 bg-destructive/10 text-destructive text-sm font-medium rounded-full">
              Currently Hidden from Public
            </div>
          )}
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold mb-6 text-foreground tracking-tight" style={{ letterSpacing: '-0.02em' }}>
            {headerData?.title || "Welcome to Our Platform"}
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-10 leading-relaxed max-w-2xl mx-auto">
            {headerData?.description || "Discover the latest research and insights on algae biodiversity and marine ecosystems."}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <Button asChild size="lg" className="text-lg shadow-lg hover:shadow-xl transition-all duration-300">
              <Link to="/catalog">
                Explore Catalog
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="text-lg border-primary/20 hover:bg-accent hover:text-primary transition-all duration-300">
              <Link to="/contribute">
                Contribute
              </Link>
            </Button>
          </div>
        </motion.div>

        {/* Blog Article Carousel */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="w-full"
        >
          <BlogCarousel />
        </motion.div>
        </div>
      </div>

      <HeaderEditModal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)} 
        headerData={headerData}
        onSuccess={handleEditSuccess}
      />
    </section>
  );
}