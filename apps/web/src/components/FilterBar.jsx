import React from 'react';
import { Search, X, Filter, MapPin, Fingerprint, Hash, ArrowDownAZ, ArrowUpZA } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function FilterBar({
  searchTerm,
  onSearchChange,
  
  searchOccurrenceId,
  onSearchOccurrenceIdChange,
  
  searchTaxonId,
  onSearchTaxonIdChange,
  
  searchLocation,
  onSearchLocationChange,
  
  sortOrder,
  onSortOrderChange,
  
  selectedKingdom,
  onKingdomChange,
  kingdoms = [],
  
  selectedPhylum,
  onPhylumChange,
  phylums = [],
  
  selectedClass,
  onClassChange,
  classes = [],
  
  selectedOrder,
  onOrderChange,
  orders = [],
  
  selectedFamily,
  onFamilyChange,
  families = [],
  
  selectedGenus,
  onGenusChange,
  genuses = [],
  
  selectedCounty,
  onCountyChange,
  counties = [],
  
  selectedState,
  onStateChange,
  states = [],
  
  selectedLocality,
  onLocalityChange,
  localities = [],
  
  onClearFilters,
  totalFiltered = 0
}) {
  const activeFiltersCount = 
    (searchTerm ? 1 : 0) + 
    (searchOccurrenceId ? 1 : 0) +
    (searchTaxonId ? 1 : 0) +
    (searchLocation ? 1 : 0) +
    (selectedKingdom && selectedKingdom !== 'all' ? 1 : 0) + 
    (selectedPhylum && selectedPhylum !== 'all' ? 1 : 0) + 
    (selectedClass && selectedClass !== 'all' ? 1 : 0) + 
    (selectedOrder && selectedOrder !== 'all' ? 1 : 0) + 
    (selectedFamily && selectedFamily !== 'all' ? 1 : 0) + 
    (selectedGenus && selectedGenus !== 'all' ? 1 : 0) + 
    (selectedCounty && selectedCounty !== 'all' ? 1 : 0) + 
    (selectedState && selectedState !== 'all' ? 1 : 0) +
    (selectedLocality && selectedLocality !== 'all' ? 1 : 0);

  const FilterSelect = ({ label, value, onChange, options, placeholder }) => {
    if (!onChange) return null;
    return (
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted-foreground tracking-wide uppercase">{label}</label>
        <Select value={value} onValueChange={onChange}>
          <SelectTrigger className="bg-background">
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent className="max-h-[300px]">
            <SelectItem value="all">{placeholder}</SelectItem>
            {options.map((opt) => (
              <SelectItem key={opt} value={opt}>{opt}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  };

  return (
    <div className="filter-section-wrapper bg-card border border-border/50 rounded-xl p-5 shadow-sm transition-all duration-300">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border/50 pb-4 mb-5">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Filter & Search Records</h2>
          {activeFiltersCount > 0 && (
            <Badge variant="secondary" className="ml-2 bg-primary/10 text-primary">
              {activeFiltersCount} Active
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-3">
          {onSortOrderChange && (
            <Select value={sortOrder} onValueChange={onSortOrderChange}>
              <SelectTrigger className="w-[180px] bg-background">
                <SelectValue placeholder="Sort by Name" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="scientificName">
                  <div className="flex items-center gap-2">
                    <ArrowDownAZ className="w-4 h-4" /> Name (A-Z)
                  </div>
                </SelectItem>
                <SelectItem value="-scientificName">
                  <div className="flex items-center gap-2">
                    <ArrowUpZA className="w-4 h-4" /> Name (Z-A)
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          )}
          {activeFiltersCount > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onClearFilters}
              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
            >
              <X className="w-4 h-4 mr-2" />
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Search Boxes */}
        {onSearchChange && (
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground tracking-wide uppercase">General Search</label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Scientific name..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-9 bg-background"
              />
            </div>
          </div>
        )}
        
        {onSearchOccurrenceIdChange && (
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground tracking-wide uppercase">Occurrence ID</label>
            <div className="relative">
              <Hash className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search ID..."
                value={searchOccurrenceId}
                onChange={(e) => onSearchOccurrenceIdChange(e.target.value)}
                className="pl-9 bg-background"
              />
            </div>
          </div>
        )}

        {onSearchTaxonIdChange && (
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground tracking-wide uppercase">Taxon ID</label>
            <div className="relative">
              <Fingerprint className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search Taxon ID..."
                value={searchTaxonId}
                onChange={(e) => onSearchTaxonIdChange(e.target.value)}
                className="pl-9 bg-background"
              />
            </div>
          </div>
        )}

        {onSearchLocationChange && (
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground tracking-wide uppercase">Location</label>
            <div className="relative">
              <MapPin className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="State, Province, Locality..."
                value={searchLocation}
                onChange={(e) => onSearchLocationChange(e.target.value)}
                className="pl-9 bg-background"
              />
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        <FilterSelect label="Kingdom" value={selectedKingdom} onChange={onKingdomChange} options={kingdoms} placeholder="All Kingdoms" />
        <FilterSelect label="Phylum" value={selectedPhylum} onChange={onPhylumChange} options={phylums} placeholder="All Phyla" />
        <FilterSelect label="Class" value={selectedClass} onChange={onClassChange} options={classes} placeholder="All Classes" />
        <FilterSelect label="Order" value={selectedOrder} onChange={onOrderChange} options={orders} placeholder="All Orders" />
        <FilterSelect label="Family" value={selectedFamily} onChange={onFamilyChange} options={families} placeholder="All Families" />
        <FilterSelect label="Genus" value={selectedGenus} onChange={onGenusChange} options={genuses} placeholder="All Genera" />
        
        <FilterSelect label="State / Province" value={selectedState} onChange={onStateChange} options={states} placeholder="All States" />
        <FilterSelect label="County" value={selectedCounty} onChange={onCountyChange} options={counties} placeholder="All Counties" />
        <FilterSelect label="Locality" value={selectedLocality} onChange={onLocalityChange} options={localities} placeholder="All Localities" />
      </div>
    </div>
  );
}