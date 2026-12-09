import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Leaf, Users, Search, Edit2, Save, X, Database, Mail, Instagram } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';

export default function AboutUsPage() {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: 'About PhycoDatabase',
    description: 'Dedicated to centralizing, standardizing, and preserving vital algae occurrence records in a unified Darwin Core structure.',
    mission: 'To collect, verify, and aggregate disparate algae occurrence data into a robust, standardized catalog that empowers researchers and ecologists globally.',
    vision: 'A future where comprehensive biodiversity data is universally accessible, fostering a deeper understanding of aquatic ecosystems and driving informed conservation.',
    content: 'PhycoDatabase utilizes the Darwin Core (DwC) standard to ensure that our occurrence data is universally interoperable. This means researchers can easily combine our datasets with international biodiversity facilities.\n\nBy focusing strictly on rigorous taxonomy, geospatial precision, and systematic event tracking, we provide a reliable foundation for phycological research, tracking algae distribution across diverse habitats.',
    email_1: '',
    email_2: '',
    instagram_username: ''
  });

  const isAuthenticated = pb.authStore.isValid;

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      setLoading(true);
      const records = await pb.collection('about_us').getList(1, 1, { $autoCancel: false });
      
      if (records.items.length > 0) {
        const record = records.items[0];
        setContent(record);
        setFormData({
          title: record.title || formData.title,
          description: record.description || formData.description,
          mission: record.mission || formData.mission,
          vision: record.vision || formData.vision,
          content: record.content || formData.content,
          email_1: record.email_1 || '',
          email_2: record.email_2 || '',
          instagram_username: record.instagram_username || ''
        });
      }
    } catch (err) {
      console.error('Error fetching About Us content:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      toast.error('Title is required');
      return;
    }

    try {
      setIsSaving(true);
      let updatedRecord;
      
      if (content && content.id) {
        updatedRecord = await pb.collection('about_us').update(content.id, formData, { $autoCancel: false });
      } else {
        updatedRecord = await pb.collection('about_us').create(formData, { $autoCancel: false });
      }
      
      setContent(updatedRecord);
      setIsEditing(false);
      toast.success('About Us content saved successfully.');
    } catch (err) {
      console.error('Error saving content:', err);
      toast.error(err.message || 'Failed to save content. Make sure you are logged in.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (content) {
      setFormData({
        title: content.title || 'About PhycoDatabase',
        description: content.description || '',
        mission: content.mission || '',
        vision: content.vision || '',
        content: content.content || '',
        email_1: content.email_1 || '',
        email_2: content.email_2 || '',
        instagram_username: content.instagram_username || ''
      });
    }
    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl space-y-12">
            <Skeleton className="h-[300px] w-full rounded-2xl" />
            <div className="grid md:grid-cols-2 gap-8">
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-48 w-full" />
            </div>
            <Skeleton className="h-64 w-full" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{formData.title} - PhycoDatabase</title>
        <meta name="description" content="Learn about our mission, vision, and the team behind PhycoDatabase." />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-muted/10">
        <Header />

        <main className="flex-1 pb-24">
          {/* Admin Controls */}
          {isAuthenticated && (
            <div className="bg-primary text-primary-foreground py-3 px-4 sticky top-16 z-40 shadow-md">
              <div className="container mx-auto max-w-5xl flex items-center justify-between">
                <span className="text-sm font-medium">You are logged in as admin.</span>
                {!isEditing ? (
                  <Button size="sm" variant="secondary" onClick={() => setIsEditing(true)}>
                    <Edit2 className="w-4 h-4 mr-2" /> Edit Page
                  </Button>
                ) : (
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="ghost" className="hover:bg-primary-foreground/20 text-primary-foreground" onClick={handleCancel} disabled={isSaving}>
                      <X className="w-4 h-4 mr-2" /> Cancel
                    </Button>
                    <Button size="sm" variant="secondary" onClick={handleSave} disabled={isSaving}>
                      <Save className="w-4 h-4 mr-2" /> {isSaving ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Hero Section */}
          <section className="bg-card border-b py-20 lg:py-28 relative overflow-hidden">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl relative z-10 text-center">
              {isEditing ? (
                <div className="max-w-2xl mx-auto space-y-2">
                  <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider block text-left">Hero Title</label>
                  <Input 
                    name="title" 
                    value={formData.title} 
                    onChange={handleChange} 
                    className="text-2xl md:text-3xl font-bold text-center"
                  />
                </div>
              ) : (
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6 text-foreground">
                  {formData.title}
                </h1>
              )}
              
              {isEditing ? (
                <div className="max-w-3xl mx-auto mt-6 space-y-2">
                  <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider block text-left">Hero Subtitle / Description</label>
                  <Textarea 
                    name="description" 
                    value={formData.description} 
                    onChange={handleChange} 
                    className="min-h-[100px] text-lg"
                    placeholder="Enter a brief description..."
                  />
                </div>
              ) : (
                <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                  {formData.description}
                </p>
              )}
            </div>
          </section>

          {/* Mission & Vision */}
          <section className="py-16 container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
            <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
              <Card className="bg-card border shadow-sm h-full">
                <CardContent className="p-8 md:p-10 flex flex-col h-full">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 text-primary">
                    <Search className="w-6 h-6" />
                  </div>
                  <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
                  {isEditing ? (
                    <div className="flex-1 flex flex-col">
                      <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider block mb-2">Mission Description</label>
                      <Textarea 
                        name="mission" 
                        value={formData.mission} 
                        onChange={handleChange} 
                        className="flex-1 min-h-[150px]"
                        placeholder="Describe the mission..."
                      />
                    </div>
                  ) : (
                    <p className="text-muted-foreground leading-relaxed flex-1">
                      {formData.mission}
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-card border shadow-sm h-full">
                <CardContent className="p-8 md:p-10 flex flex-col h-full">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 text-primary">
                    <Leaf className="w-6 h-6" />
                  </div>
                  <h2 className="text-2xl font-bold mb-4">Our Vision</h2>
                  {isEditing ? (
                    <div className="flex-1 flex flex-col">
                      <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider block mb-2">Vision Description</label>
                      <Textarea 
                        name="vision" 
                        value={formData.vision} 
                        onChange={handleChange} 
                        className="flex-1 min-h-[150px]"
                        placeholder="Describe the vision..."
                      />
                    </div>
                  ) : (
                    <p className="text-muted-foreground leading-relaxed flex-1">
                      {formData.vision}
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Extended Content / Features */}
          <section className="py-8 container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
            <div className="bg-card border rounded-3xl p-8 md:p-12 shadow-sm">
              <h2 className="text-2xl md:text-3xl font-bold mb-6 flex items-center gap-3">
                <Database className="w-8 h-8 text-primary" /> Standardized Data
              </h2>
              {isEditing ? (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider block">Main Description / Body Text</label>
                  <Textarea 
                    name="content" 
                    value={formData.content} 
                    onChange={handleChange} 
                    className="min-h-[250px]"
                    placeholder="Enter detailed content or key features..."
                  />
                </div>
              ) : (
                <div className="text-muted-foreground leading-relaxed space-y-4 text-lg whitespace-pre-wrap">
                  {formData.content}
                </div>
              )}
            </div>
          </section>

          {/* Contact / Team CTA */}
          <section className="py-16 text-center container mx-auto px-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-6">
              <Users className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-bold mb-4">Meet the Researchers</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-8 text-lg">
              Behind the database is a dedicated team of biologists, data scientists, and taxonomic experts curating every record.
            </p>
            <Button size="lg" asChild className="rounded-full px-8 shadow-lg hover:shadow-xl transition-all">
              <a href="/team">View Our Team</a>
            </Button>
          </section>

          {/* Contact Us */}
          <section className="py-16 container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
            <div className="bg-card border rounded-3xl p-8 md:p-12 shadow-sm">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                  <Mail className="w-6 h-6" />
                </div>
                <h2 className="text-2xl md:text-3xl font-bold">Contact Us</h2>
              </div>

              {isEditing ? (
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider block">Email 1</label>
                    <Input
                      name="email_1"
                      type="email"
                      value={formData.email_1}
                      onChange={handleChange}
                      placeholder="email@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider block">Email 2</label>
                    <Input
                      name="email_2"
                      type="email"
                      value={formData.email_2}
                      onChange={handleChange}
                      placeholder="email@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground uppercase tracking-wider block">Username Instagram</label>
                    <Input
                      name="instagram_username"
                      value={formData.instagram_username}
                      onChange={handleChange}
                      placeholder="username (tanpa @)"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Email 1</p>
                      {formData.email_1 ? (
                        <a href={`mailto:${formData.email_1}`} className="text-foreground hover:text-primary transition-colors break-all">
                          {formData.email_1}
                        </a>
                      ) : (
                        <p className="text-muted-foreground/60 italic">Belum diisi</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Email 2</p>
                      {formData.email_2 ? (
                        <a href={`mailto:${formData.email_2}`} className="text-foreground hover:text-primary transition-colors break-all">
                          {formData.email_2}
                        </a>
                      ) : (
                        <p className="text-muted-foreground/60 italic">Belum diisi</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      <Instagram className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Instagram</p>
                      {formData.instagram_username ? (
                        <a
                          href={`https://instagram.com/${formData.instagram_username.replace(/^@/, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-foreground hover:text-primary transition-colors break-all"
                        >
                          @{formData.instagram_username.replace(/^@/, '')}
                        </a>
                      ) : (
                        <p className="text-muted-foreground/60 italic">Belum diisi</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        </main>
        
        <Footer />
      </div>
    </>
  );
}