import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { useForm, Controller } from 'react-hook-form';
import { motion } from 'framer-motion';
import {
  Heart,
  ShoppingBag,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Save,
  X,
  Loader2,
  Sparkles,
  FlaskConical,
  Leaf,
  ChevronLeft,
  ChevronRight,
  Link2,
  ArrowUp,
  ArrowDown,
  Settings2,
  ExternalLink,
  ZoomIn,
} from 'lucide-react';
import { toast } from 'sonner';

import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import BreadcrumbNav from '@/components/BreadcrumbNav.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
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

const formatPrice = (value) => {
  if (value === null || value === undefined || value === '' || isNaN(Number(value))) {
    return null;
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(Number(value));
};

const PILLAR_ICONS = [FlaskConical, Leaf, Sparkles, Heart, ShoppingBag, ExternalLink];

const DEFAULT_CONTENT = {
  page_title: "Support Indonesia's Algal Research",
  intro_paragraph_1:
    "Indonesia is one of the countries with the richest algal diversity in the world. Yet documentation and exploration of that diversity remain far from sufficient. Many species are still unidentified, many habitats unexplored, and the available data scattered across many sources.",
  intro_paragraph_2:
    "PhycoDatabase is committed to gathering, verifying, and publishing algal occurrence data openly, so it can be used by researchers, conservationists, and the wider public. Your support helps expand field exploration, improve data quality, and keep access to the data free for everyone.",
  pillars: [
    { title: 'Field Exploration', description: 'Supporting expeditions and algal sampling across the many regions of Indonesia.' },
    { title: 'Documentation & Data', description: 'Helping identification, documentation, and open publication of verified occurrence data.' },
    { title: 'Open Access', description: 'Keeping the database free and accessible for every researcher and conservationist.' },
  ],
  merch_eyebrow: 'Buy Our Merch',
  merch_heading: 'Merchandise Catalog',
  merch_description:
    "One way to support this research is by purchasing our official merchandise. Every purchase contributes directly to the exploration and documentation of Indonesia's algal diversity.",
  empty_title: 'No products yet',
  empty_description: 'The merchandise catalog will be available soon. Please check back later.',
  cta_heading: 'Want to contribute more?',
  cta_paragraph:
    'Beyond buying merchandise, you can contribute by sharing algal occurrence data from your area. Every record helps enrich the documentation of Indonesia\u2019s algal diversity.',
  cta_button: 'Start Contributing',
  how_to_order_heading: 'How to Order',
  how_to_order_text:
    'To order any merchandise, reach out through one of the contact links below. Our team will follow up with availability and delivery details. Payments and checkout are handled outside this website.',
  how_to_order_empty: 'Order links will be published here soon. Please check back later.',
};

const parsePillars = (raw) => {
  if (!raw) return DEFAULT_CONTENT.pillars;
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : DEFAULT_CONTENT.pillars;
    } catch (_) {
      return DEFAULT_CONTENT.pillars;
    }
  }
  return DEFAULT_CONTENT.pillars;
};

// Build the list of image URLs for a product from both the multi `images`
// field and the legacy single `image` field.
const buildProductImages = (product) => {
  const urls = [];
  const seen = new Set();
  const multi = product.images;
  if (Array.isArray(multi)) {
    for (const f of multi) {
      if (!f) continue;
      const url = pb.files.getUrl(product, f, { thumb: '600x600' });
      if (!seen.has(f)) {
        seen.add(f);
        urls.push({ filename: f, url });
      }
    }
  } else if (product.image) {
    const url = pb.files.getUrl(product, product.image, { thumb: '600x600' });
    if (!seen.has(product.image)) {
      seen.add(product.image);
      urls.push({ filename: product.image, url, source: 'image' });
    }
  }
  return urls;
};

