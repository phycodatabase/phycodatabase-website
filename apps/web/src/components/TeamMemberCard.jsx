import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Camera, Loader2, Building, ExternalLink, Link as LinkIcon } from 'lucide-react';
import { cn } from '@/lib/utils.js';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';

const EditableContent = ({ 
  as: Tag = 'div', 
  content, 
  onUpdate, 
  isEditMode, 
  className,
  ...props 
}) => {
  if (!isEditMode) {
    return <Tag className={className} {...props}>{content}</Tag>;
  }

  return (
    <Tag
      className={cn(
        className,
        "cursor-text outline-none focus:ring-2 focus:ring-primary/40 transition-colors rounded-sm px-1 -mx-1",
        "border border-dashed border-primary/30 hover:bg-primary/5 hover:border-primary/60",
        !content && "min-h-[1.5em] min-w-[3em] bg-muted/50 inline-block"
      )}
      contentEditable
      suppressContentEditableWarning
      onBlur={(e) => {
        const newValue = e.currentTarget.textContent;
        if (newValue !== content) {
          onUpdate(newValue);
        }
      }}
      {...props}
    >
      {content}
    </Tag>
  );
};

const EditLabel = ({ children }) => (
  <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider mb-1 block mt-1.5">
    {children}
  </span>
);

export default function TeamMemberCard({ member, index, isEditMode, onMemberUpdate, collectionName = 'team_members' }) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleTextUpdate = async (field, value) => {
    try {
      const updatedRecord = await pb.collection(collectionName).update(member.id, {
        [field]: value
      }, { $autoCancel: false });
      onMemberUpdate(updatedRecord);
      toast.success(`${field.replace('_', ' ')} updated successfully`);
    } catch (error) {
      console.error(`Error updating ${field}:`, error);
      toast.error(`Failed to update ${field.replace('_', ' ')}`);
    }
  };

  const handlePhotoClick = () => {
    if (isEditMode && !isUploading) {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('photo', file);
      
      const updatedRecord = await pb.collection(collectionName).update(member.id, formData, {
        $autoCancel: false
      });
      
      onMemberUpdate(updatedRecord);
      toast.success('Photo updated successfully');
    } catch (error) {
      console.error('Error uploading photo:', error);
      toast.error('Failed to upload photo. Please ensure it is under 20MB.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const photoUrl = member.photo 
    ? pb.files.getURL(member, member.photo) 
    : 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400&h=400'; // Fallback placeholder

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="h-full"
    >
      <div className="flex flex-col p-3 sm:p-4 bg-card rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-300 group h-full overflow-hidden">
        
        {/* Top Header: Photo + Name & Position */}
        <div className="flex flex-row items-center gap-3 mb-3">
          <div 
            className={cn(
              "relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-lg overflow-hidden aspect-square bg-muted",
              isEditMode && "cursor-pointer"
            )}
            onClick={handlePhotoClick}
          >
            <img 
              src={photoUrl} 
              alt={`Portrait of ${member.name}`}
              className={cn(
                "w-full h-full object-cover transition-transform duration-700 ease-out",
                !isEditMode && "group-hover:scale-105",
                isUploading && "opacity-50 blur-sm"
              )}
            />
            
            {isEditMode && (
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center text-white">
                {isUploading ? (
                  <Loader2 className="w-5 h-5 animate-spin mb-1" />
                ) : (
                  <>
                    <Camera className="w-5 h-5 mb-0.5" />
                    <span className="text-[10px] font-medium text-center px-1">Change</span>
                  </>
                )}
              </div>
            )}
            
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={handleFileChange}
            />
          </div>

          <div className="flex flex-col flex-1 min-w-0">
            <EditableContent
              as="h3"
              isEditMode={isEditMode}
              content={member.name}
              onUpdate={(val) => handleTextUpdate('name', val)}
              className="text-sm sm:text-base font-bold text-foreground mb-1 block tracking-tight leading-tight truncate"
            />
            <EditableContent
              as="p"
              isEditMode={isEditMode}
              content={member.position}
              onUpdate={(val) => handleTextUpdate('position', val)}
              className="text-[11px] sm:text-xs font-medium text-primary block leading-snug line-clamp-2"
            />
          </div>
        </div>
        
        {/* Bottom Body: Details */}
        <div className="flex flex-col flex-1 min-w-0">
          {(isEditMode || member.affiliation) && (
            <div className="flex items-start gap-1.5 mb-2 text-[11px] text-muted-foreground">
              <Building className="w-3 h-3 mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0 leading-snug">
                {isEditMode && !member.affiliation && <span className="text-[9px] uppercase font-bold tracking-wider block mb-0.5">Affiliation</span>}
                <EditableContent
                  as="span"
                  isEditMode={isEditMode}
                  content={member.affiliation || ''}
                  onUpdate={(val) => handleTextUpdate('affiliation', val)}
                  className="block"
                />
              </div>
            </div>
          )}

          {collectionName === 'team_members' && (isEditMode || member.bio) && (
            <EditableContent
              as="p"
              isEditMode={isEditMode}
              content={member.bio || ''}
              onUpdate={(val) => handleTextUpdate('bio', val)}
              className="text-muted-foreground text-[11px] sm:text-xs leading-relaxed block mb-3"
            />
          )}

          {(isEditMode || member.expertise) && (
            <div className="mb-3">
              {isEditMode ? (
                <div className="bg-muted/40 p-2 rounded-lg border border-dashed border-border mt-1">
                  <EditLabel>Expertise (Comma separated)</EditLabel>
                  <EditableContent
                    as="p"
                    isEditMode={isEditMode}
                    content={member.expertise || ''}
                    onUpdate={(val) => handleTextUpdate('expertise', val)}
                    className="text-[10px] font-medium"
                  />
                </div>
              ) : (
                <div className="flex flex-wrap gap-1 mt-1">
                  {member.expertise.split(',').filter(Boolean).map((skill, i) => (
                    <span 
                      key={i} 
                      className="px-1.5 py-0.5 rounded mr-0.5 bg-secondary/10 text-secondary-foreground text-[9px] sm:text-[10px] font-medium tracking-wide"
                    >
                      {skill.trim()}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {(isEditMode || member.scopus_author_id) && (
            <div className="mt-auto pt-3 border-t border-border/60">
              {isEditMode ? (
                <div>
                  <EditLabel>Scopus Author ID</EditLabel>
                  <div className="flex items-center gap-1.5 mt-1">
                    <LinkIcon className="w-3 h-3 text-muted-foreground shrink-0" />
                    <EditableContent
                      as="p"
                      isEditMode={isEditMode}
                      content={member.scopus_author_id || ''}
                      onUpdate={(val) => handleTextUpdate('scopus_author_id', val)}
                      className="text-[10px] font-mono flex-1 bg-muted/30 p-1 rounded border border-border/50"
                    />
                  </div>
                </div>
              ) : (
                <a
                  href={`https://www.scopus.com/authid/detail.uri?authorId=${member.scopus_author_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold text-primary hover:text-primary/80 transition-colors"
                >
                  <ExternalLink className="w-3 h-3" />
                  Scopus Profile
                </a>
              )}
            </div>
          )}
        </div>

      </div>
    </motion.div>
  );
}