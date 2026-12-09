import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import FilterBar from '@/components/FilterBar.jsx';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';
import { Database, SearchX, RefreshCw, ChevronLeft, ChevronRight, Activity } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

function CatalogPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [algae, setAlgae] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Pagination - Updated to 50 items per page
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalFilteredItems, setTotalFilteredItems] = useState(0);
  const itemsPerPage = 50;

  // Filters initialized from URL if available
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [searchOccurrenceId, setSearchOccurrenceId] = useState('');
  const [searchTaxonId, setSearchTaxonId] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [sortOrder, setSortOrder] = useState('scientificName');
  
  // Debounced search values
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
  const [debouncedOccurrenceId, setDebouncedOccurrenceId] = useState('');
  const [debouncedTaxonId, setDebouncedTaxonId] = useState('');
  const [debouncedLocation, setDebouncedLocation] = useState('');

  const [selectedPhylum, setSelectedPhylum] = useState('all');
  const [selectedClass, setSelectedClass] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState('all');
  const [selectedFamily, setSelectedFamily] = useState('all');
  const [selectedGenus, setSelectedGenus] = useState('all');
  const [selectedState, setSelectedState] = useState('all');
  const [selectedCounty, setSelectedCounty] = useState('all');

  // Filter Options
  const [phylums, setPhylums] = useState([]);
  const [classes, setClasses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [families, setFamilies] = useState([]);
  const [genuses, setGenuses] = useState([]);
  const [states, setStates] = useState([]);
  const [counties, setCounties] = useState([]);

  // Debounce effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setDebouncedOccurrenceId(searchOccurrenceId);
      setDebouncedTaxonId(searchTaxonId);
      setDebouncedLocation(searchLocation);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm, searchOccurrenceId, searchTaxonId, searchLocation]);

  // Sync search term from URL query parameter
  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    if (urlSearch !== searchTerm) {
      setSearchTerm(urlSearch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const getFilterString = () => {
    const filters = [];
    if (debouncedSearchTerm) {
      const safeSearch = debouncedSearchTerm.replace(/"/g, '\\"');
      filters.push(`(scientificName ~ "${safeSearch}" || genus ~ "${safeSearch}" || family ~ "${safeSearch}")`);
    }
    if (debouncedOccurrenceId) {
      const safeId = debouncedOccurrenceId.replace(/"/g, '\\"');
      filters.push(`occurrenceID ~ "${safeId}"`);
    }
    if (debouncedTaxonId) {
      const safeTaxon = debouncedTaxonId.replace(/"/g, '\\"');
      filters.push(`taxonId ~ "${safeTaxon}"`);
    }
    if (debouncedLocation) {
      const safeLoc = debouncedLocation.replace(/"/g, '\\"');
      filters.push(`(stateProvince ~ "${safeLoc}" || locality ~ "${safeLoc}" || county ~ "${safeLoc}")`);
    }
    
    if (selectedPhylum !== 'all') filters.push(`phylum = "${selectedPhylum}"`);
    if (selectedClass !== 'all') filters.push(`class = "${selectedClass}"`);
    if (selectedOrder !== 'all') filters.push(`order = "${selectedOrder}"`);
    if (selectedFamily !== 'all') filters.push(`family = "${selectedFamily}"`);
    if (selectedGenus !== 'all') filters.push(`genus = "${selectedGenus}"`);
    if (selectedState !== 'all') filters.push(`stateProvince = "${selectedState}"`);
    if (selectedCounty !== 'all') filters.push(`county = "${selectedCounty}"`);
    return filters.length > 0 ? filters.join(' && ') : '';
  };

  // Reset page to 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearchTerm, debouncedOccurrenceId, debouncedTaxonId, debouncedLocation, sortOrder, selectedPhylum, selectedClass, selectedOrder, selectedFamily, selectedGenus, selectedState, selectedCounty]);

  // Fetch filtered data
  useEffect(() => {
    fetchAlgae();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, debouncedSearchTerm, debouncedOccurrenceId, debouncedTaxonId, debouncedLocation, sortOrder, selectedPhylum, selectedClass, selectedOrder, selectedFamily, selectedGenus, selectedState, selectedCounty]);

  const fetchAlgae = async () => {
    try {
      setLoading(true);
      setError(null);
      const filterString = getFilterString();
      const result = await pb.collection('algae').getList(page, itemsPerPage, {
        filter: filterString,
        sort: sortOrder,
        $autoCancel: false
      });
      setAlgae(result.items);
      setTotalPages(result.totalPages);
      setTotalFilteredItems(result.totalItems);

      // Extract unique values for filters from current subset to allow progressive drill-down
      const uniquePhylums = [...new Set(result.items.map(a => a.phylum).filter(Boolean))].sort();
      const uniqueClasses = [...new Set(result.items.map(a => a.class).filter(Boolean))].sort();
      const uniqueOrders = [...new Set(result.items.map(a => a.order).filter(Boolean))].sort();
      const uniqueFamilies = [...new Set(result.items.map(a => a.family).filter(Boolean))].sort();
      const uniqueGenuses = [...new Set(result.items.map(a => a.genus).filter(Boolean))].sort();
      const uniqueStates = [...new Set(result.items.map(a => a.stateProvince).filter(Boolean))].sort();
      const uniqueCounties = [...new Set(result.items.map(a => a.county).filter(Boolean))].sort();

      if (uniquePhylums.length > 0) setPhylums(prev => [...new Set([...prev, ...uniquePhylums])].sort());
      if (uniqueClasses.length > 0) setClasses(prev => [...new Set([...prev, ...uniqueClasses])].sort());
      if (uniqueOrders.length > 0) setOrders(prev => [...new Set([...prev, ...uniqueOrders])].sort());
      if (uniqueFamilies.length > 0) setFamilies(prev => [...new Set([...prev, ...uniqueFamilies])].sort());
      if (uniqueGenuses.length > 0) setGenuses(prev => [...new Set([...prev, ...uniqueGenuses])].sort());
      if (uniqueStates.length > 0) setStates(prev => [...new Set([...prev, ...uniqueStates])].sort());
      if (uniqueCounties.length > 0) setCounties(prev => [...new Set([...prev, ...uniqueCounties])].sort());
    } catch (err) {
      console.error('Error fetching algae records:', err);
      setError(err.message || 'Failed to load algae data');
      toast.error('Failed to load algae data');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (val) => {
    setSearchTerm(val);
    const newParams = new URLSearchParams(searchParams);
    if (val) {
      newParams.set('search', val);
    } else {
      newParams.delete('search');
    }
    setSearchParams(newParams, { replace: true });
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSearchOccurrenceId('');
    setSearchTaxonId('');
    setSearchLocation('');
    setSortOrder('scientificName');
    setSelectedPhylum('all');
    setSelectedClass('all');
    setSelectedOrder('all');
    setSelectedFamily('all');
    setSelectedGenus('all');
    setSelectedState('all');
    setSelectedCounty('all');
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const handleRetry = () => {
    fetchAlgae();
  };

  const handleRowClick = id => {
    if (!id) return;
    navigate(`/algae/${id}`);
  };

  const isFiltering = debouncedSearchTerm || debouncedOccurrenceId || debouncedTaxonId || debouncedLocation || selectedPhylum !== 'all' || selectedClass !== 'all' || selectedOrder !== 'all' || selectedFamily !== 'all' || selectedGenus !== 'all' || selectedState !== 'all' || selectedCounty !== 'all';

  return (
    <>
      <Helmet>
        <title>Catalog - PhycoDatabase</title>
        <meta name="description" content="Browse our comprehensive Darwin Core catalog of algae species with detailed taxonomic and occurrence data." />
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 py-12 bg-muted/20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1400px]">
            <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-4 flex-wrap mb-4">
                  <h1 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight">
                    Algae Data Catalog
                  </h1>
                  {loading && !totalFilteredItems ? (
                    <Skeleton className="h-7 w-32 rounded-full" />
                  ) : (
                    <Badge variant="secondary" className="px-3 py-1 text-sm bg-primary/10 text-primary border-primary/20">
                      <Activity className="w-3.5 h-3.5 mr-1.5" />
                      Total Occurrences: {totalFilteredItems.toLocaleString()}
                    </Badge>
                  )}
                </div>
                <p className="text-lg text-muted-foreground max-w-2xl">
                  Explore standardized Darwin Core records for algae occurrences. Filter by taxonomy, location, or search specifically.
                </p>
              </div>
            </div>

            <div className="mb-8">
              <FilterBar 
                searchTerm={searchTerm} 
                onSearchChange={handleSearchChange} 
                
                searchOccurrenceId={searchOccurrenceId}
                onSearchOccurrenceIdChange={setSearchOccurrenceId}
                
                searchTaxonId={searchTaxonId}
                onSearchTaxonIdChange={setSearchTaxonId}
                
                searchLocation={searchLocation}
                onSearchLocationChange={setSearchLocation}
                
                sortOrder={sortOrder}
                onSortOrderChange={setSortOrder}
                
                selectedPhylum={selectedPhylum} 
                onPhylumChange={setSelectedPhylum} 
                phylums={phylums} 
                
                selectedClass={selectedClass} 
                onClassChange={setSelectedClass} 
                classes={classes} 
                
                selectedOrder={selectedOrder} 
                onOrderChange={setSelectedOrder} 
                orders={orders} 
                
                selectedFamily={selectedFamily} 
                onFamilyChange={setSelectedFamily} 
                families={families} 
                
                selectedGenus={selectedGenus} 
                onGenusChange={setSelectedGenus} 
                genuses={genuses} 
                
                selectedState={selectedState} 
                onStateChange={setSelectedState} 
                states={states} 
                
                selectedCounty={selectedCounty} 
                onCountyChange={setSelectedCounty} 
                counties={counties} 
                
                onClearFilters={handleClearFilters} 
                totalFiltered={totalFilteredItems} 
              />
            </div>

            <div className="bg-card rounded-2xl border shadow-sm flex flex-col w-full overflow-hidden">
              {loading && algae.length === 0 ? (
                <div className="p-6 space-y-4">
                  <div className="flex gap-4 mb-6">
                    {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-6 w-32" />)}
                  </div>
                  {Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : error ? (
                <div className="py-24 flex flex-col items-center justify-center text-center px-4">
                  <div className="h-20 w-20 bg-destructive/10 rounded-full flex items-center justify-center mb-6">
                    <Database className="h-10 w-10 text-destructive" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">Connection failed</h3>
                  <p className="text-muted-foreground max-w-md mx-auto mb-6">{error}</p>
                  <Button onClick={handleRetry} className="transition-all duration-200">
                    <RefreshCw className="mr-2 h-4 w-4" /> Try again
                  </Button>
                </div>
              ) : algae.length === 0 ? (
                <div className="py-24 flex flex-col items-center justify-center text-center px-4">
                  <div className="h-20 w-20 bg-accent rounded-full flex items-center justify-center mb-6">
                    {isFiltering ? <SearchX className="h-10 w-10 text-primary" /> : <Database className="h-10 w-10 text-primary" />}
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">No records found</h3>
                  <p className="text-muted-foreground max-w-md mx-auto mb-6">
                    {isFiltering ? "We couldn't find any algae records matching your current filters. Try adjusting your search criteria." : "The database is currently empty."}
                  </p>
                  {isFiltering && (
                    <Button onClick={handleClearFilters} variant="outline">
                      Clear all filters
                    </Button>
                  )}
                </div>
              ) : (
                <>
                  <div className="w-full overflow-x-auto relative">
                    {loading && (
                       <div className="absolute inset-0 bg-background/50 backdrop-blur-[1px] z-10 flex items-center justify-center">
                         <RefreshCw className="w-6 h-6 animate-spin text-primary" />
                       </div>
                    )}
                    <Table className="w-full min-w-max text-sm">
                      <TableHeader className="bg-muted border-b">
                        <TableRow className="hover:bg-transparent">
                          <TableHead className="whitespace-nowrap px-4 py-3 font-semibold text-foreground">Occurrence ID</TableHead>
                          <TableHead className="whitespace-nowrap px-4 py-3 font-semibold text-foreground">Scientific Name</TableHead>
                          <TableHead className="whitespace-nowrap px-4 py-3 font-semibold text-foreground">Kingdom</TableHead>
                          <TableHead className="whitespace-nowrap px-4 py-3 font-semibold text-foreground">Phylum</TableHead>
                          <TableHead className="whitespace-nowrap px-4 py-3 font-semibold text-foreground">Class</TableHead>
                          <TableHead className="whitespace-nowrap px-4 py-3 font-semibold text-foreground">Order</TableHead>
                          <TableHead className="whitespace-nowrap px-4 py-3 font-semibold text-foreground">Family</TableHead>
                          <TableHead className="whitespace-nowrap px-4 py-3 font-semibold text-foreground">Genus</TableHead>
                          <TableHead className="whitespace-nowrap px-4 py-3 font-semibold text-foreground">State/Province</TableHead>
                          <TableHead className="whitespace-nowrap px-4 py-3 font-semibold text-foreground">County</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {algae.map(alga => (
                          <TableRow key={alga.id} onClick={() => handleRowClick(alga.id)} className="hover:bg-primary/5 transition-colors duration-200 cursor-pointer group">
                            <TableCell className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">{alga.occurrenceID || '-'}</TableCell>
                            <TableCell className="whitespace-nowrap px-4 py-3 italic font-semibold text-primary group-hover:text-primary/80 transition-colors">
                              {alga.scientificName || '-'}
                            </TableCell>
                            <TableCell className="whitespace-nowrap px-4 py-3">{alga.kingdom || '-'}</TableCell>
                            <TableCell className="whitespace-nowrap px-4 py-3">{alga.phylum || '-'}</TableCell>
                            <TableCell className="whitespace-nowrap px-4 py-3">{alga.class || '-'}</TableCell>
                            <TableCell className="whitespace-nowrap px-4 py-3">{alga.order || '-'}</TableCell>
                            <TableCell className="whitespace-nowrap px-4 py-3">{alga.family || '-'}</TableCell>
                            <TableCell className="whitespace-nowrap px-4 py-3 italic">{alga.genus || '-'}</TableCell>
                            <TableCell className="whitespace-nowrap px-4 py-3">{alga.stateProvince || '-'}</TableCell>
                            <TableCell className="whitespace-nowrap px-4 py-3">{alga.county || '-'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  
                  {/* Pagination Controls */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between px-6 py-4 border-t bg-muted/10">
                      <div className="text-sm text-muted-foreground hidden sm:block">
                        Showing <span className="font-medium text-foreground">{(page - 1) * itemsPerPage + 1}</span> to <span className="font-medium text-foreground">{Math.min(page * itemsPerPage, totalFilteredItems)}</span> of <span className="font-medium text-foreground">{totalFilteredItems}</span> results
                      </div>
                      <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                        <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1 || loading}>
                          <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                        </Button>
                        <div className="text-sm font-medium px-4">
                          Page {page} of {totalPages}
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages || loading}>
                          Next <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}

export default CatalogPage;