import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import pb from '@/lib/pocketbaseClient.js';

export default function HeaderEditModal({ isOpen, onClose, headerData, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    is_active: true
  });
  const [bannerImage, setBannerImage] = useState(null);

  useEffect(() => {
    if (headerData && isOpen) {
      setFormData({
        title: headerData.title || '',
        description: headerData.description || '',
        is_active: headerData.is_active !== false
      });
      setBannerImage(null);
    }
  }, [headerData, isOpen]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file.size > 20971520) {
        toast.error('File size exceeds 20MB limit');
        return;
      }
      setBannerImage(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error('Title and description are required');
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('is_active', formData.is_active);
      
      if (bannerImage) {
        data.append('banner_image', bannerImage);
      }

      let record;
      if (headerData?.id) {
        record = await pb.collection('header_content').update(headerData.id, data, { $autoCancel: false });
      } else {
        record = await pb.collection('header_content').create(data, { $autoCancel: false });
      }

      toast.success('Header content updated successfully');
      if (onSuccess) onSuccess(record);
      onClose();
    } catch (error) {
      console.error('Error updating header:', error);
      toast.error('Failed to update header content');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Edit Header Content</DialogTitle>
          <DialogDescription>
            Update the main hero section content displayed on the homepage.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title <span className="text-destructive">*</span></Label>
            <Input 
              id="title" 
              name="title" 
              value={formData.title} 
              onChange={handleInputChange} 
              placeholder="e.g., Explore Indonesia's Algae Diversity"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description <span className="text-destructive">*</span></Label>
            <Textarea 
              id="description" 
              name="description" 
              value={formData.description} 
              onChange={handleInputChange} 
              placeholder="Enter a compelling description..."
              rows={4}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="banner_image">Banner Image (Optional)</Label>
            <Input 
              id="banner_image" 
              type="file" 
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={handleFileChange}
            />
            <p className="text-xs text-muted-foreground">Max size: 20MB. Leave empty to keep current image.</p>
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label className="text-base">Active Status</Label>
              <p className="text-sm text-muted-foreground">
                Show this header on the homepage
              </p>
            </div>
            <Switch 
              checked={formData.is_active} 
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))} 
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}