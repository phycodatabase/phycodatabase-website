import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Loader2, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import pb from '@/lib/pocketbaseClient.js';
import { cn } from '@/lib/utils.js';

export default function SearchBox({ className, onSearchComplete }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const navigate = useNavigate();
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!query.trim() || query.length < 2) {
        setSuggestions([]);
        return;
      }
      setIsLoading(true);
      try {
        const safeQuery = query.replace(/"/g, '\\"');
        const records = await pb.collection('algae').getList(1, 5, {
          filter: `scientificName ~ "${safeQuery}" || genus ~ "${safeQuery}"`,
          fields: 'id,scientificName,genus,family',
          $autoCancel: false
        });
        setSuggestions(records.items);
        setShowSuggestions(true);
      } catch (error) {
        console.error('Error fetching search suggestions:', error);
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (query.trim()) {
      setShowSuggestions(false);
      navigate(`/catalog?search=${encodeURIComponent(query.trim())}`);
      if (onSearchComplete) onSearchComplete();
    }
  };

  const handleSelect = (item) => {
    setQuery(item.scientificName);
    setShowSuggestions(false);
    navigate(`/catalog?search=${encodeURIComponent(item.scientificName)}`);
    if (onSearchComplete) onSearchComplete();
  };

  return (
    <form 
      ref={wrapperRef} 
      onSubmit={handleSubmit} 
      className={cn("relative w-full group", className)}
    >
      <div className="relative flex items-center">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
        <Input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
          placeholder="Search algae..."
          className="pl-9 pr-10 rounded-full bg-muted/40 border-transparent focus-visible:bg-background focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary transition-all h-9"
        />
        {query && (
          <Button 
            type="button" 
            variant="ghost" 
            size="icon" 
            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground hover:text-foreground rounded-full"
            onClick={() => {
              setQuery('');
              setSuggestions([]);
              setShowSuggestions(false);
            }}
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>

      {showSuggestions && (query.length >= 2) && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-popover text-popover-foreground border border-border shadow-lg rounded-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          {isLoading ? (
            <div className="flex items-center justify-center p-4">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
          ) : suggestions.length > 0 ? (
            <div className="py-1">
              {suggestions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className="w-full text-left px-4 py-2.5 hover:bg-muted focus:bg-muted focus:outline-none transition-colors flex flex-col items-start"
                >
                  <span className="font-medium italic text-sm text-foreground leading-tight">
                    {item.scientificName}
                  </span>
                  {(item.genus || item.family) && (
                    <span className="text-xs text-muted-foreground mt-0.5">
                      {item.family} {item.family && item.genus ? '•' : ''} {item.genus}
                    </span>
                  )}
                </button>
              ))}
              <div className="border-t border-border/50 mt-1">
                <button
                  type="submit"
                  className="w-full text-center px-4 py-2 text-xs font-medium text-primary hover:bg-primary/5 transition-colors"
                >
                  View all results for "{query}"
                </button>
              </div>
            </div>
          ) : (
            <div className="px-4 py-3 text-sm text-muted-foreground text-center">
              No algae found.
            </div>
          )}
        </div>
      )}
    </form>
  );
}