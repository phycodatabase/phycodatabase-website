import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BreadcrumbNav from '@/components/BreadcrumbNav';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { ExternalLink, BookOpen, Search, X, FilterX } from 'lucide-react';
import pb from '@/lib/pocketbaseClient';
import { toast } from 'sonner';

function ReferencesPage() {
  const [references, setReferences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalItems, setTotalItems] = useState(0);
  
  // Occurrence counts state
  const [counts, setCounts] = useState({});
  const [countsLoading, setCountsLoading] = useState(false);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedYear, setSelectedYear] = useState('all');
  const [selectedPublisher, setSelectedPublisher] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  // Options for filters
  const [filterOptions, setFilterOptions] = useState({
    years: [],
    publishers: [],
    types: []
  });

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch filter options once on mount
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const records = await pb.collection('references').getFullList({
          fields: 'tahun,penerbit,tipe_publikasi',
          $autoCancel: false
        });

        const years = new Set();
        const publishers = new Set();
        const types = new Set();

        records.forEach(r => {
          if (r.tahun) years.add(r.tahun.toString());
          if (r.penerbit) publishers.add(r.penerbit);
          if (r.tipe_publikasi) types.add(r.tipe_publikasi);
        });

        setFilterOptions({
          years: Array.from(years).sort((a, b) => b - a),
          publishers: Array.from(publishers).sort(),
          types: Array.from(types).sort()
        });
      } catch (error) {
        console.error('Error fetching filter options:', error);
      }
    };
    fetchOptions();
  }, []);

  const fetchReferences = useCallback(async () => {
    try {
      setLoading(true);
      
      let filterParts = [];
      
      if (debouncedSearch) {
        const searchStr = debouncedSearch.replace(/"/g, '\\"');
        filterParts.push(`(judul ~ "${searchStr}" || penulis ~ "${searchStr}" || tipe_publikasi ~ "${searchStr}")`);
      }
      
      if (selectedYear !== 'all') {
        filterParts.push(`tahun = ${selectedYear}`);
      }
      
      if (selectedPublisher !== 'all') {
        filterParts.push(`penerbit = "${selectedPublisher.replace(/"/g, '\\"')}"`);
      }
      
      if (selectedType !== 'all') {
        filterParts.push(`tipe_publikasi = "${selectedType.replace(/"/g, '\\"')}"`);
      }

      const filterString = filterParts.join(' && ');

      const result = await pb.collection('references').getList(1, 50, {
        sort: '-tahun,judul',
        filter: filterString,
        $autoCancel: false
      });

      setReferences(result.items);
      setTotalItems(result.totalItems);
      
      // Fetch occurrence counts for the newly loaded references
      setCountsLoading(true);
      const newCounts = {};
      
      await Promise.all(result.items.map(async (ref) => {
        try {
          const urlVal = ref.url || '';
          const countResult = await pb.collection('algae').getList(1, 1, {
            filter: 'publishedIn="' + urlVal + '"',
            $autoCancel: false
          });
          newCounts[ref.id] = countResult.totalItems;
        } catch (err) {
          console.error(`Error fetching count for reference ${ref.id}:`, err);
          newCounts[ref.id] = 0;
        }
      }));
      
      setCounts(newCounts);

    } catch (error) {
      console.error('Error fetching references:', error);
      toast.error('Failed to load references');
    } finally {
      setLoading(false);
      setCountsLoading(false);
    }
  }, [debouncedSearch, selectedYear, selectedPublisher, selectedType]);

  useEffect(() => {
    fetchReferences();
  }, [fetchReferences]);

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedYear('all');
    setSelectedPublisher('all');
    setSelectedType('all');
  };

  const hasActiveFilters = searchQuery || selectedYear !== 'all' || selectedPublisher !== 'all' || selectedType !== 'all';

  return (
    <>
      <Helmet>
        <title>Referensi - PhycoDatabase</title>
        <meta name="description" content="Browse scientific references and publications related to algae research and taxonomy." />
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 py-12 bg-muted/10">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
            <BreadcrumbNav 
              items={[
                { label: 'Home', href: '/' },
                { label: 'Referensi' }
              ]}
            />

            <div className="mb-8">
              <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight text-foreground">
                Scientific References
              </h1>
              <p className="text-lg text-muted-foreground">
                Explore our collection of scientific publications and resources
              </p>
            </div>

            {/* Filter Bar */}
            <div className="filter-bar-container mb-8 space-y-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by title, author, or type..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-10 bg-background"
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4">
                  <Select value={selectedYear} onValueChange={setSelectedYear}>
                    <SelectTrigger className="w-full sm:w-[140px] bg-background">
                      <SelectValue placeholder="Year" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Years</SelectItem>
                      {filterOptions.years.map(year => (
                        <SelectItem key={year} value={year}>{year}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger className="w-full sm:w-[160px] bg-background">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      {filterOptions.types.map(type => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={selectedPublisher} onValueChange={setSelectedPublisher}>
                    <SelectTrigger className="w-full sm:w-[180px] bg-background">
                      <SelectValue placeholder="Publisher" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Publishers</SelectItem>
                      {filterOptions.publishers.map(pub => (
                        <SelectItem key={pub} value={pub}>{pub}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border/50">
                <p className="text-sm text-muted-foreground font-medium">
                  {loading ? 'Searching...' : `${totalItems} reference${totalItems !== 1 ? 's' : ''} found`}
                </p>
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={clearAllFilters} className="h-8 text-muted-foreground hover:text-foreground">
                    <FilterX className="h-4 w-4 mr-2" />
                    Clear All
                  </Button>
                )}
              </div>
            </div>

            {/* Results */}
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i} className="shadow-sm">
                    <CardContent className="pt-6">
                      <Skeleton className="h-6 w-3/4 mb-3" />
                      <Skeleton className="h-4 w-1/2 mb-4" />
                      <div className="flex gap-2">
                        <Skeleton className="h-6 w-16 rounded-full" />
                        <Skeleton className="h-6 w-24 rounded-full" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : references.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="empty-state-container bg-card shadow-sm"
              >
                <BookOpen className="h-16 w-16 text-muted-foreground/50 mb-4" />
                <h3 className="text-xl font-semibold mb-2 text-foreground">No references found</h3>
                <p className="text-muted-foreground mb-6 max-w-md">
                  We couldn't find any references matching your current search and filter criteria.
                </p>
                {hasActiveFilters && (
                  <Button onClick={clearAllFilters} variant="outline">
                    Clear Filters
                  </Button>
                )}
              </motion.div>
            ) : (
              <div className="space-y-4">
                {references.map((reference, index) => (
                  <motion.div
                    key={reference.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <Card className="hover:shadow-md transition-all duration-200 border-border/50">
                      <CardContent className="pt-6">
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold mb-2 text-foreground flex flex-wrap items-center gap-2">
                              <span>{reference.judul}</span>
                              {countsLoading ? (
                                <Skeleton className="h-5 w-24 rounded-full inline-block" />
                              ) : (
                                <Badge variant="secondary" className="font-normal text-xs text-muted-foreground bg-muted border-transparent">
                                  {counts[reference.id] !== undefined ? counts[reference.id] : 0} Occurrences
                                </Badge>
                              )}
                            </h3>
                            <p className="text-muted-foreground mb-3 leading-relaxed">
                              {reference.penulis}
                            </p>
                            <div className="flex flex-wrap gap-2 mb-3">
                              {reference.tahun && (
                                <Badge variant="secondary" className="bg-secondary/50">
                                  {reference.tahun}
                                </Badge>
                              )}
                              {reference.tipe_publikasi && (
                                <Badge variant="outline" className="border-primary/20 text-primary">
                                  {reference.tipe_publikasi}
                                </Badge>
                              )}
                            </div>
                            {reference.penerbit && (
                              <p className="text-sm text-muted-foreground">
                                Publisher: <span className="font-medium text-foreground/80">{reference.penerbit}</span>
                              </p>
                            )}
                          </div>
                          {reference.url && (
                            <Button asChild variant="outline" size="sm" className="shrink-0 group">
                              <a 
                                href={reference.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="flex items-center gap-2"
                              >
                                View source
                                <ExternalLink className="h-4 w-4 group-hover:text-primary transition-colors" />
                              </a>
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}

export default ReferencesPage;