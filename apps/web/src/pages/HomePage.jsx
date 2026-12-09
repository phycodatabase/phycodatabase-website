import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Database, Fingerprint, Map as MapIcon, Image as ImageIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import AlgaeDistributionMap from '@/components/AlgaeDistributionMap.jsx';
import HeaderSection from '@/components/HeaderSection.jsx';
import LatestAdditions from '@/components/LatestAdditions.jsx';
import LatestImageAdditions from '@/components/LatestImageAdditions.jsx';
import pb from '@/lib/pocketbaseClient.js';
import RenderErrorBoundary from '@/components/RenderErrorBoundary.jsx';

function HomePage() {
  const [totalRecords, setTotalRecords] = useState(0);
  const [uniqueTaxa, setUniqueTaxa] = useState(0);
  const [totalImages, setTotalImages] = useState(0);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setStatsLoading(true);

        const totalResPromise = pb.collection('algae').getList(1, 1, {
          $autoCancel: false
        });

        const taxaResPromise = pb.collection('algae').getFullList({
          fields: 'taxonId',
          $autoCancel: false
        });

        const imagesResPromise = pb.collection('photos').getList(1, 1, {
          $autoCancel: false
        });

        const [totalRes, taxaRes, imagesRes] = await Promise.all([
          totalResPromise,
          taxaResPromise,
          imagesResPromise
        ]);

        setTotalRecords(totalRes.totalItems);
        
        const uniqueIds = new Set(taxaRes.map(r => r.taxonId).filter(Boolean));
        setUniqueTaxa(uniqueIds.size);

        setTotalImages(imagesRes.totalItems);

      } catch (err) {
        console.error('Failed to fetch statistics:', err);
      } finally {
        setStatsLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <>
      <Helmet>
        <title>PhycoDatabase - Explore Indonesia's Algae Diversity</title>
        <meta name="description" content="Discover the remarkable diversity of algae in Indonesia. Access comprehensive taxonomic data, habitat information, and local research." />
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1">
          {/* Dynamic Header Section */}
          <RenderErrorBoundary name="header beranda"><HeaderSection /></RenderErrorBoundary>

          {/* Statistics Section */}
          <section className="py-12 bg-muted/30 border-y">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
                {/* Primary Large Card */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5 }} 
                  viewport={{ once: true }}
                  className="md:col-span-2"
                >
                  <Card className="bg-primary text-primary-foreground border-transparent shadow-lg h-full overflow-hidden relative">
                    <div className="absolute right-0 top-0 opacity-10 pointer-events-none transform translate-x-1/4 -translate-y-1/4">
                      <Database className="w-64 h-64" />
                    </div>
                    <CardContent className="p-8 flex flex-col justify-center h-full relative z-10">
                      <div className="w-12 h-12 rounded-xl bg-primary-foreground/20 flex items-center justify-center mb-6">
                        <Database className="w-6 h-6 text-primary-foreground" />
                      </div>
                      <p className="text-sm font-semibold text-primary-foreground/80 uppercase tracking-widest mb-2">
                        Total Database Records
                      </p>
                      {statsLoading ? (
                        <Skeleton className="h-12 w-32 bg-primary-foreground/20" />
                      ) : (
                        <h3 className="text-5xl font-extrabold tracking-tight">
                          {totalRecords.toLocaleString()}
                        </h3>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Secondary Cards */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5, delay: 0.1 }} 
                  viewport={{ once: true }}
                >
                  <Card className="bg-card border border-border/60 shadow-sm hover:shadow-md transition-all duration-300 h-full">
                    <CardContent className="p-6 flex flex-col justify-between h-full">
                      <div className="flex justify-between items-start mb-6">
                        <div className="w-10 h-10 rounded-lg bg-secondary/30 flex items-center justify-center shrink-0">
                          <Fingerprint className="w-5 h-5 text-secondary-foreground" />
                        </div>
                      </div>
                      <div>
                        {statsLoading ? (
                          <Skeleton className="h-10 w-24 mb-2" />
                        ) : (
                          <h3 className="text-4xl font-bold text-foreground mb-1">
                            {uniqueTaxa.toLocaleString()}
                          </h3>
                        )}
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          Taxa (Species/Forma)
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5, delay: 0.2 }} 
                  viewport={{ once: true }}
                >
                  <Card className="bg-card border border-border/60 shadow-sm hover:shadow-md transition-all duration-300 h-full group">
                    <CardContent className="p-6 flex flex-col justify-between h-full relative overflow-hidden">
                      <div className="flex justify-between items-start mb-6">
                        <div className="w-10 h-10 rounded-lg bg-accent/30 flex items-center justify-center shrink-0">
                          <ImageIcon className="w-5 h-5 text-accent-foreground" />
                        </div>
                      </div>
                      <div>
                        {statsLoading ? (
                          <Skeleton className="h-10 w-24 mb-2" />
                        ) : (
                          <h3 className="text-4xl font-bold text-foreground mb-1 group-hover:text-primary transition-colors">
                            {totalImages.toLocaleString()}
                          </h3>
                        )}
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          Total Images
                        </p>
                      </div>
                      <Link to="/images" className="absolute inset-0 z-20" aria-label="View all images" />
                    </CardContent>
                  </Card>
                </motion.div>
              </div>
            </div>
          </section>

          {/* Map Section */}
          <section className="py-20 bg-background">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} viewport={{ once: true }} className="mb-12 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-6">
                  <MapIcon className="w-8 h-8" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
                  Geographic Distribution
                </h2>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                  Explore the spatial distribution of our algae occurrence records. Interact with map clusters to zoom into specific regions.
                </p>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                whileInView={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.6, delay: 0.2 }} 
                viewport={{ once: true }} 
                className="relative w-full h-[500px] md:h-[600px]"
              >
                <AlgaeDistributionMap />
              </motion.div>
            </div>
          </section>

          {/* Two-Column Section: Features & Blog Highlights */}
          <section className="py-20 bg-muted/10 border-t">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-stretch w-full">
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5 }} 
                  viewport={{ once: true }}
                  className="bg-background rounded-3xl p-6 md:p-8 border border-border shadow-sm h-full"
                >
                  <RenderErrorBoundary name="entri gambar terbaru"><LatestImageAdditions /></RenderErrorBoundary>
                </motion.div>

                {/* Right Column: Latest Additions */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5, delay: 0.2 }} 
                  viewport={{ once: true }}
                  className="bg-background rounded-3xl p-6 md:p-8 border border-border shadow-sm h-full"
                >
                  <RenderErrorBoundary name="entri terbaru"><LatestAdditions /></RenderErrorBoundary>
                </motion.div>
                
              </div>
            </div>
          </section>
          
        </main>

        <Footer />
      </div>
    </>
  );
}

export default HomePage;