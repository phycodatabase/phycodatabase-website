import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Microscope, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import pb from '@/lib/pocketbaseClient.js';

function formatDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export default function LatestAdditions() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLatest = async () => {
      try {
        const result = await pb.collection('algae').getList(1, 8, {
          sort: '-created',
          $autoCancel: false
        });
        setRecords(result.items);
      } catch (error) {
        console.error('Error fetching latest algae additions:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLatest();
  }, []);

  if (loading) {
    return (
      <div className="w-full flex flex-col gap-6">
        <div className="flex justify-between items-end mb-4">
          <div>
            <Skeleton className="h-6 w-32 mb-2" />
            <Skeleton className="h-8 w-64" />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <Skeleton key={i} className="h-14 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (records.length === 0) return null;

  return (
    <div className="w-full flex flex-col h-full">
      <div className="flex flex-row items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider mb-3">
            <Microscope className="w-3.5 h-3.5" />
            Latest Additions
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight text-balance">
            Newest Algae Records
          </h2>
        </div>
        <Button asChild variant="outline" size="sm" className="group shrink-0 hidden sm:flex">
          <Link to="/catalog">
            View All
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
        </Button>
      </div>

      <div className="flex flex-col flex-1 divide-y divide-border/60">
        {records.map((record, index) => {
          const location = record.stateProvince || record.county || record.locality || record.island;
          return (
            <motion.div
              key={record.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <Link to={`/algae/${record.id}`} className="block w-full group py-3">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] sm:text-xs text-muted-foreground font-medium">
                    <span className="whitespace-nowrap">
                      {formatDate(record.created)}
                    </span>
                    {record.class && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-secondary/60 text-secondary-foreground whitespace-nowrap">
                        {record.class}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-foreground line-clamp-1 leading-tight group-hover:text-primary transition-colors italic">
                    {record.scientificName || record.genus || 'Unnamed taxon'}
                  </h3>
                  <p className="text-muted-foreground line-clamp-1 text-xs leading-relaxed flex items-center gap-1 flex-wrap">
                    {record.family && <span>{record.family}</span>}
                    {record.family && record.genus && <span>·</span>}
                    {record.genus && <span>{record.genus}</span>}
                    {(record.family || record.genus) && location && <span>·</span>}
                    {location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        {location}
                      </span>
                    )}
                  </p>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-6 sm:hidden">
        <Button asChild variant="outline" className="w-full group">
          <Link to="/catalog">
            View All Records
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
