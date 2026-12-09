import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import BreadcrumbNav from '@/components/BreadcrumbNav.jsx';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, ArrowRight, Calendar, AlertCircle, RefreshCw, Maximize2, Download, Link2, Tag, ChevronRight } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';

function PhotoDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [prevPhotoId, setPrevPhotoId] = useState(null);
  const [nextPhotoId, setNextPhotoId] = useState(null);
  const [relatedAlgae, setRelatedAlgae] = useState(null);

  useEffect(() => {
    fetchPhotoData();
  }, [id]);

  const fetchPhotoData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const record = await pb.collection('photos').getOne(id, { $autoCancel: false });
      setPhoto(record);

      // Fetch related algae if taxonId is present
      if (record.taxonId) {
        try {
          const algaeResult = await pb.collection('algae').getList(1, 1, {
            filter: `taxonId="${record.taxonId}"`,
            $autoCancel: false
          });
          if (algaeResult.items.length > 0) {
            setRelatedAlgae(algaeResult.items[0]);
          }
        } catch (algaeErr) {
          console.error('Error fetching related algae:', algaeErr);
        }
      }

      // Fetch adjacent photos for navigation
      const [nextList, prevList] = await Promise.all([
        pb.collection('photos').getList(1, 1, { filter: `created < "${record.created}"`, sort: '-created', $autoCancel: false }),
        pb.collection('photos').getList(1, 1, { filter: `created > "${record.created}"`, sort: '+created', $autoCancel: false })
      ]);

      setNextPhotoId(nextList.items[0]?.id || null);
      setPrevPhotoId(prevList.items[0]?.id || null);

    } catch (err) {
      console.error('Error fetching photo:', err);
      setError('The requested photo could not be found or a network error occurred.');
      toast.error('Failed to load photo details');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(new Date(dateString));
  };

  const handleDownload = () => {
    if (!photo) return;
    const url = pb.files.getUrl(photo, photo.url_foto);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-muted/10">
        <Header />
        <main className="flex-1 py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <Skeleton className="h-8 w-64" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <Skeleton className="h-[60vh] w-full rounded-2xl" />
              </div>
              <div className="space-y-6">
                <Skeleton className="h-[400px] w-full rounded-2xl" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !photo) {
    return (
      <div className="min-h-screen flex flex-col bg-muted/10">
        <Header />
        <main className="flex-1 py-24 flex items-center justify-center">
          <div className="text-center max-w-md px-4 bg-card p-10 rounded-2xl border shadow-sm">
            <div className="w-16 h-16 bg-destructive/10 text-destructive flex items-center justify-center rounded-full mx-auto mb-6">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold mb-3 text-foreground">Photo Not Found</h2>
            <p className="text-muted-foreground mb-8 leading-relaxed">{error}</p>
            <div className="flex justify-center gap-4">
              <Button variant="outline" onClick={() => navigate('/images')}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Gallery
              </Button>
              <Button onClick={fetchPhotoData}>
                <RefreshCw className="w-4 h-4 mr-2" /> Retry
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const fullImageUrl = pb.files.getUrl(photo, photo.url_foto);
  const displayTitle = photo.title || 'Untitled Image';

  return (
    <>
      <Helmet>
        <title>{displayTitle} - PhycoDatabase</title>
        <meta name="description" content={photo.deskripsi_foto || 'High-resolution algae imagery'} />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-muted/10">
        <Header />

        <main className="flex-1 py-8 md:py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <BreadcrumbNav 
                items={[
                  { label: 'Home', path: '/' },
                  { label: 'Images', path: '/images' },
                  { label: 'Details' }
                ]}
              />
              
              <div className="flex items-center gap-3">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => navigate(`/images/${prevPhotoId}`)} 
                  disabled={!prevPhotoId}
                  className="bg-card"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" /> Prev
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => navigate(`/images/${nextPhotoId}`)} 
                  disabled={!nextPhotoId}
                  className="bg-card"
                >
                  Next <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              
              {/* Left/Main Column - Image */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-black/5 rounded-2xl overflow-hidden shadow-md border relative group aspect-auto min-h-[50vh] flex items-center justify-center">
                  <img 
                    src={fullImageUrl} 
                    alt={photo.title || photo.deskripsi_foto || 'Algae record image'} 
                    className="w-full h-auto max-h-[75vh] object-contain"
                  />
                  <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button size="icon" variant="secondary" className="bg-background/80 backdrop-blur-md hover:bg-background" onClick={handleDownload} title="Open original size">
                      <Maximize2 className="h-4 w-4 text-foreground" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Right Column - Metadata */}
              <div className="space-y-6">
                
                {/* Related Algae Card */}
                {photo.taxonId && (
                  <Card className="shadow-sm border-primary/20 bg-primary/5">
                    <CardContent className="pt-6 pb-6">
                      <h4 className="text-sm font-semibold text-primary uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Tag className="w-4 h-4" /> Taxonomic Link
                      </h4>
                      <div className="flex flex-col gap-3">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Taxon ID</p>
                          <p className="font-mono text-sm bg-background px-2 py-1 rounded inline-block border border-border/50">
                            {photo.taxonId}
                          </p>
                        </div>
                        {relatedAlgae && (
                          <div className="mt-2">
                            <p className="text-xs text-muted-foreground mb-1.5">Linked Species</p>
                            <Button 
                              variant="outline" 
                              className="w-full justify-between hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-300"
                              onClick={() => navigate(`/algae/${relatedAlgae.id}`)}
                            >
                              <span className="italic truncate">{relatedAlgae.scientificName}</span>
                              <ChevronRight className="w-4 h-4 shrink-0" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card className="shadow-sm border-border">
                  <CardHeader className="bg-muted/30 border-b pb-4">
                    <CardTitle className="text-xl">Image Details</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="space-y-6">
                      
                      <div>
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                          Title
                        </h4>
                        <p className="text-lg font-medium text-foreground leading-relaxed">
                          {displayTitle}
                        </p>
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                          Description
                        </h4>
                        <p className="text-base text-foreground leading-relaxed">
                          {photo.deskripsi_foto || <span className="text-muted-foreground italic">No description provided.</span>}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                        <div className="col-span-2">
                          <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5">
                            <Link2 className="w-3.5 h-3.5" /> Image Reference
                          </h4>
                          <p className="text-base break-words">
                            {photo.image_reference || <span className="text-muted-foreground italic">No reference</span>}
                          </p>
                        </div>
                        <div className="pt-2">
                          <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                            Resolution
                          </h4>
                          <p className="text-base font-mono">
                            {photo.resolusi || 'Unknown'}
                          </p>
                        </div>
                        <div className="pt-2">
                          <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" /> Added
                          </h4>
                          <p className="text-base">
                            {formatDate(photo.created)}
                          </p>
                        </div>
                      </div>

                      <div className="pt-6">
                        <Button className="w-full" onClick={handleDownload}>
                          <Download className="w-4 h-4 mr-2" /> Download Original
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}

export default PhotoDetailPage;