import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import BreadcrumbNav from '@/components/BreadcrumbNav.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw, Calendar, MapPin, Tag, BookOpen, User, Info, Book, Image as ImageIcon, ImageOff, Sparkles, Link as LinkIcon, ChevronRight, Layers } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';

function AlgaeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [alga, setAlga] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [relatedPhotos, setRelatedPhotos] = useState([]);
  const [photosLoading, setPhotosLoading] = useState(false);

  const [relatedAlgae, setRelatedAlgae] = useState([]);
  const [relatedAlgaeLoading, setRelatedAlgaeLoading] = useState(false);

  const [relatedSpecies, setRelatedSpecies] = useState([]);
  const [relatedSpeciesLoading, setRelatedSpeciesLoading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchAlgaeDetails();
    } else {
      setError('Invalid record ID provided in URL.');
      setLoading(false);
    }
  }, [id]);

  const fetchAlgaeDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const algaRecord = await pb.collection('algae').getOne(id, { $autoCancel: false });
      setAlga(algaRecord);

      // Fetch related photos and related occurrences if taxonId is present
      if (algaRecord.taxonId) {
        fetchRelatedPhotos(algaRecord.taxonId);
        fetchRelatedOccurrences(algaRecord.taxonId, algaRecord.id);
      }
      
      // Fetch related species by genus
      if (algaRecord.genus) {
        fetchRelatedSpecies(algaRecord.genus, algaRecord.scientificName);
      }

    } catch (err) {
      console.error('Error fetching algae details:', err);
      setError(err.message || 'Failed to load algae record. The item might not exist or there is a network issue.');
      toast.error('Failed to load algae details');
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedPhotos = async (taxonId) => {
    try {
      setPhotosLoading(true);
      const result = await pb.collection('photos').getList(1, 50, {
        filter: `taxonId="${taxonId}"`,
        $autoCancel: false
      });
      setRelatedPhotos(result.items);
    } catch (err) {
      console.error('Error fetching related photos:', err);
    } finally {
      setPhotosLoading(false);
    }
  };

  const fetchRelatedOccurrences = async (taxonId, currentId) => {
    try {
      setRelatedAlgaeLoading(true);
      const result = await pb.collection('algae').getList(1, 5, {
        filter: `taxonId="${taxonId}" && id!="${currentId}"`,
        sort: '-created',
        $autoCancel: false
      });
      setRelatedAlgae(result.items);
    } catch (err) {
      console.error('Error fetching related occurrences:', err);
    } finally {
      setRelatedAlgaeLoading(false);
    }
  };

  const fetchRelatedSpecies = async (genus, currentScientificName) => {
    if (!genus) return;
    try {
      setRelatedSpeciesLoading(true);
      const result = await pb.collection('algae').getList(1, 200, {
        filter: `genus="${genus}"`,
        $autoCancel: false
      });
      
      // Group by scientificName
      const speciesMap = {};
      result.items.forEach(item => {
        if (item.scientificName && item.scientificName !== currentScientificName) {
          if (!speciesMap[item.scientificName]) {
            speciesMap[item.scientificName] = { 
              scientificName: item.scientificName, 
              genus: item.genus, 
              id: item.id, 
              count: 0 
            };
          }
          speciesMap[item.scientificName].count++;
        }
      });
      
      // Sort by count descending and take top 5
      const related = Object.values(speciesMap)
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);
        
      setRelatedSpecies(related);
    } catch (err) {
      console.error('Error fetching related species:', err);
    } finally {
      setRelatedSpeciesLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    try {
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }).format(new Date(dateString));
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <main className="flex-1 py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-8 max-w-7xl">
            <Skeleton className="h-8 w-64" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <Skeleton className="h-16 w-3/4" />
                <Skeleton className="h-[250px] w-full" />
                <Skeleton className="h-[250px] w-full" />
              </div>
              <div className="space-y-6">
                <Skeleton className="h-[400px] w-full" />
                <Skeleton className="h-[300px] w-full" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (error || !alga) {
    return (
      <>
        <Header />
        <main className="flex-1 py-24 flex items-center justify-center">
          <div className="text-center max-w-md px-4">
            <div className="w-16 h-16 bg-destructive/10 text-destructive flex items-center justify-center rounded-full mx-auto mb-4">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Record Not Found</h2>
            <p className="text-muted-foreground mb-6">{error || 'The requested algae record could not be found.'}</p>
            <Button onClick={fetchAlgaeDetails}>
              <RefreshCw className="w-4 h-4 mr-2" /> Retry
            </Button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const isEndemic = alga.endemicStatus && (
    alga.endemicStatus.toLowerCase().includes('endemic') || 
    alga.endemicStatus.toLowerCase().includes('indonesia')
  );

  return (
    <>
      <Helmet>
        <title>{`${alga.scientificName} - PhycoDatabase`}</title>
        <meta name="description" content={`Darwin Core occurrence record for ${alga.scientificName}`} />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-muted/10">
        <Header />

        <main className="flex-1 py-8 md:py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <BreadcrumbNav 
              items={[
                { label: 'Home', path: '/' },
                { label: 'Catalog', path: '/catalog' },
                { label: alga.scientificName }
              ]}
            />

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              
              {/* MAIN CONTENT */}
              <div className="lg:col-span-2 space-y-8">
                {/* Header Title Block */}
                <div>
                  <div className="flex flex-wrap items-center gap-3 mb-3">
                    <Badge variant="secondary" className="px-3 py-1 font-medium bg-primary/10 text-primary hover:bg-primary/20">
                      <Tag className="w-3.5 h-3.5 mr-1.5" />
                      {alga.taxonRank || 'Species'}
                    </Badge>
                    
                    {isEndemic && (
                      <span className="badge-endemic animate-in fade-in zoom-in duration-300">
                        <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                        Endemic Species
                      </span>
                    )}

                    {alga.occurrenceID && (
                      <span className="text-sm font-mono text-muted-foreground bg-muted px-2 py-1 rounded">
                        {alga.occurrenceID}
                      </span>
                    )}
                  </div>
                  <h1 className="text-4xl md:text-5xl font-extrabold italic text-foreground leading-tight tracking-tight mb-4">
                    {alga.scientificName}
                  </h1>
                </div>

                {/* TAXONOMY */}
                <Card className="shadow-sm border-border overflow-hidden">
                  <CardHeader className="border-b bg-muted/20">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <BookOpen className="w-5 h-5 opacity-90" /> Taxonomy
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <dl className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-6">
                      <div className="sm:col-span-2 md:col-span-3">
                        <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Scientific Name Authorship</dt>
                        <dd className="mt-1.5 text-base font-medium">{alga.scientificNameAuthorship || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Kingdom</dt>
                        <dd className="mt-1.5 text-base font-medium">{alga.kingdom || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Phylum</dt>
                        <dd className="mt-1.5 text-base font-medium">{alga.phylum || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Class</dt>
                        <dd className="mt-1.5 text-base font-medium">{alga.class || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Order</dt>
                        <dd className="mt-1.5 text-base font-medium">{alga.order || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Family</dt>
                        <dd className="mt-1.5 text-base font-medium">{alga.family || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Genus</dt>
                        <dd className="mt-1.5 text-base font-medium italic">{alga.genus || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Specific Epithet</dt>
                        <dd className="mt-1.5 text-base font-medium italic">{alga.specificEpithet || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Taxon Rank</dt>
                        <dd className="mt-1.5 text-base font-medium">{alga.taxonRank || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Taxon ID</dt>
                        <dd className="mt-1.5 text-base font-medium font-mono text-sm">{alga.taxonId || '-'}</dd>
                      </div>
                    </dl>
                  </CardContent>
                </Card>

                {/* LOCATION */}
                <Card className="shadow-sm border-border overflow-hidden">
                  <CardHeader className="border-b bg-muted/20">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <MapPin className="w-5 h-5 opacity-90" /> Location
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <dl className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-6">
                      <div className="sm:col-span-2 md:col-span-3">
                        <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Locality</dt>
                        <dd className="mt-1.5 text-base font-medium">{alga.locality || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Waterbody</dt>
                        <dd className="mt-1.5 text-base font-medium">{alga.waterbody || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Habitat</dt>
                        <dd className="mt-1.5 text-base font-medium">{alga.habitat || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">County</dt>
                        <dd className="mt-1.5 text-base font-medium">{alga.county || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">State/Province</dt>
                        <dd className="mt-1.5 text-base font-medium">{alga.stateProvince || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Island</dt>
                        <dd className="mt-1.5 text-base font-medium">{alga.island || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Country Code</dt>
                        <dd className="mt-1.5 text-base font-medium">{alga.countryCode || '-'}</dd>
                      </div>
                      <div className="sm:col-span-2 md:col-span-2">
                        <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Coordinates</dt>
                        <dd className="mt-1.5 text-base font-medium font-mono text-sm">
                          {alga.decimalLatitude && alga.decimalLongitude 
                            ? `${alga.decimalLatitude}, ${alga.decimalLongitude}` 
                            : '-'}
                        </dd>
                      </div>
                    </dl>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* EVENT */}
                  <Card className="shadow-sm border-border overflow-hidden">
                    <CardHeader className="border-b bg-muted/20">
                      <CardTitle className="text-xl flex items-center gap-2">
                        <Calendar className="w-5 h-5 opacity-90" /> Event
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <dl className="space-y-6">
                        <div>
                          <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Event Date</dt>
                          <dd className="mt-1.5 text-base font-medium">{formatDate(alga.eventDate)}</dd>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Year</dt>
                            <dd className="mt-1.5 text-base font-medium">{alga.year || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Month</dt>
                            <dd className="mt-1.5 text-base font-medium">{alga.month || '-'}</dd>
                          </div>
                        </div>
                      </dl>
                    </CardContent>
                  </Card>

                  {/* IDENTIFICATION */}
                  <Card className="shadow-sm border-border overflow-hidden">
                    <CardHeader className="border-b bg-muted/20">
                      <CardTitle className="text-xl flex items-center gap-2">
                        <User className="w-5 h-5 opacity-90" /> Identification
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <dl className="space-y-6">
                        <div>
                          <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Recorded By</dt>
                          <dd className="mt-1.5 text-base font-medium">{alga.recordedBy || '-'}</dd>
                        </div>
                        <div>
                          <dt className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Identified By</dt>
                          <dd className="mt-1.5 text-base font-medium">{alga.identifiedBy || '-'}</dd>
                        </div>
                      </dl>
                    </CardContent>
                  </Card>
                </div>

                {/* PUBLICATION */}
                <Card className="shadow-sm border-border overflow-hidden">
                  <CardHeader className="border-b bg-muted/20">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <Book className="w-5 h-5 opacity-90" /> Publication
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    {alga.publishedIn ? (
                      <p className="text-base text-foreground leading-relaxed whitespace-pre-wrap">
                        {alga.publishedIn}
                      </p>
                    ) : (
                      <p className="text-muted-foreground italic">No publication reference</p>
                    )}
                  </CardContent>
                </Card>

                {/* REMARKS */}
                <Card className="shadow-sm border-border overflow-hidden">
                  <CardHeader className="border-b bg-muted/20">
                    <CardTitle className="text-xl flex items-center gap-2">
                      <Info className="w-5 h-5 opacity-90" /> Remarks
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <p className="text-base text-foreground leading-relaxed whitespace-pre-wrap">
                      {alga.remarks || <span className="text-muted-foreground italic">No remarks provided.</span>}
                    </p>
                  </CardContent>
                </Card>

                {/* RELATED IMAGES SECTION */}
                {alga.taxonId && (
                  <Card className="shadow-sm border-border overflow-hidden">
                    <CardHeader className="border-b bg-muted/20">
                      <CardTitle className="text-xl flex items-center gap-2">
                        <ImageIcon className="w-5 h-5 opacity-90" /> Related Images
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                      {photosLoading ? (
                        <div className="related-images-grid">
                          {[1, 2, 3, 4].map((i) => (
                            <Skeleton key={i} className="aspect-square w-full rounded-xl" />
                          ))}
                        </div>
                      ) : relatedPhotos.length > 0 ? (
                        <div className="related-images-grid">
                          {relatedPhotos.map(photo => {
                            const thumbUrl = pb.files.getUrl(photo, photo.url_foto, { thumb: '300x300' });
                            return (
                              <div 
                                key={photo.id} 
                                className="photo-grid-item"
                                onClick={() => navigate(`/images/${photo.id}`)}
                                role="button"
                                tabIndex={0}
                                aria-label={`View photo ${photo.title || 'Untitled'}`}
                              >
                                <img 
                                  src={thumbUrl} 
                                  alt={photo.title || 'Algae Specimen'} 
                                  loading="lazy"
                                />
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                          <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-4">
                            <ImageOff className="w-6 h-6 text-muted-foreground" />
                          </div>
                          <h4 className="text-lg font-medium text-foreground mb-1">No Images Found</h4>
                          <p className="text-sm text-muted-foreground">
                            There are no images linked to Taxon ID: {alga.taxonId} yet.
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* SIDE PANEL: RELATED DATA */}
              <div className="lg:col-span-1 space-y-8">
                {/* RELATED OCCURRENCES */}
                <Card className="shadow-sm border-border overflow-hidden sticky top-24">
                  <CardHeader className="border-b bg-muted/20">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <LinkIcon className="w-5 h-5 opacity-90" /> Related Occurrences
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    {relatedAlgaeLoading ? (
                      <div className="p-4 space-y-4">
                        {[1, 2, 3].map(i => (
                          <div key={i} className="flex gap-3">
                            <Skeleton className="w-12 h-12 rounded-md shrink-0" />
                            <div className="space-y-2 flex-1">
                              <Skeleton className="h-4 w-full" />
                              <Skeleton className="h-3 w-2/3" />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : relatedAlgae.length > 0 ? (
                      <div className="divide-y divide-border">
                        {relatedAlgae.map(related => {
                          const photo = relatedPhotos.find(p => p.taxonId === related.taxonId);
                          const thumbUrl = photo ? pb.files.getUrl(photo, photo.url_foto, { thumb: '100x100' }) : null;

                          return (
                            <Link 
                              key={related.id} 
                              to={`/algae/${related.id}`}
                              className="flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors group"
                            >
                              <div className="w-12 h-12 rounded-md bg-muted flex items-center justify-center shrink-0 overflow-hidden border">
                                {thumbUrl ? (
                                  <img src={thumbUrl} alt={related.scientificName} className="w-full h-full object-cover" />
                                ) : (
                                  <ImageIcon className="w-5 h-5 text-muted-foreground/50" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold italic text-foreground truncate group-hover:text-primary transition-colors">
                                  {related.scientificName}
                                </p>
                                <p className="text-xs text-muted-foreground font-mono truncate mt-0.5">
                                  {related.occurrenceID || 'No ID'}
                                </p>
                              </div>
                              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                            </Link>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="p-6 text-center">
                        <p className="text-sm text-muted-foreground">No other occurrences found for this taxon.</p>
                      </div>
                    )}
                    {relatedAlgae.length > 0 && (
                      <div className="p-4 border-t bg-muted/10">
                        <Button variant="outline" className="w-full text-sm" onClick={() => navigate(`/catalog?search=${alga.taxonId}`)}>
                          View all related
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* RELATED SPECIES (SAME GENUS) */}
                {alga.genus && (
                  <Card className="shadow-sm border-border overflow-hidden">
                    <CardHeader className="border-b bg-muted/20">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Layers className="w-5 h-5 opacity-90" /> Related Species
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                      {relatedSpeciesLoading ? (
                        <div className="p-4 space-y-4">
                          {[1, 2, 3].map(i => (
                            <div key={i} className="space-y-2">
                              <Skeleton className="h-4 w-full" />
                              <Skeleton className="h-3 w-1/2" />
                            </div>
                          ))}
                        </div>
                      ) : relatedSpecies.length > 0 ? (
                        <div className="divide-y divide-border">
                          {relatedSpecies.map((species, idx) => (
                            <Link 
                              key={idx} 
                              to={`/catalog?search=${encodeURIComponent(species.scientificName)}`}
                              className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors group"
                            >
                              <div className="flex-1 min-w-0 pr-4">
                                <p className="text-sm font-semibold italic text-foreground truncate group-hover:text-primary transition-colors">
                                  {species.scientificName}
                                </p>
                                <p className="text-xs text-muted-foreground truncate mt-0.5">
                                  Genus: <span className="italic">{species.genus}</span>
                                </p>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <Badge variant="secondary" className="font-mono text-xs">
                                  {species.count} {species.count === 1 ? 'record' : 'records'}
                                </Badge>
                                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                              </div>
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <div className="p-6 text-center">
                          <p className="text-sm text-muted-foreground">No other related species found in the same genus.</p>
                        </div>
                      )}
                      {relatedSpecies.length > 0 && (
                        <div className="p-4 border-t bg-muted/10">
                          <Button variant="outline" className="w-full text-sm" onClick={() => navigate(`/catalog?search=${alga.genus}`)}>
                            View all in Genus {alga.genus}
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>

            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}

export default AlgaeDetailPage;