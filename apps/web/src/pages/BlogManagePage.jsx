import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate, Link } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { 
  Plus, Edit, Trash2, Eye, Settings, FileText, Image as ImageIcon, LayoutList 
} from 'lucide-react';
import { toast } from 'sonner';

import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import RichTextEditor from '@/components/RichTextEditor.jsx';
import BlogContent from '@/components/BlogContent.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

import pb from '@/lib/pocketbaseClient.js';

export default function BlogManagePage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('list');
  const [editorTab, setEditorTab] = useState('write');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState('');

  const { register, handleSubmit, setValue, watch, control, reset, formState: { errors } } = useForm({
    defaultValues: {
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      author: '',
      published_date: new Date().toISOString().split('T')[0],
      is_published: false,
      is_featured: false
    }
  });

  const titleVal = watch('title');
  const isPublishedVal = watch('is_published');
  const isFeaturedVal = watch('is_featured');
  const contentVal = watch('content');

  useEffect(() => {
    fetchPosts();
  }, []);

  // Auto-generate slug from title if editingPost is null (new post)
  useEffect(() => {
    if (!editingPost && titleVal) {
      const generated = titleVal
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setValue('slug', generated);
    }
  }, [titleVal, editingPost, setValue]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const records = await pb.collection('blog_posts').getFullList({
        sort: '-created',
        $autoCancel: false
      });
      setPosts(records);
    } catch (error) {
      console.error('[BlogManagePage] Error fetching posts:', error);
      toast.error('Failed to load blog posts');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await pb.collection('blog_posts').delete(deletingId, { $autoCancel: false });
      toast.success('Post deleted successfully');
      setPosts(posts.filter(p => p.id !== deletingId));
    } catch (error) {
      console.error('[BlogManagePage] Error deleting post:', error);
      toast.error('Failed to delete post');
    } finally {
      setDeletingId(null);
    }
  };

  const openEdit = (post) => {
    setEditingPost(post);
    reset({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      author: post.author,
      published_date: post.published_date ? post.published_date.split(' ')[0] : '',
      is_published: post.is_published,
      is_featured: post.is_featured
    });
    
    if (post.featured_image) {
      setImagePreview(pb.files.getUrl(post, post.featured_image));
    } else {
      setImagePreview('');
    }
    
    setActiveTab('editor');
    setEditorTab('write');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    } else if (!editingPost) {
      setImagePreview('');
    }
  };

  const onSubmit = async (data) => {
    if (!data.content || data.content === '<p></p>') {
      toast.error('Content cannot be empty');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('slug', data.slug);
      formData.append('content', data.content);
      if (data.excerpt) formData.append('excerpt', data.excerpt);
      if (data.author) formData.append('author', data.author);
      if (data.published_date) formData.append('published_date', new Date(data.published_date).toISOString());
      formData.append('is_published', data.is_published);
      formData.append('is_featured', data.is_featured);

      const fileInput = document.getElementById('featured_image');
      if (fileInput && fileInput.files.length > 0) {
        formData.append('featured_image', fileInput.files[0]);
      }

      if (editingPost) {
        await pb.collection('blog_posts').update(editingPost.id, formData, { $autoCancel: false });
        toast.success('Post updated successfully');
      } else {
        await pb.collection('blog_posts').create(formData, { $autoCancel: false });
        toast.success('Post created successfully');
      }

      // Reset and go to list
      setEditingPost(null);
      reset();
      setImagePreview('');
      if (fileInput) fileInput.value = '';
      fetchPosts();
      setActiveTab('list');

    } catch (error) {
      console.error('[BlogManagePage] Error saving post:', error);
      toast.error(error.data?.data?.slug?.message || 'Failed to save post. Check for duplicate slug.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddNew = () => {
    setEditingPost(null);
    reset({
      title: '', slug: '', excerpt: '', content: '', author: '',
      published_date: new Date().toISOString().split('T')[0],
      is_published: false, is_featured: false
    });
    setImagePreview('');
    setActiveTab('editor');
    setEditorTab('write');
  };

  return (
    <>
      <Helmet>
        <title>Manage Blog | PhycoDatabase</title>
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1 py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
                  <Settings className="w-8 h-8 text-primary" />
                  Blog Management
                </h1>
                <p className="text-muted-foreground mt-1">Create, edit, and publish articles.</p>
              </div>
              <Button onClick={handleAddNew} className="gap-2">
                <Plus className="w-4 h-4" />
                Add New Post
              </Button>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="mb-8 p-1 bg-muted/50 border border-border rounded-lg inline-flex">
                <TabsTrigger value="list" className="gap-2 rounded-md px-4 py-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                  <LayoutList className="w-4 h-4" />
                  All Posts
                </TabsTrigger>
                <TabsTrigger value="editor" className="gap-2 rounded-md px-4 py-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                  <Edit className="w-4 h-4" />
                  {editingPost ? 'Edit Post' : 'New Post'}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="list" className="m-0">
                <Card>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-muted text-muted-foreground font-medium border-b border-border">
                          <tr>
                            <th className="px-6 py-4">Title</th>
                            <th className="px-6 py-4">Author</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                          {loading ? (
                            <tr>
                              <td colSpan="5" className="px-6 py-8 text-center">
                                <Skeleton className="h-6 w-1/2 mx-auto mb-2" />
                                <Skeleton className="h-4 w-1/3 mx-auto" />
                              </td>
                            </tr>
                          ) : posts.length === 0 ? (
                            <tr>
                              <td colSpan="5" className="px-6 py-12 text-center text-muted-foreground">
                                <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                No blog posts found. Create one to get started.
                              </td>
                            </tr>
                          ) : (
                            posts.map((post) => (
                              <tr key={post.id} className="hover:bg-muted/30 transition-colors">
                                <td className="px-6 py-4 font-medium text-foreground max-w-xs truncate">
                                  {post.title}
                                </td>
                                <td className="px-6 py-4 text-muted-foreground">
                                  {post.author || '—'}
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex gap-2">
                                    {post.is_published ? (
                                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                                        Published
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
                                        Draft
                                      </span>
                                    )}
                                    {post.is_featured && (
                                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary">
                                        Featured
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-6 py-4 text-muted-foreground">
                                  {post.published_date ? post.published_date.split(' ')[0] : '—'}
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <div className="flex justify-end gap-2">
                                    <Button variant="ghost" size="icon" onClick={() => window.open(`/blog/${post.slug}`, '_blank')} title="View Live">
                                      <Eye className="w-4 h-4 text-muted-foreground" />
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => openEdit(post)} title="Edit">
                                      <Edit className="w-4 h-4 text-blue-500" />
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => setDeletingId(post.id)} title="Delete">
                                      <Trash2 className="w-4 h-4 text-destructive" />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="editor" className="m-0">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content Column */}
                    <div className="lg:col-span-2 space-y-6">
                      <Card>
                        <CardHeader>
                          <CardTitle>Post Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                          <div className="space-y-2">
                            <Label htmlFor="title">Title *</Label>
                            <Input id="title" {...register('title', { required: 'Title is required' })} placeholder="Enter post title" className="text-lg font-medium" />
                            {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="slug">Slug (URL) *</Label>
                            <Input id="slug" {...register('slug', { required: 'Slug is required', pattern: { value: /^[a-z0-9-]+$/, message: 'Only lowercase letters, numbers, and hyphens allowed' } })} placeholder="e.g., my-awesome-post" />
                            {errors.slug && <p className="text-sm text-destructive">{errors.slug.message}</p>}
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="excerpt">Excerpt / Summary</Label>
                            <Textarea id="excerpt" {...register('excerpt')} placeholder="Brief summary of the article..." rows={3} />
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle>Content</CardTitle>
                            <Tabs value={editorTab} onValueChange={setEditorTab} className="w-auto">
                              <TabsList className="h-8">
                                <TabsTrigger value="write" className="text-xs px-3">Write</TabsTrigger>
                                <TabsTrigger value="preview" className="text-xs px-3">Preview</TabsTrigger>
                              </TabsList>
                            </Tabs>
                          </div>
                        </CardHeader>
                        <CardContent>
                          {editorTab === 'write' ? (
                            <div className="space-y-2">
                              <Controller
                                name="content"
                                control={control}
                                rules={{ required: 'Content is required' }}
                                render={({ field }) => (
                                  <RichTextEditor 
                                    content={field.value} 
                                    onChange={field.onChange} 
                                  />
                                )}
                              />
                              {errors.content && <p className="text-sm text-destructive">{errors.content.message}</p>}
                            </div>
                          ) : (
                            <div className="border border-border rounded-md p-6 min-h-[400px] bg-background overflow-y-auto">
                              {contentVal ? (
                                <BlogContent content={contentVal} />
                              ) : (
                                <p className="text-muted-foreground text-center italic mt-10">No content to preview.</p>
                              )}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>

                    {/* Sidebar Column */}
                    <div className="space-y-6">
                      <Card>
                        <CardHeader>
                          <CardTitle>Publishing</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                          <div className="flex items-center justify-between">
                            <Label htmlFor="is_published" className="cursor-pointer font-medium">Published Status</Label>
                            <Switch 
                              id="is_published" 
                              checked={isPublishedVal} 
                              onCheckedChange={(val) => setValue('is_published', val)} 
                            />
                          </div>

                          <div className="flex items-center justify-between">
                            <Label htmlFor="is_featured" className="cursor-pointer font-medium">Featured Post</Label>
                            <Switch 
                              id="is_featured" 
                              checked={isFeaturedVal} 
                              onCheckedChange={(val) => setValue('is_featured', val)} 
                            />
                          </div>

                          <div className="space-y-2 pt-2">
                            <Label htmlFor="published_date">Publish Date</Label>
                            <Input id="published_date" type="date" {...register('published_date')} />
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle>Media & Meta</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                          <div className="space-y-2">
                            <Label htmlFor="author">Author Name</Label>
                            <Input id="author" {...register('author')} placeholder="e.g., Jane Doe" />
                          </div>

                          <div className="space-y-2">
                            <Label>Featured Image</Label>
                            <div className="border-2 border-dashed border-border rounded-xl p-4 text-center hover:bg-muted/50 transition-colors">
                              {imagePreview ? (
                                <div className="relative aspect-video mb-3 rounded-lg overflow-hidden border">
                                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                </div>
                              ) : (
                                <div className="aspect-video mb-3 rounded-lg bg-muted flex items-center justify-center border">
                                  <ImageIcon className="w-8 h-8 text-muted-foreground/50" />
                                </div>
                              )}
                              <Input 
                                id="featured_image" 
                                type="file" 
                                accept="image/*" 
                                className="text-sm file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                                onChange={handleImageChange}
                              />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>

                  <div className="flex justify-end gap-4 border-t border-border pt-6 sticky bottom-0 bg-background/95 backdrop-blur py-4 z-10">
                    <Button type="button" variant="outline" onClick={() => setActiveTab('list')}>
                      Cancel
                    </Button>
                    <Button 
                      type="button" 
                      variant="secondary" 
                      onClick={() => {
                        setValue('is_published', false);
                        handleSubmit(onSubmit)();
                      }}
                      disabled={isSubmitting}
                    >
                      Save as Draft
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={isSubmitting} 
                      className="min-w-[120px]"
                      onClick={() => setValue('is_published', true)}
                    >
                      {isSubmitting ? 'Saving...' : 'Publish Post'}
                    </Button>
                  </div>
                </form>
              </TabsContent>
            </Tabs>
          </div>
        </main>

        <Footer />
      </div>

      <AlertDialog open={!!deletingId} onOpenChange={(open) => !open && setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the blog post from the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}