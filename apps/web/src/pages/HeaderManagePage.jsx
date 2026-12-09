import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { Edit, LayoutTemplate, Clock, Eye, EyeOff } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import HeaderEditModal from '@/components/HeaderEditModal.jsx';
import pb from '@/lib/pocketbaseClient.js';

export default function HeaderManagePage() {
  const navigate = useNavigate();
  const [headerData, setHeaderData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  useEffect(() => {
    if (!pb.authStore.isValid) {
      navigate('/');
      return;
    }
    fetchHeaderContent();
  }, [navigate]);

  const fetchHeaderContent = async () => {
    try {
      setLoading(true);
      const records = await pb.collection('header_content').getList(1, 1, {
        sort: '-created',
        $autoCancel: false
      });
      
      if (records.items.length > 0) {
        setHeaderData(records.items[0]);
      }
    } catch (error) {
      console.error('Error fetching header content:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditSuccess = (updatedRecord) => {
    setHeaderData(updatedRecord);
  };

  const imageUrl = headerData?.banner_image 
    ? pb.files.getUrl(headerData, headerData.banner_image) 
    : 'https://images.unsplash.com/photo-1687688731037-a71adb5cb759';

  return (
    <>
      <Helmet>
        <title>Manage Header | Admin</title>
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1 container mx-auto px-4 py-12 max-w-5xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Manage Header Content</h1>
              <p className="text-muted-foreground mt-1">Update the main hero section displayed on the homepage.</p>
            </div>
            <Button onClick={() => setIsEditModalOpen(true)} disabled={loading}>
              <Edit className="w-4 h-4 mr-2" />
              Edit Content
            </Button>
          </div>

          {loading ? (
            <Card>
              <CardContent className="p-6 space-y-4">
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-40 w-full" />
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-8">
              <Card>
                <CardHeader className="pb-4 border-b">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center text-xl">
                      <LayoutTemplate className="w-5 h-5 mr-2 text-primary" />
                      Current Configuration
                    </CardTitle>
                    <Badge variant={headerData?.is_active ? "default" : "secondary"} className="flex items-center gap-1">
                      {headerData?.is_active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      {headerData?.is_active ? 'Active (Visible)' : 'Hidden'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Title</h3>
                        <p className="text-xl font-semibold">{headerData?.title || 'Not set'}</p>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Description</h3>
                        <p className="text-base text-foreground/80 leading-relaxed">{headerData?.description || 'Not set'}</p>
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground pt-4 border-t">
                        <Clock className="w-4 h-4 mr-2" />
                        Last updated: {headerData?.updated ? new Date(headerData.updated).toLocaleString() : 'Never'}
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Banner Image</h3>
                      <div className="relative aspect-video rounded-xl overflow-hidden border bg-muted">
                        <img 
                          src={imageUrl} 
                          alt="Header Banner Preview" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </main>

        <Footer />
      </div>

      <HeaderEditModal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)} 
        headerData={headerData}
        onSuccess={handleEditSuccess}
      />
    </>
  );
}