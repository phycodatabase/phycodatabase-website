import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import BreadcrumbNav from '@/components/BreadcrumbNav.jsx';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';
import { Image as ImageIcon, RefreshCw, ImageOff, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

function ImagesPage() {
  const navigate = useNavigate();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filtering and pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const perPage = 10; // Updated to 10 records per page

  // Debounce search term to prevent excessive API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1); // Reset to page 1 on new search
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    fetchPhotos();
  }, [page, debouncedSearch]);

  const fetchPhotos = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let filterString = '';
      if (debouncedSearch) {
        // Search by title or image_reference
        filterString = `title ~ "${debouncedSearch}" || image_reference ~ "${debouncedSearch}"`;
      }
      
      const result = await pb.collection('photos').getList(page, perPage, {
        filter: filterString,
        sort: '-created',
        $autoCancel: false
      });
      
      setPhotos(result.items);
      setTotalPages(result.totalPages || 1);
      setTotalItems(result.totalItems);
    } catch (err) {
      console.error('Error fetching photos:', err);
      setError(err.message || 'Failed to load photo gallery.');
      toast.error('Failed to load photos');
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoClick = (id) => {
    navigate(`/images/${id}`);
  };

  // Calculate viewing range for pagination display
  const startRecord = (page - 1) * perPage + 1;
  const endRecord = Math.min(page * perPage, totalItems);

  return (
    <>
      <Helmet>
        <title>Image List - PhycoDatabase</title>
        <meta name="description" content="Browse our collection of high-resolution algae photographs and field imagery in a detailed list view." />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-muted/10">
        <Header />

        <main className="flex-1 py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <BreadcrumbNav 
              items={[
                { label: 'Home', path: '/' },
                { label: 'Images', path: '/images' }
              ]} 
            />

            <div className="mt-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b pb-6">
              <div>
                <h1 className="text-4xl md:text-5xl font-bold mb-4 text-foreground tracking-tight">
                  Image Database
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl">
                  Explore our tabular collection of high-resolution algae photographs, microscopic imagery, and references.
                </p>
              </div>
              <div className="bg-card border shadow-sm rounded-xl px-5 py-4 flex flex-col items-center justify-center shrink-0 min-w-[160px]">
                <span className="text-xs uppercase tracking-wider font-semibold text-muted-foreground mb-1">Total Records</span>
                {loading && page === 1 ? (
                   <Skeleton className="h-8 w-16" />
                ) : (
                   <span className="text-3xl font-extrabold text-primary">{totalItems}</span>
                )}
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="mb-6 bg-card p-4 rounded-xl border shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="relative w-full max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search by title or reference..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full"
                />
              </div>
              {totalItems > 0 && !loading && (
                <div className="text-sm font-medium text-muted-foreground">
                  Showing <span className="text-foreground">{startRecord}-{endRecord}</span> of <span className="text-foreground">{totalItems}</span>
                </div>
              )}
            </div>

            <div className="bg-card rounded-2xl border shadow-sm overflow-hidden min-h-[500px] relative">
              {loading && photos.length === 0 ? (
                <div className="p-6 space-y-4">
                  <div className="flex gap-4 mb-6">
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-6 w-1/4" />
                  </div>
                  {Array.from({ length: 8 }).map((_, i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : error ? (
                <div className="py-24 flex flex-col items-center justify-center text-center px-4 absolute inset-0 bg-card">
                  <div className="h-20 w-20 bg-destructive/10 rounded-full flex items-center justify-center mb-6">
                    <ImageOff className="h-10 w-10 text-destructive" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">Failed to load images</h3>
                  <p className="text-muted-foreground max-w-md mx-auto mb-6">{error}</p>
                  <Button onClick={fetchPhotos} className="transition-all duration-200">
                    <RefreshCw className="mr-2 h-4 w-4" /> Try again
                  </Button>
                </div>
              ) : photos.length === 0 ? (
                <div className="py-24 flex flex-col items-center justify-center text-center px-4 absolute inset-0 bg-card">
                  <div className="h-20 w-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                    <ImageIcon className="h-10 w-10 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">No images found</h3>
                  <p className="text-muted-foreground max-w-md mx-auto mb-6">
                    {debouncedSearch 
                      ? "We couldn't find any images matching your search criteria." 
                      : "The image database is currently empty."}
                  </p>
                  {debouncedSearch && (
                    <Button variant="outline" onClick={() => setSearchTerm('')}>
                      Clear Search
                    </Button>
                  )}
                </div>
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div 
                    key={page + debouncedSearch}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-x-auto"
                  >
                    <Table>
                      <TableHeader className="bg-muted/50 border-b">
                        <TableRow className="hover:bg-transparent">
                          <TableHead className="w-[100px] font-semibold text-center">Preview</TableHead>
                          <TableHead className="min-w-[200px] font-semibold">Title</TableHead>
                          <TableHead className="min-w-[250px] font-semibold">Description</TableHead>
                          <TableHead className="font-semibold">Reference</TableHead>
                          <TableHead className="font-semibold">Resolution</TableHead>
                          <TableHead className="font-semibold">Created</TableHead>
                          <TableHead className="font-semibold text-right">Updated</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {photos.map((photo) => {
                          const thumbUrl = pb.files.getUrl(photo, photo.url_foto, { thumb: '100x100' });
                          const dateAdded = new Intl.DateTimeFormat('en-US', { 
                            year: 'numeric', month: 'short', day: 'numeric' 
                          }).format(new Date(photo.created));
                          const dateUpdated = new Intl.DateTimeFormat('en-US', { 
                            year: 'numeric', month: 'short', day: 'numeric' 
                          }).format(new Date(photo.updated));

                          return (
                            <TableRow 
                              key={photo.id} 
                              onClick={() => handlePhotoClick(photo.id)}
                              className="hover:bg-primary/5 transition-colors duration-200 cursor-pointer group"
                            >
                              <TableCell className="p-3">
                                <div className="w-16 h-16 rounded-md overflow-hidden bg-muted mx-auto border shadow-sm shrink-0">
                                  {thumbUrl ? (
                                    <img 
                                      src={thumbUrl} 
                                      alt={photo.title || 'Thumbnail'} 
                                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                      loading="lazy"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                      <ImageOff className="h-6 w-6 text-muted-foreground opacity-50" />
                                    </div>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className="font-medium text-foreground">
                                {photo.title || <span className="text-muted-foreground italic">Untitled</span>}
                              </TableCell>
                              <TableCell className="text-muted-foreground text-sm">
                                <div className="line-clamp-2 max-w-[300px]" title={photo.deskripsi_foto}>
                                  {photo.deskripsi_foto || '-'}
                                </div>
                              </TableCell>
                              <TableCell className="text-muted-foreground text-sm">
                                {photo.image_reference || '-'}
                              </TableCell>
                              <TableCell className="text-muted-foreground font-mono text-xs">
                                {photo.resolusi || '-'}
                              </TableCell>
                              <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                                {dateAdded}
                              </TableCell>
                              <TableCell className="text-right text-muted-foreground text-xs whitespace-nowrap">
                                {dateUpdated}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            {/* Pagination Controls */}
            {totalPages > 0 && !error && (
              <div className="flex flex-col sm:flex-row items-center justify-between mt-6 gap-4 bg-card p-4 rounded-xl border shadow-sm">
                <div className="text-sm text-muted-foreground">
                  Showing page <span className="font-semibold text-foreground">{page}</span> of <span className="font-semibold text-foreground">{totalPages}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1 || loading}
                    className="bg-card hover:bg-muted"
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                  </Button>
                  
                  <div className="hidden sm:flex items-center gap-1 mx-2">
                    {[...Array(Math.min(5, totalPages))].map((_, idx) => {
                      // Logic to show pages around current page
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = idx + 1;
                      } else if (page <= 3) {
                        pageNum = idx + 1;
                      } else if (page >= totalPages - 2) {
                        pageNum = totalPages - 4 + idx;
                      } else {
                        pageNum = page - 2 + idx;
                      }
                      
                      return (
                        <Button
                          key={pageNum}
                          variant={page === pageNum ? "default" : "ghost"}
                          size="sm"
                          onClick={() => setPage(pageNum)}
                          disabled={loading}
                          className={`w-9 h-9 p-0 ${page === pageNum ? "bg-primary text-primary-foreground pointer-events-none" : ""}`}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                  </div>

                  <Button
                    variant="outline"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages || loading || totalPages === 0}
                    className="bg-card hover:bg-muted"
                  >
                    Next <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}

          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}

export default ImagesPage;