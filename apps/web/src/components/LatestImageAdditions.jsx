import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Image as ImageIcon, Calendar, Tag } from 'lucide-react';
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

export default function LatestImageAdditions() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLatest = async () => {
      try {
        const result = await pb.collection('photos').getList(1, 8, {
          sort: '-created',
          $autoCancel: false
        });
        setRecords(result.items);
      } catch (error) {
        console.error('Error fetching latest image additions:', error);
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
            <Skeleton key={i} className="h-16 w-full rounded-lg" />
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
            <ImageIcon className="w-3.5 h-3.5" />
            Latest Additions
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight text-balance">
            Newest Image Records
          </h2>
        </div>
        <Button asChild variant="outline" size="sm" className="group shrink-0 hidden sm:flex">
          <Link to="/images">
            View All
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
        </Button>
      </div>

      <div className="flex flex-col flex-1 divide-y divide-border/60">
        {records.map((record, index) => {
          const thumbUrl = record.url_foto
            ? pb.files.getUrl(record, record.url_foto, { thumb: '160x160' })
            : null;
          const displayTitle = record.title || record.deskripsi_foto || 'Untitled Image';
          return (
            <motion.div
              key={record.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <Link to={`/images/${record.id}`} className="block w-full group py-3">
                <div className="flex items-center gap-3">
                  <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden bg-muted shrink-0 border border-border/50">
                    {thumbUrl ? (
                      <img
                        src={thumbUrl}
                        alt={displayTitle}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="w-5 h-5 text-muted-foreground" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] sm:text-xs text-muted-foreground font-medium">
                      <span className="inline-flex items-center gap-1 whitespace-nowrap">
                        <Calendar className="w-3 h-3" />
                        {formatDate(record.created)}
                      </span>
                      {record.taxonId && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary/60 text-secondary-foreground whitespace-nowrap">
                          <Tag className="w-3 h-3" />
                          {record.taxonId}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-foreground line-clamp-1 leading-tight group-hover:text-primary transition-colors">
                      {displayTitle}
                    </h3>
                    {record.image_reference && (
                      <p className="text-muted-foreground line-clamp-1 text-xs leading-relaxed">
                        {record.image_reference}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-6 sm:hidden">
        <Button asChild variant="outline" className="w-full group">
          <Link to="/images">
            View All Images
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
