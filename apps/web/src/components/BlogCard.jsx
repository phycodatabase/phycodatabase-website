import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Calendar, User } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import pb from '@/lib/pocketbaseClient.js';
import { calculateReadingTime } from '@/lib/calculateReadingTime.js';

export default function BlogCard({ post, featured = false, compact = false }) {
  const imageUrl = post.featured_image 
    ? pb.files.getUrl(post, post.featured_image) 
    : 'https://horizons-cdn.hostinger.com/4bca9213-ade7-4627-bc4a-71ccb08cae1d/e4455fb3603bbbdee963b61f97adbe43.png'; // Fallback
    
  const readingTime = calculateReadingTime(post.content);
  
  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown Date';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Compact layout (horizontal image on left, text on right for lists)
  if (compact) {
    return (
      <Link to={`/blog/${post.slug}`} className="block w-full group">
        <div className="blog-card-compact">
          <div className="compact-image-wrapper h-[120px] sm:h-[140px] w-[120px] sm:w-[140px]">
            <img 
              src={imageUrl} 
              alt={post.title} 
              loading="lazy"
            />
          </div>
          <div className="flex flex-col p-3 sm:p-4 flex-1 justify-center overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[10px] sm:text-xs text-muted-foreground mb-1 sm:mb-2 font-medium">
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <Calendar className="w-3 h-3" />
                {formatDate(post.published_date || post.created)}
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-foreground line-clamp-2 leading-tight group-hover:text-primary transition-colors mb-1">
              {post.title}
            </h3>
            <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed hidden sm:block">
              {post.excerpt || post.content?.replace(/<[^>]*>?/gm, '').substring(0, 100) + '...'}
            </p>
          </div>
        </div>
      </Link>
    );
  }

  // Standard vertical layout
  return (
    <Link to={`/blog/${post.slug}`} className="block h-full group">
      <Card className="h-full flex flex-col overflow-hidden compact-card-transition">
        <div className={`compact-image-wrapper ${featured ? 'h-[220px] sm:h-[260px]' : 'h-[180px]'}`}>
          <img 
            src={imageUrl} 
            alt={post.title} 
            loading="lazy"
          />
          {post.is_featured && (
            <div className="absolute top-3 left-3">
              <Badge className="bg-primary text-primary-foreground shadow-sm text-xs px-2 py-0.5">Featured</Badge>
            </div>
          )}
        </div>
        <CardHeader className="p-4 pb-2">
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-2 font-medium tracking-wide">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {formatDate(post.published_date || post.created)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {readingTime} min read
            </span>
          </div>
          <h3 className="text-lg font-bold text-foreground line-clamp-2 text-balance leading-snug group-hover:text-primary transition-colors">
            {post.title}
          </h3>
        </CardHeader>
        <CardContent className="p-4 pt-1 flex-1 flex flex-col">
          <p className="text-muted-foreground line-clamp-2 mb-4 text-sm leading-relaxed flex-1">
            {post.excerpt || post.content?.replace(/<[^>]*>?/gm, '').substring(0, 120) + '...'}
          </p>
          <div className="flex items-center gap-2 mt-auto pt-3 border-t border-border/50">
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <User className="w-3 h-3 text-primary" />
            </div>
            <span className="text-xs font-medium text-foreground">
              {post.author || 'Editorial Team'}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}