export default function SupportPage() {
  const [products, setProducts] = useState([]);
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [contentId, setContentId] = useState(null);
  const [orderLinks, setOrderLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(pb.authStore.isValid);
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [contentDialogOpen, setContentDialogOpen] = useState(false);
  const [linksDialogOpen, setLinksDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [clearingOrderLink, setClearingOrderLink] = useState(false);
  const [detailProduct, setDetailProduct] = useState(null);

  const { register, handleSubmit, setValue, watch, control, reset, formState: { errors } } = useForm({
    defaultValues: {
      name: '',
      description: '',
      price: '',
      is_visible: true,
      order_link_label: '',
      order_link_url: '',
      order_link_visible: false,
    },
  });

  useEffect(() => {
    const unsubscribe = pb.authStore.onChange((token) => {
      setIsAdmin(!!token);
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      const records = await pb.collection('merch_products').getFullList({
        sort: 'created',
        $autoCancel: false,
      });
      setProducts(records);
    } catch (err) {
      console.error('Error fetching merch products:', err);
      toast.error('Failed to load the product catalog.');
    }
  }, []);

  const fetchContent = useCallback(async () => {
    try {
      const records = await pb.collection('support_content').getFullList({
        $autoCancel: false,
      });
      if (records.length > 0) {
        const rec = records[0];
        setContentId(rec.id);
        setContent({
          ...DEFAULT_CONTENT,
          ...rec,
          pillars: parsePillars(rec.pillars),
        });
      }
    } catch (err) {
      console.error('Error fetching support content:', err);
    }
  }, []);

  const fetchOrderLinks = useCallback(async () => {
    try {
      const records = await pb.collection('order_links').getFullList({
        sort: 'sort_order,created',
        $autoCancel: false,
      });
      setOrderLinks(records);
    } catch (err) {
      console.error('Error fetching order links:', err);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      await Promise.all([fetchProducts(), fetchContent(), fetchOrderLinks()]);
      if (active) setLoading(false);
    })();
    return () => { active = false; };
  }, [fetchProducts, fetchContent, fetchOrderLinks]);

  // ---------------- Product form (multi-image) ----------------
  const [imageList, setImageList] = useState([]); // {filename, url, source}
  const [newFiles, setNewFiles] = useState([]); // {key, file, preview}

  const openAdd = () => {
    setEditingProduct(null);
    reset({ name: '', description: '', price: '', is_visible: true, order_link_label: '', order_link_url: '', order_link_visible: false });
    setImageList([]);
    setNewFiles([]);
    setProductDialogOpen(true);
  };

  const openEdit = (product) => {
    setEditingProduct(product);
    reset({
      name: product.name || '',
      description: product.description || '',
      price: product.price ?? '',
      is_visible: product.is_visible ?? true,
      order_link_label: product.order_link_label || '',
      order_link_url: product.order_link_url || '',
      order_link_visible: product.order_link_visible ?? false,
    });
    const imgs = buildProductImages(product).map((i) => ({
      filename: i.filename,
      url: i.url,
      source: i.source || 'images',
    }));
    setImageList(imgs);
    setNewFiles([]);
    setProductDialogOpen(true);
  };

  const handleAddFiles = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const additions = files.map((file, idx) => ({
      key: `new-${Date.now()}-${idx}`,
      file,
      preview: URL.createObjectURL(file),
    }));
    setNewFiles((prev) => [...prev, ...additions]);
    e.target.value = '';
  };

  const removeExistingImage = (filename) => {
    setImageList((prev) => prev.filter((i) => i.filename !== filename));
  };

  const removeNewFile = (key) => {
    setNewFiles((prev) => {
      const found = prev.find((f) => f.key === key);
      if (found && found.preview) URL.revokeObjectURL(found.preview);
      return prev.filter((f) => f.key !== key);
    });
  };

  const onProductSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', data.name.trim());
      if (data.description) formData.append('description', data.description.trim());
      if (data.price !== '' && data.price !== null && data.price !== undefined) {
        formData.append('price', Number(data.price));
      }
      formData.append('is_visible', data.is_visible);
      formData.append('order_link_label', (data.order_link_label || '').trim());
      formData.append('order_link_url', (data.order_link_url || '').trim());
      formData.append('order_link_visible', data.order_link_visible);

      // Keep existing images that belong to the multi `images` field.
      const keptImagesField = imageList.filter((i) => i.source === 'images');
      for (const img of keptImagesField) {
        formData.append('images', img.filename);
      }
      // Append newly uploaded files to the multi `images` field.
      for (const f of newFiles) {
        formData.append('images', f.file);
      }
      // Legacy single `image` field: keep it if still present, otherwise clear.
      const keptLegacy = imageList.find((i) => i.source === 'image');
      formData.append('image', keptLegacy ? keptLegacy.filename : '');

      if (editingProduct) {
        const updated = await pb.collection('merch_products').update(editingProduct.id, formData, { $autoCancel: false });
        setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        toast.success('Product updated successfully.');
      } else {
        const created = await pb.collection('merch_products').create(formData, { $autoCancel: false });
        setProducts((prev) => [...prev, created]);
        toast.success('New product added successfully.');
      }

      setProductDialogOpen(false);
      reset();
      setImageList([]);
      setNewFiles([]);
    } catch (err) {
      console.error('Error saving product:', err);
      toast.error(err?.response?.message || 'Failed to save the product. Make sure you are signed in as an admin.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      await pb.collection('merch_products').delete(deletingId, { $autoCancel: false });
      setProducts((prev) => prev.filter((p) => p.id !== deletingId));
      toast.success('Product deleted successfully.');
    } catch (err) {
      console.error('Error deleting product:', err);
      toast.error('Failed to delete the product.');
    } finally {
      setDeletingId(null);
    }
  };

  const toggleVisible = async (product) => {
    try {
      const updated = await pb.collection('merch_products').update(
        product.id,
        { is_visible: !product.is_visible },
        { $autoCancel: false },
      );
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      toast.success(updated.is_visible ? 'Product shown in the catalog.' : 'Product hidden from the catalog.');
    } catch (err) {
      console.error('Error toggling visibility:', err);
      toast.error('Failed to change the visibility status.');
    }
  };

  const publicProducts = products.filter((p) => p.is_visible);
  const publicOrderLinks = orderLinks.filter((l) => l.is_visible);
  const pillars = content.pillars || DEFAULT_CONTENT.pillars;

  const ProductCard = ({ product, onOpenDetail }) => {
    const images = useMemo(() => buildProductImages(product), [product]);
    const [idx, setIdx] = useState(0);
    useEffect(() => { setIdx(0); }, [product.id]);
    const price = formatPrice(product.price);
    const hasMulti = images.length > 1;
    const showOrderLink = product.order_link_visible && product.order_link_url && URL_REGEX.test(product.order_link_url);

    const openDetail = () => onOpenDetail(product);
    const handleCardKey = (e) => {
      if (e.target !== e.currentTarget) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDetail();
      }
    };
    const stop = (e) => e.stopPropagation();

    return (
      <Card className="overflow-hidden border-border/50 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group flex flex-col h-full">
        <div
          role="button"
          tabIndex={0}
          aria-label={`View details for ${product.name}`}
          onClick={openDetail}
          onKeyDown={handleCardKey}
          className="flex flex-col flex-1 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        >
          <div className="relative aspect-square overflow-hidden bg-muted">
            {images.length > 0 ? (
              <>
                <img
                  src={images[idx]?.url}
                  alt={product.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                {hasMulti && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous image"
                      onClick={(e) => { stop(e); setIdx((i) => (i - 1 + images.length) % images.length); }}
                      onKeyDown={stop}
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/80 hover:bg-background text-foreground flex items-center justify-center shadow border border-border/50 backdrop-blur-sm transition"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next image"
                      onClick={(e) => { stop(e); setIdx((i) => (i + 1) % images.length); }}
                      onKeyDown={stop}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/80 hover:bg-background text-foreground flex items-center justify-center shadow border border-border/50 backdrop-blur-sm transition"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5 pointer-events-none">
                      {images.map((im, i) => (
                        <span
                          key={im.filename + i}
                          className={`block h-1.5 rounded-full transition-all ${i === idx ? 'w-5 bg-background' : 'w-1.5 bg-background/50'}`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground/40">
                <ImageIcon className="w-12 h-12" />
              </div>
            )}
            {!product.is_visible && (
              <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground border pointer-events-none">
                <EyeOff className="w-3 h-3" /> Hidden
              </span>
            )}
          </div>
          <CardContent className="p-4 flex flex-col flex-1">
            <h3 className="font-semibold text-foreground leading-snug line-clamp-2">{product.name}</h3>
            {product.description && (
              <p className="text-sm text-muted-foreground mt-2 line-clamp-3 flex-1">{product.description}</p>
            )}
            <div className="mt-3 flex items-center justify-between gap-2">
              {price ? (
                <span className="text-base font-bold text-primary">{price}</span>
              ) : (
                <span className="text-sm text-muted-foreground italic">Price not set</span>
              )}
            </div>
          </CardContent>
        </div>

        {showOrderLink && (
          <div className="px-4 pb-2">
            <Button asChild className="w-full gap-2" size="sm">
              <a href={product.order_link_url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-4 h-4" />
                {product.order_link_label?.trim() || 'Order now'}
              </a>
            </Button>
          </div>
        )}

        {isAdmin && (
          <div className="px-4 pb-4 pt-3 border-t border-border/60 flex items-center gap-1">
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs" onClick={() => openEdit(product)}>
              <Edit className="w-3.5 h-3.5" /> Edit
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-xs"
              onClick={() => toggleVisible(product)}
              title={product.is_visible ? 'Hide' : 'Show'}
            >
              {product.is_visible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {product.is_visible ? 'Hide' : 'Show'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-xs text-destructive hover:text-destructive ml-auto"
              onClick={() => setDeletingId(product.id)}
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </Button>
          </div>
        )}
      </Card>
    );
  };

  return (
    <>
      <Helmet>
        <title>Support - PhycoDatabase</title>
        <meta name="description" content="Support exploratory research to document Indonesia's algal diversity, including support through Buy Our Merch." />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-muted/10">
        <Header />

        <main className="flex-1">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <BreadcrumbNav
              items={[
                { label: 'Home', path: '/' },
                { label: 'Support', path: '/support' },
              ]}
            />

            {/* Admin toolbar */}
            {isAdmin && (
              <div className="flex flex-wrap items-center gap-2 mb-6 p-3 rounded-xl border border-primary/30 bg-primary/5">
                <span className="text-sm font-medium text-primary inline-flex items-center gap-1.5 mr-1">
                  <Settings2 className="w-4 h-4" /> Admin
                </span>
                <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setContentDialogOpen(true)}>
                  <Edit className="w-3.5 h-3.5" /> Edit Page Content
                </Button>
                <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setLinksDialogOpen(true)}>
                  <Link2 className="w-3.5 h-3.5" /> Manage Order Links
                </Button>
              </div>
            )}

            {/* Hero / Narrative */}
            <section className="py-12 md:py-16">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="max-w-3xl mx-auto text-center"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 text-primary mb-6">
                  <Heart className="w-8 h-8" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground mb-5">
                  {content.page_title}
                </h1>
                {content.intro_paragraph_1 && (
                  <p className="text-lg text-muted-foreground leading-relaxed">
                    {content.intro_paragraph_1}
                  </p>
                )}
                {content.intro_paragraph_2 && (
                  <p className="text-lg text-muted-foreground leading-relaxed mt-4">
                    {content.intro_paragraph_2}
                  </p>
                )}
              </motion.div>
            </section>

            {/* Support pillars */}
            <section className="pb-8">
              <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                {pillars.map((item, i) => {
                  const Icon = PILLAR_ICONS[i % PILLAR_ICONS.length] || Leaf;
                  return (
                    <Card key={i} className="border-border/50 shadow-sm">
                      <CardContent className="p-6 text-center">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-primary/10 text-primary mb-4">
                          <Icon className="w-6 h-6" />
                        </div>
                        <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </section>

            {/* Merch catalog */}
            <section className="py-12 md:py-16 border-t border-border/60">
              <div className="max-w-6xl mx-auto">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
                  <div>
                    <div className="inline-flex items-center gap-2 text-primary font-semibold mb-2">
                      <ShoppingBag className="w-5 h-5" />
                      <span className="text-sm uppercase tracking-wider">{content.merch_eyebrow}</span>
                    </div>
                    <h2 className="text-3xl md:text-4xl font-bold text-foreground tracking-tight">
                      {content.merch_heading}
                    </h2>
                    <p className="text-muted-foreground mt-2 max-w-xl">{content.merch_description}</p>
                  </div>
                  {isAdmin && (
                    <Button onClick={openAdd} className="gap-2 shrink-0">
                      <Plus className="w-4 h-4" />
                      Add Product
                    </Button>
                  )}
                </div>

                {loading ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="flex flex-col bg-card rounded-xl border shadow-sm overflow-hidden">
                        <Skeleton className="aspect-square w-full rounded-none" />
                        <div className="p-4 space-y-2">
                          <Skeleton className="h-5 w-3/4" />
                          <Skeleton className="h-3 w-full" />
                          <Skeleton className="h-3 w-2/3" />
                          <Skeleton className="h-5 w-1/2 mt-2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : publicProducts.length === 0 ? (
                  <div className="empty-state-container">
                    <ShoppingBag className="w-10 h-10 text-muted-foreground mb-3 opacity-50" />
                    <h3 className="text-lg font-semibold text-foreground mb-1">{content.empty_title}</h3>
                    <p className="text-sm text-muted-foreground">{content.empty_description}</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                    {publicProducts.map((product) => (
                      <ProductCard key={product.id} product={product} onOpenDetail={setDetailProduct} />
                    ))}
                  </div>
                )}

                {/* Hidden products management list (admin only) */}
                {isAdmin && !loading && products.some((p) => !p.is_visible) && (
                  <div className="mt-10">
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                      Hidden Products
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                      {products.filter((p) => !p.is_visible).map((product) => (
                        <ProductCard key={product.id} product={product} onOpenDetail={setDetailProduct} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* How to Order */}
            <section className="py-12 md:py-16 border-t border-border/60">
              <div className="max-w-3xl mx-auto text-center">
                <div className="inline-flex items-center gap-2 text-primary font-semibold mb-2">
                  <ShoppingBag className="w-5 h-5" />
                  <span className="text-sm uppercase tracking-wider">{content.how_to_order_heading}</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-foreground tracking-tight mb-4">
                  {content.how_to_order_heading}
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-8">{content.how_to_order_text}</p>
                {publicOrderLinks.length > 0 ? (
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {publicOrderLinks.map((link) => (
                      <Button key={link.id} asChild className="gap-2 rounded-full shadow-sm hover:shadow-md transition-all">
                        <a href={link.url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-4 h-4" />
                          {link.label}
                        </a>
                      </Button>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">{content.how_to_order_empty}</p>
                )}
              </div>
            </section>

            {/* CTA */}
            <section className="py-12 md:py-16 border-t border-border/60">
              <div className="max-w-3xl mx-auto text-center bg-card border rounded-3xl p-8 md:p-12 shadow-sm">
                <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                  {content.cta_heading}
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-6">{content.cta_paragraph}</p>
                <Button size="lg" className="rounded-full px-8 shadow-lg hover:shadow-xl transition-all" asChild>
                  <a href="/contribute">{content.cta_button}</a>
                </Button>
              </div>
            </section>
          </div>
        </main>

        <Footer />
      </div>

      {/* Product Add / Edit Dialog (multi-image) */}
      <Dialog open={productDialogOpen} onOpenChange={(open) => { if (!isSubmitting) setProductDialogOpen(open); }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onProductSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                placeholder="e.g. Algae Biodiversity T-shirt"
                {...register('name', { required: 'Product name is required', maxLength: { value: 200, message: 'Maximum 200 characters' } })}
              />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                rows={3}
                placeholder="Short product description..."
                {...register('description')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Price (optional)</Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="any"
                placeholder="e.g. 150000"
                {...register('price', {
                  validate: (v) => v === '' || v === null || v === undefined || (!isNaN(Number(v)) && Number(v) >= 0) || 'Price must be a positive number',
                })}
              />
              {errors.price && <p className="text-sm text-destructive">{errors.price.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Product Images</Label>
              <p className="text-xs text-muted-foreground">Upload multiple images. The first image is shown first in the catalog.</p>
              <div className="border-2 border-dashed border-border rounded-xl p-4 hover:bg-muted/50 transition-colors">
                {/* Existing + new previews grid */}
                <div className="grid grid-cols-3 gap-3 mb-3">
                  {imageList.map((img) => (
                    <div key={img.filename} className="relative aspect-square rounded-lg overflow-hidden border group">
                      <img src={img.url} alt="Product image" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeExistingImage(img.filename)}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shadow opacity-90 hover:opacity-100"
                        aria-label="Remove image"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {newFiles.map((f) => (
                    <div key={f.key} className="relative aspect-square rounded-lg overflow-hidden border group">
                      <img src={f.preview} alt="New upload" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeNewFile(f.key)}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shadow opacity-90 hover:opacity-100"
                        aria-label="Remove image"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <Input
                  id="merch_images"
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  multiple
                  className="text-sm file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                  onChange={handleAddFiles}
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <Label htmlFor="is_visible" className="cursor-pointer font-medium">Show in Public Catalog</Label>
                <p className="text-xs text-muted-foreground">Hide to keep as a draft.</p>
              </div>
              <Controller
                name="is_visible"
                control={control}
                render={({ field }) => (
                  <Switch
                    id="is_visible"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>

            {/* Product-specific order link */}
            <div className="space-y-3 rounded-lg border border-border p-3">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="font-medium">Product Order Link</Label>
                  <p className="text-xs text-muted-foreground">Show an "Order now" button on this product's card.</p>
                </div>
                <Controller
                  name="order_link_visible"
                  control={control}
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      aria-label="Show product order link"
                    />
                  )}
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="order_link_label">Link Label</Label>
                  <Input
                    id="order_link_label"
                    placeholder="Order now"
                    {...register('order_link_label', { maxLength: { value: 200, message: 'Maximum 200 characters' } })}
                  />
                  <p className="text-xs text-muted-foreground">Defaults to "Order now" when empty.</p>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="order_link_url">Link URL</Label>
                  <Input
                    id="order_link_url"
                    placeholder="https://..."
                    {...register('order_link_url', {
                      validate: (v) => {
                        if (!v || !v.trim()) return true;
                        return URL_REGEX.test(v.trim()) || 'Please enter a valid URL starting with http:// or https://';
                      },
                    })}
                  />
                </div>
              </div>
              {errors.order_link_url && <p className="text-sm text-destructive">{errors.order_link_url.message}</p>}
              {editingProduct && (watch('order_link_url') || watch('order_link_label')) && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="gap-1.5 text-destructive hover:text-destructive"
                  onClick={() => setClearingOrderLink(true)}
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove Order Link
                </Button>
              )}
            </div>

            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => { if (!isSubmitting) setProductDialogOpen(false); }} disabled={isSubmitting}>
                <X className="w-4 h-4 mr-1" /> Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <><Loader2 className="w-4 h-4 mr-1 animate-spin" /> Saving...</>
                ) : (
                  <><Save className="w-4 h-4 mr-1" /> {editingProduct ? 'Save Changes' : 'Add Product'}</>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Page Content Editor Dialog */}
      <ContentEditorDialog
        open={contentDialogOpen}
        onOpenChange={setContentDialogOpen}
        content={content}
        contentId={contentId}
        onSaved={(rec) => {
          setContent({ ...DEFAULT_CONTENT, ...rec, pillars: parsePillars(rec.pillars) });
          setContentId(rec.id);
        }}
      />

      {/* Order Links Manager Dialog */}
      <OrderLinksDialog
        open={linksDialogOpen}
        onOpenChange={setLinksDialogOpen}
        links={orderLinks}
        onChanged={fetchOrderLinks}
      />

      {/* Clear product order link confirmation */}
      <AlertDialog open={clearingOrderLink} onOpenChange={setClearingOrderLink}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this product's order link?</AlertDialogTitle>
            <AlertDialogDescription>
              The order link label and URL will be cleared from this product. Save the product to apply the change.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setValue('order_link_label', '');
                setValue('order_link_url', '');
                setValue('order_link_visible', false);
                setClearingOrderLink(false);
                toast.success('Order link will be removed when you save.');
              }}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Product detail modal */}
      <ProductDetailDialog
        product={detailProduct}
        open={!!detailProduct}
        onOpenChange={(o) => { if (!o) setDetailProduct(null); }}
      />

      {/* Delete confirmation */}
      <AlertDialog open={!!deletingId} onOpenChange={(open) => !open && setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this product?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The product will be permanently removed from the catalog.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

// ---------------------------------------------------------------------
// Admin: Page Content Editor (all editable Support-page copy)
// ---------------------------------------------------------------------
function ContentEditorDialog({ open, onOpenChange, content, contentId, onSaved }) {
  const [form, setForm] = useState(content);
  const [pillars, setPillars] = useState(content.pillars || []);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(content);
      setPillars(content.pillars || []);
    }
  }, [open, content]);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const updatePillar = (i, key, value) => {
    setPillars((prev) => prev.map((p, idx) => (idx === i ? { ...p, [key]: value } : p)));
  };
  const addPillar = () => setPillars((prev) => [...prev, { title: '', description: '' }]);
  const removePillar = (i) => setPillars((prev) => prev.filter((_, idx) => idx !== i));
  const movePillar = (i, dir) => {
    setPillars((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        page_title: form.page_title || '',
        intro_paragraph_1: form.intro_paragraph_1 || '',
        intro_paragraph_2: form.intro_paragraph_2 || '',
        pillars: JSON.stringify(pillars),
        merch_eyebrow: form.merch_eyebrow || '',
        merch_heading: form.merch_heading || '',
        merch_description: form.merch_description || '',
        empty_title: form.empty_title || '',
        empty_description: form.empty_description || '',
        cta_heading: form.cta_heading || '',
        cta_paragraph: form.cta_paragraph || '',
        cta_button: form.cta_button || '',
        how_to_order_heading: form.how_to_order_heading || '',
        how_to_order_text: form.how_to_order_text || '',
        how_to_order_empty: form.how_to_order_empty || '',
      };
      let rec;
      if (contentId) {
        rec = await pb.collection('support_content').update(contentId, payload, { $autoCancel: false });
      } else {
        rec = await pb.collection('support_content').create(payload, { $autoCancel: false });
      }
      onSaved(rec);
      toast.success('Page content saved successfully.');
      onOpenChange(false);
    } catch (err) {
      console.error('Error saving content:', err);
      toast.error(err?.response?.message || 'Failed to save page content.');
    } finally {
      setSaving(false);
    }
  };

  const fieldCls = 'space-y-2';

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!saving) onOpenChange(o); }}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Page Content</DialogTitle>
        </DialogHeader>
        <div className="space-y-5">
          <div className={fieldCls}>
            <Label>Page Title</Label>
            <Input value={form.page_title || ''} onChange={(e) => setField('page_title', e.target.value)} />
          </div>
          <div className={fieldCls}>
            <Label>Intro Paragraph 1</Label>
            <Textarea rows={3} value={form.intro_paragraph_1 || ''} onChange={(e) => setField('intro_paragraph_1', e.target.value)} />
          </div>
          <div className={fieldCls}>
            <Label>Intro Paragraph 2</Label>
            <Textarea rows={3} value={form.intro_paragraph_2 || ''} onChange={(e) => setField('intro_paragraph_2', e.target.value)} />
          </div>

          {/* Pillars editor */}
          <div className={fieldCls}>
            <div className="flex items-center justify-between">
              <Label>Support Pillars</Label>
              <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={addPillar}>
                <Plus className="w-3.5 h-3.5" /> Add Pillar
              </Button>
            </div>
            <div className="space-y-3">
              {pillars.map((p, i) => (
                <div key={i} className="rounded-lg border border-border p-3 space-y-2 bg-muted/30">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-medium text-muted-foreground mr-1">#{i + 1}</span>
                    <Button type="button" variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => movePillar(i, -1)} disabled={i === 0}>
                      <ArrowUp className="w-3.5 h-3.5" />
                    </Button>
                    <Button type="button" variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => movePillar(i, 1)} disabled={i === pillars.length - 1}>
                      <ArrowDown className="w-3.5 h-3.5" />
                    </Button>
                    <Button type="button" variant="ghost" size="sm" className="h-7 w-7 p-0 ml-auto text-destructive hover:text-destructive" onClick={() => removePillar(i)}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <Input placeholder="Pillar title" value={p.title || ''} onChange={(e) => updatePillar(i, 'title', e.target.value)} />
                  <Textarea rows={2} placeholder="Pillar description" value={p.description || ''} onChange={(e) => updatePillar(i, 'description', e.target.value)} />
                </div>
              ))}
              {pillars.length === 0 && (
                <p className="text-sm text-muted-foreground italic">No pillars. Click "Add Pillar" to create one.</p>
              )}
            </div>
          </div>

          <div className={fieldCls}>
            <Label>Merch Eyebrow Text</Label>
            <Input value={form.merch_eyebrow || ''} onChange={(e) => setField('merch_eyebrow', e.target.value)} />
          </div>
          <div className={fieldCls}>
            <Label>Merch Heading</Label>
            <Input value={form.merch_heading || ''} onChange={(e) => setField('merch_heading', e.target.value)} />
          </div>
          <div className={fieldCls}>
            <Label>Merch Description</Label>
            <Textarea rows={2} value={form.merch_description || ''} onChange={(e) => setField('merch_description', e.target.value)} />
          </div>
          <div className={fieldCls}>
            <Label>Empty Catalog Title</Label>
            <Input value={form.empty_title || ''} onChange={(e) => setField('empty_title', e.target.value)} />
          </div>
          <div className={fieldCls}>
            <Label>Empty Catalog Description</Label>
            <Input value={form.empty_description || ''} onChange={(e) => setField('empty_description', e.target.value)} />
          </div>
          <div className={fieldCls}>
            <Label>How to Order Heading</Label>
            <Input value={form.how_to_order_heading || ''} onChange={(e) => setField('how_to_order_heading', e.target.value)} />
          </div>
          <div className={fieldCls}>
            <Label>How to Order Text</Label>
            <Textarea rows={3} value={form.how_to_order_text || ''} onChange={(e) => setField('how_to_order_text', e.target.value)} />
          </div>
          <div className={fieldCls}>
            <Label>How to Order Empty State</Label>
            <Input value={form.how_to_order_empty || ''} onChange={(e) => setField('how_to_order_empty', e.target.value)} />
          </div>
          <div className={fieldCls}>
            <Label>CTA Heading</Label>
            <Input value={form.cta_heading || ''} onChange={(e) => setField('cta_heading', e.target.value)} />
          </div>
          <div className={fieldCls}>
            <Label>CTA Paragraph</Label>
            <Textarea rows={2} value={form.cta_paragraph || ''} onChange={(e) => setField('cta_paragraph', e.target.value)} />
          </div>
          <div className={fieldCls}>
            <Label>CTA Button Label</Label>
            <Input value={form.cta_button || ''} onChange={(e) => setField('cta_button', e.target.value)} />
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={() => { if (!saving) onOpenChange(false); }} disabled={saving}>
            <X className="w-4 h-4 mr-1" /> Cancel
          </Button>
          <Button type="button" onClick={handleSave} disabled={saving}>
            {saving ? (
              <><Loader2 className="w-4 h-4 mr-1 animate-spin" /> Saving...</>
            ) : (
              <><Save className="w-4 h-4 mr-1" /> Save Content</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------
// Admin: Order Links Manager
// ---------------------------------------------------------------------
const URL_REGEX = /^(https?:\/\/)[^\s/$.?#].[^\s]*$/i;

function OrderLinksDialog({ open, onOpenChange, links, onChanged }) {
  const [draft, setDraft] = useState({ label: '', url: '' });
  const [editingId, setEditingId] = useState(null);
  const [savingId, setSavingId] = useState(null);
  const [deletingLink, setDeletingLink] = useState(null);
  const [error, setError] = useState('');

  const resetDraft = () => {
    setDraft({ label: '', url: '' });
    setEditingId(null);
    setError('');
  };

  useEffect(() => {
    if (!open) resetDraft();
  }, [open]);

  const validateUrl = (url) => URL_REGEX.test(url.trim());

  const submitDraft = async () => {
    setError('');
    if (!draft.label.trim()) {
      setError('Label is required.');
      return;
    }
    if (!draft.url.trim()) {
      setError('URL is required.');
      return;
    }
    if (!validateUrl(draft.url)) {
      setError('Please enter a valid URL starting with http:// or https://');
      return;
    }
    setSavingId('draft');
    try {
      if (editingId) {
        await pb.collection('order_links').update(editingId, {
          label: draft.label.trim(),
          url: draft.url.trim(),
        }, { $autoCancel: false });
        toast.success('Order link updated.');
      } else {
        const maxOrder = links.reduce((m, l) => Math.max(m, l.sort_order || 0), 0);
        await pb.collection('order_links').create({
          label: draft.label.trim(),
          url: draft.url.trim(),
          is_visible: true,
          sort_order: maxOrder + 1,
        }, { $autoCancel: false });
        toast.success('Order link added.');
      }
      resetDraft();
      await onChanged();
    } catch (err) {
      console.error('Error saving order link:', err);
      toast.error(err?.response?.message || 'Failed to save the order link.');
    } finally {
      setSavingId(null);
    }
  };

  const toggleVisible = async (link) => {
    try {
      await pb.collection('order_links').update(link.id, { is_visible: !link.is_visible }, { $autoCancel: false });
      toast.success(link.is_visible ? 'Order link hidden.' : 'Order link shown.');
      await onChanged();
    } catch (err) {
      console.error('Error toggling link:', err);
      toast.error('Failed to change the link visibility.');
    }
  };

  const moveLink = async (link, dir) => {
    const sorted = [...links].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    const i = sorted.findIndex((l) => l.id === link.id);
    const j = i + dir;
    if (j < 0 || j >= sorted.length) return;
    const a = sorted[i];
    const b = sorted[j];
    try {
      await Promise.all([
        pb.collection('order_links').update(a.id, { sort_order: b.sort_order || 0 }, { requestKey: `link-${a.id}` }),
        pb.collection('order_links').update(b.id, { sort_order: a.sort_order || 0 }, { requestKey: `link-${b.id}` }),
      ]);
      await onChanged();
    } catch (err) {
      console.error('Error reordering links:', err);
      toast.error('Failed to reorder the links.');
    }
  };

  const startEdit = (link) => {
    setEditingId(link.id);
    setDraft({ label: link.label || '', url: link.url || '' });
    setError('');
  };

  const confirmDelete = async () => {
    if (!deletingLink) return;
    try {
      await pb.collection('order_links').delete(deletingLink.id, { $autoCancel: false });
      toast.success('Order link deleted.');
      await onChanged();
    } catch (err) {
      console.error('Error deleting link:', err);
      toast.error('Failed to delete the order link.');
    } finally {
      setDeletingLink(null);
    }
  };

  const sortedLinks = [...links].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

  return (
    <>
      <Dialog open={open} onOpenChange={(o) => { if (savingId === null) onOpenChange(o); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage Order Links</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Add / edit form */}
            <div className="rounded-lg border border-border p-4 space-y-3 bg-muted/30">
              <h4 className="text-sm font-semibold">{editingId ? 'Edit Link' : 'Add New Link'}</h4>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="link-label">Label</Label>
                  <Input
                    id="link-label"
                    placeholder="e.g. Order via WhatsApp"
                    value={draft.label}
                    onChange={(e) => setDraft((d) => ({ ...d, label: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="link-url">URL</Label>
                  <Input
                    id="link-url"
                    placeholder="https://..."
                    value={draft.url}
                    onChange={(e) => setDraft((d) => ({ ...d, url: e.target.value }))}
                  />
                </div>
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <div className="flex gap-2">
                <Button type="button" size="sm" onClick={submitDraft} disabled={savingId === 'draft'}>
                  {savingId === 'draft' ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Plus className="w-4 h-4 mr-1" />}
                  {editingId ? 'Update Link' : 'Add Link'}
                </Button>
                {editingId && (
                  <Button type="button" size="sm" variant="outline" onClick={resetDraft}>Cancel</Button>
                )}
              </div>
            </div>

            {/* Existing links list */}
            <div className="space-y-2">
              {sortedLinks.length === 0 ? (
                <p className="text-sm text-muted-foreground italic text-center py-4">No order links yet. Add one above.</p>
              ) : (
                sortedLinks.map((link, i) => (
                  <div key={link.id} className="flex items-center gap-2 rounded-lg border border-border p-3">
                    <div className="flex flex-col">
                      <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => moveLink(link, -1)} disabled={i === 0}>
                        <ArrowUp className="w-3.5 h-3.5" />
                      </Button>
                      <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => moveLink(link, 1)} disabled={i === sortedLinks.length - 1}>
                        <ArrowDown className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-foreground truncate">{link.label}</p>
                      <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline truncate block">
                        {link.url}
                      </a>
                    </div>
                    <Button type="button" variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => toggleVisible(link)} title={link.is_visible ? 'Hide' : 'Show'}>
                      {link.is_visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </Button>
                    <Button type="button" variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => startEdit(link)} title="Edit">
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="sm" className="h-8 w-8 p-0 text-destructive hover:text-destructive" onClick={() => setDeletingLink(link)} title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deletingLink} onOpenChange={(o) => !o && setDeletingLink(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this order link?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The link "{deletingLink?.label}" will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

// ---------------------------------------------------------------------
// Public: Product Detail Modal with gallery + lightbox
// ---------------------------------------------------------------------
function ProductDetailDialog({ product, open, onOpenChange }) {
  const images = useMemo(() => (product ? buildProductImages(product) : []), [product]);
  const [idx, setIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const lightboxRef = useRef(null);

  useEffect(() => {
    setIdx(0);
    setLightbox(false);
  }, [product?.id]);

  useEffect(() => {
    if (!lightbox) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); setLightbox(false); }
      else if (e.key === 'ArrowRight' && images.length > 1) { setIdx((i) => (i + 1) % images.length); }
      else if (e.key === 'ArrowLeft' && images.length > 1) { setIdx((i) => (i - 1 + images.length) % images.length); }
    };
    window.addEventListener('keydown', onKey);
    lightboxRef.current?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, images.length]);

  const price = product ? formatPrice(product.price) : null;
  const showOrderLink = product
    && product.order_link_visible
    && product.order_link_url
    && URL_REGEX.test(product.order_link_url);
  const current = images[idx];

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="pr-8">{product?.name || 'Product details'}</DialogTitle>
          </DialogHeader>
          {product ? (
            <div className="grid md:grid-cols-2 gap-6">
              {/* Gallery */}
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => images.length > 0 && setLightbox(true)}
                  disabled={images.length === 0}
                  aria-label={images.length > 0 ? 'View image larger' : 'No image available'}
                  className="relative aspect-square w-full overflow-hidden rounded-xl bg-muted border border-border/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
                >
                  {current ? (
                    <img src={current.url} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground/40">
                      <ImageIcon className="w-12 h-12" />
                    </div>
                  )}
                  {images.length > 0 && (
                    <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-background/80 px-2 py-1 text-xs font-medium text-foreground shadow border border-border/50 backdrop-blur-sm pointer-events-none">
                      <ZoomIn className="w-3.5 h-3.5" /> View
                    </span>
                  )}
                </button>
                {images.length > 1 ? (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {images.map((im, i) => (
                      <button
                        key={im.filename + i}
                        type="button"
                        onClick={() => setIdx(i)}
                        aria-label={`View image ${i + 1}`}
                        aria-current={i === idx}
                        className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border transition focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${i === idx ? 'border-primary ring-1 ring-primary' : 'border-border/50 opacity-70 hover:opacity-100'}`}
                      >
                        <img src={im.url} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                ) : images.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic text-center">No images available for this product.</p>
                ) : null}
              </div>

              {/* Details */}
              <div className="flex flex-col">
                {price ? (
                  <span className="text-2xl font-bold text-primary mb-3">{price}</span>
                ) : (
                  <span className="text-sm text-muted-foreground italic mb-3">Price not set</span>
                )}
                {product.description ? (
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{product.description}</p>
                ) : (
                  <p className="text-sm text-muted-foreground italic">No description available.</p>
                )}
                {showOrderLink && (
                  <Button asChild className="mt-6 gap-2 self-start" size="lg">
                    <a href={product.order_link_url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4" />
                      {product.order_link_label?.trim() || 'Order now'}
                    </a>
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="py-10 flex flex-col items-center justify-center text-muted-foreground">
              <Loader2 className="w-6 h-6 animate-spin mb-2" />
              <p className="text-sm">Loading product details…</p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Lightbox */}
      {lightbox && product && images.length > 0 && (
        <div
          ref={lightboxRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} image ${idx + 1} of ${images.length}`}
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 outline-none"
          onClick={() => setLightbox(false)}
        >
          <button
            type="button"
            aria-label="Close image viewer"
            onClick={(e) => { e.stopPropagation(); setLightbox(false); }}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-background/20 hover:bg-background/40 text-white flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={(e) => { e.stopPropagation(); setIdx((i) => (i - 1 + images.length) % images.length); }}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/20 hover:bg-background/40 text-white flex items-center justify-center transition"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={(e) => { e.stopPropagation(); setIdx((i) => (i + 1) % images.length); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/20 hover:bg-background/40 text-white flex items-center justify-center transition"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
          <img
            src={current?.url}
            alt={product.name}
            className="max-w-full max-h-[90vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
          {images.length > 1 && (
            <span className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/80 text-sm">
              {idx + 1} / {images.length}
            </span>
          )}
        </div>
      )}
    </>
  );
}