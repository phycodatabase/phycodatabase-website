import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import { 
  Database, Fingerprint, Image as ImageIcon, BookOpen, 
  MapPin, AlertCircle, TrendingUp, Compass, BarChart2, Map, Layers, Tag,
  ChevronRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import pb from '@/lib/pocketbaseClient.js';

export default function StatisticsPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    totalRecords: 0,
    totalTaxa: 0,
    totalImages: 0,
    totalReferences: 0,
    provinceData: [],
    countyData: [],
    topTaxa: [],
    endemicTotal: 0,
    endemicTaxaCount: 0,
    topEndemicSpecies: [],
    islandData: [],
    classData: [],
    genusData: []
  });

  const CHART_COLORS = ['#055c3f', '#087b54', '#0c9a6a', '#10ba80', '#25d59a', '#4ce0ae', '#7aeec6', '#a1f5d8', '#c2f9e6', '#e0fcf1'];
  const PIE_COLORS = ['#055c3f', '#10ba80', '#4ce0ae', '#a1f5d8', '#087b54', '#25d59a', '#7aeec6', '#0c9a6a'];

  const fetchStatistics = async () => {
    try {
      const [algaeCountRes, photosCountRes, refCountRes] = await Promise.all([
        pb.collection('algae').getList(1, 1, { $autoCancel: false }),
        pb.collection('photos').getList(1, 1, { $autoCancel: false }),
        pb.collection('references').getList(1, 1, { $autoCancel: false })
      ]);

      const algaeRecords = await pb.collection('algae').getFullList({
        fields: 'id,stateProvince,county,island,genus,class,endemicStatus,scientificName,taxonId',
        $autoCancel: false
      });

      const totalRecords = algaeCountRes.totalItems;
      
      const uniqueTaxaIds = new Set();
      algaeRecords.forEach(record => {
        if (record.taxonId && record.taxonId.trim() !== '') {
          uniqueTaxaIds.add(record.taxonId);
        }
      });
      const totalTaxa = uniqueTaxaIds.size;

      const totalImages = photosCountRes.totalItems;
      const totalReferences = refCountRes.totalItems;

      const provinces = {};
      const counties = {};
      const islands = {};
      const classes = {};
      const genera = {};
      const taxaFreq = {};
      let endemicCount = 0;
      const endemicSpeciesCount = {};

      algaeRecords.forEach((record) => {
        const prov = record.stateProvince?.trim() || 'Unspecified';
        provinces[prov] = (provinces[prov] || 0) + 1;

        const county = record.county?.trim() || 'Unspecified';
        counties[county] = (counties[county] || 0) + 1;

        const island = record.island?.trim() || 'Unspecified';
        islands[island] = (islands[island] || 0) + 1;

        const recordClass = record.class?.trim() || 'Unspecified';
        if (recordClass.toLowerCase() !== 'unknown') {
          classes[recordClass] = (classes[recordClass] || 0) + 1;
        }

        const genus = record.genus?.trim() || 'Unspecified';
        if (genus.toLowerCase() !== 'unknown') {
          genera[genus] = (genera[genus] || 0) + 1;
        }

        const sciName = record.scientificName?.trim();
        if (sciName && sciName.toLowerCase() !== 'unknown') {
          taxaFreq[sciName] = (taxaFreq[sciName] || 0) + 1;
        }

        const status = record.endemicStatus?.toLowerCase() || '';
        if (status.includes('endemic') || status.includes('indonesia')) {
          endemicCount++;
          const name = record.scientificName || 'Unknown Species';
          endemicSpeciesCount[name] = (endemicSpeciesCount[name] || 0) + 1;
        }
      });

      const formatData = (obj) => 
        Object.entries(obj)
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value);

      const topProvinces = formatData(provinces).slice(0, 10);
      const topCounties = formatData(counties).filter(c => c.name !== 'Unspecified').slice(0, 15);
      const topIslands = formatData(islands).filter(i => i.name !== 'Unspecified').slice(0, 10);
      const topClasses = formatData(classes).filter(c => c.name !== 'Unspecified').slice(0, 10);
      const topGenera = formatData(genera).filter(g => g.name !== 'Unspecified').slice(0, 15);
      const topTaxaArray = formatData(taxaFreq).slice(0, 10);
      const topEndemic = formatData(endemicSpeciesCount).slice(0, 5);

      setData({
        totalRecords,
        totalTaxa,
        totalImages,
        totalReferences,
        provinceData: topProvinces,
        countyData: topCounties,
        islandData: topIslands,
        classData: topClasses,
        genusData: topGenera,
        topTaxa: topTaxaArray,
        endemicTotal: endemicCount,
        endemicTaxaCount: Object.keys(endemicSpeciesCount).length,
        topEndemicSpecies: topEndemic
      });

    } catch (error) {
      console.error("Error fetching statistics:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatistics();
    let disposed = false;
    let unsubscribe;
    pb.collection('algae').subscribe('*', () => {
      if (!disposed) fetchStatistics();
    }).then(stop => {
      if (disposed) stop();
      else unsubscribe = stop;
    }).catch(error => console.error('Gagal menghubungkan pembaruan statistik:', error));
    return () => {
      disposed = true;
      if (unsubscribe) unsubscribe();
    }; 
  }, []);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card text-card-foreground border border-border shadow-lg p-3 rounded-xl">
          <p className="font-semibold text-xs mb-1 italic">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-xs" style={{ color: entry.color || entry.fill }}>
              {entry.name}: <span className="font-bold">{entry.value}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <>
      <Helmet>
        <title>Statistics & Insights | PhycoDatabase</title>
        <meta name="description" content="View comprehensive statistics and insights about algae distribution, taxonomy, and endemism across Indonesia." />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1">
          <section className="bg-muted/30 border-b border-border py-12 md:py-20">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.5 }}
                className="max-w-3xl"
              >
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Data Insights
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-foreground mb-4 tracking-tight" style={{ letterSpacing: '-0.02em' }}>
                  Database Statistics
                </h1>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Real-time insights into our collection of Indonesian algae occurrences, 
                  distribution patterns, and endemic species records.
                </p>
              </motion.div>
            </div>
          </section>

          <section className="py-12">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              {/* Summary Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {[
                  { title: "Total Algae Records", value: data.totalRecords, icon: Database, color: "text-blue-500", bg: "bg-blue-500/10" },
                  { title: "Unique Taxa", value: data.totalTaxa, icon: Fingerprint, color: "text-primary", bg: "bg-primary/10" },
                  { title: "Total Images", value: data.totalImages, icon: ImageIcon, color: "text-amber-500", bg: "bg-amber-500/10" },
                  { title: "References", value: data.totalReferences, icon: BookOpen, color: "text-purple-500", bg: "bg-purple-500/10" }
                ].map((stat, i) => (
                  <motion.div 
                    key={i} 
                    initial={{ opacity: 0, y: 20 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                  >
                    <Card className="hover:shadow-md transition-shadow duration-300">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className={`p-3 rounded-xl ${stat.bg}`}>
                            <stat.icon className={`w-6 h-6 ${stat.color}`} />
                          </div>
                        </div>
                        <p className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wide">
                          {stat.title}
                        </p>
                        {loading ? (
                          <Skeleton className="h-8 w-24" />
                        ) : (
                          <motion.h3 
                            key={stat.value}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-3xl font-bold text-foreground font-variant-numeric: tabular-nums"
                          >
                            {stat.value.toLocaleString()}
                          </motion.h3>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>

              {/* ROW 1: Indonesian Endemics (Full Width) */}
              <div className="grid grid-cols-1 gap-6 lg:gap-8 mb-8">
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5, delay: 0.1 }} 
                  viewport={{ once: true }}
                >
                  <Card className="h-full flex flex-col shadow-md hover:shadow-lg transition-all duration-300 border-primary/30 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
                    
                    <CardHeader className="pb-4 border-b border-border/50 relative z-10">
                      <CardTitle className="text-2xl flex items-center text-foreground">
                        <Fingerprint className="w-6 h-6 mr-3 text-primary" />
                        Indonesian Endemics
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Species identified as unique to specific regions within Indonesia.
                      </p>
                    </CardHeader>
                    
                    <CardContent className="flex-1 p-6 lg:p-8 relative z-10">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-center">
                        
                        {/* Stats Panel */}
                        <div className="flex flex-col gap-6 p-6 bg-primary/5 rounded-2xl border border-primary/10 h-full justify-center">
                          <div>
                            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Total Occurrences</p>
                            {loading ? <Skeleton className="h-10 w-24" /> : (
                              <p className="text-4xl font-extrabold text-primary font-variant-numeric: tabular-nums">{data.endemicTotal}</p>
                            )}
                          </div>
                          <div className="h-px w-full bg-primary/10" />
                          <div>
                            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Unique Taxa Documented</p>
                            {loading ? <Skeleton className="h-10 w-24" /> : (
                              <p className="text-4xl font-extrabold text-primary font-variant-numeric: tabular-nums">{data.endemicTaxaCount}</p>
                            )}
                          </div>
                        </div>

                        {/* Pie Chart */}
                        <div className="h-[250px] flex items-center justify-center">
                          {loading ? (
                            <Skeleton className="w-48 h-48 rounded-full" />
                          ) : data.topEndemicSpecies.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={data.topEndemicSpecies}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={60}
                                  outerRadius={90}
                                  paddingAngle={4}
                                  dataKey="value"
                                >
                                  {data.topEndemicSpecies.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                  ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                              </PieChart>
                            </ResponsiveContainer>
                          ) : (
                            <div className="text-center">
                              <AlertCircle className="w-8 h-8 mx-auto mb-2 text-muted-foreground/50" />
                              <p className="text-muted-foreground text-sm">No endemic records</p>
                            </div>
                          )}
                        </div>
                        
                        {/* Endemic List */}
                        <div className="h-full flex flex-col justify-center">
                          <h4 className="font-semibold text-base mb-4 text-foreground border-b border-border/50 pb-2">Top Endemic Species</h4>
                          {loading ? (
                            <div className="space-y-4">
                              {[...Array(5)].map((_, i) => (
                                <Skeleton key={i} className="h-5 w-full" />
                              ))}
                            </div>
                          ) : data.topEndemicSpecies.length > 0 ? (
                            <ul className="flex flex-col gap-3">
                              {data.topEndemicSpecies.map((species, i) => (
                                <li key={i} className="flex items-center justify-between text-sm">
                                  <div className="flex items-center truncate pr-4">
                                    <span 
                                      className="w-3 h-3 rounded-full mr-3 shrink-0" 
                                      style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                                    />
                                    <span className="italic font-medium text-foreground truncate" title={species.name}>
                                      {species.name}
                                    </span>
                                  </div>
                                  <span className="font-bold bg-muted px-2 py-0.5 rounded text-muted-foreground shrink-0 tabular-nums text-xs">
                                    {species.value}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-muted-foreground text-sm">Not available</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                    
                    <CardFooter className="justify-end border-t border-border/50 bg-muted/20 py-4 z-10">
                      <Button 
                        onClick={() => navigate('/statistics/indonesian-endemics-details')}
                        className="font-medium group"
                      >
                        Details 
                        <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>
              </div>

              {/* ROW 2: Top 10 Frequent Taxa, Records by Class, Top Genera */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mb-8">
                {/* Top 10 Frequent Taxa */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5, delay: 0.2 }} 
                  viewport={{ once: true }}
                >
                  <Card className="h-full flex flex-col shadow-sm hover:shadow-md transition-all duration-300">
                    <CardHeader className="pb-3 border-b border-border/50">
                      <CardTitle className="text-lg flex items-center">
                        <BarChart2 className="w-4 h-4 mr-2 text-primary" />
                        Top 10 Frequent Taxa
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 p-0">
                      <div className="h-[300px] overflow-y-auto pr-1">
                        {loading ? (
                          <div className="w-full flex flex-col p-3 space-y-2">
                            {[...Array(6)].map((_, i) => (
                              <div key={i} className="flex items-center justify-between p-2">
                                <div className="flex items-center gap-3">
                                  <Skeleton className="w-6 h-6 rounded" />
                                  <Skeleton className="w-32 h-4" />
                                </div>
                                <Skeleton className="w-8 h-8 rounded-full" />
                              </div>
                            ))}
                          </div>
                        ) : data.topTaxa.length > 0 ? (
                          <ul className="flex flex-col">
                            {data.topTaxa.map((taxa, index) => (
                              <li 
                                key={index}
                                className="group flex items-center justify-between py-2.5 px-4 hover:bg-muted/30 transition-colors border-b border-border/50 last:border-0"
                              >
                                <div className="flex items-center gap-3 truncate pr-4">
                                  <span className="flex items-center justify-center w-6 h-6 rounded bg-muted text-muted-foreground text-xs font-bold shrink-0 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                    {index + 1}
                                  </span>
                                  <span className="font-medium italic text-foreground text-xs truncate group-hover:translate-x-1 transition-transform duration-300">
                                    {taxa.name}
                                  </span>
                                </div>
                                <div className="flex items-center justify-center shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold text-xs shadow-sm group-hover:scale-105 transition-all duration-300">
                                  {taxa.value}
                                </div>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <div className="empty-state-container h-full py-8 flex flex-col items-center justify-center">
                            <AlertCircle className="w-10 h-10 mb-3 text-muted-foreground/50" />
                            <p className="text-muted-foreground text-xs">No taxa data available</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                    <CardFooter className="mt-auto border-t border-border/50 bg-muted/10 p-4">
                      <Button variant="outline" className="w-full group" onClick={() => navigate('/statistics/top-taxa-details')}>
                        Details <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>

                {/* Records by Class */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5, delay: 0.25 }} 
                  viewport={{ once: true }}
                >
                  <Card className="h-full flex flex-col shadow-sm hover:shadow-md transition-all duration-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center">
                        <Tag className="w-4 h-4 mr-2 text-primary" />
                        Records by Class
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 min-h-[300px]">
                      {loading ? (
                        <div className="w-full h-full flex flex-col gap-3 p-4 justify-end">
                          {[85, 75, 60, 50, 40, 25].map((w, i) => (
                            <Skeleton key={i} className="h-6 rounded-sm" style={{ width: `${w}%` }} />
                          ))}
                        </div>
                      ) : data.classData.length > 0 ? (
                        <div className="w-full h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.classData} layout="vertical" margin={{ top: 10, right: 20, left: 100, bottom: 5 }}>
                              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                              <XAxis type="number" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                              <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: 'hsl(var(--foreground))' }} width={95} />
                              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }} />
                              <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      ) : (
                        <div className="empty-state-container h-full flex flex-col items-center justify-center">
                          <AlertCircle className="w-10 h-10 mb-4 text-muted-foreground/50" />
                          <p className="text-muted-foreground text-xs">No class data available</p>
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="mt-auto border-t border-border/50 bg-muted/10 p-4">
                      <Button variant="outline" className="w-full group" onClick={() => navigate('/statistics/records-by-class-details')}>
                        Details <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>

                {/* Top Genera */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5, delay: 0.3 }} 
                  viewport={{ once: true }}
                >
                  <Card className="h-full flex flex-col shadow-sm hover:shadow-md transition-all duration-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center">
                        <Layers className="w-4 h-4 mr-2 text-primary" />
                        Top Genera
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 min-h-[300px]">
                      {loading ? (
                        <div className="w-full h-full flex flex-col gap-3 p-4 justify-end">
                          {[85, 70, 65, 50, 40, 30].map((w, i) => (
                            <Skeleton key={i} className="h-6 rounded-sm" style={{ width: `${w}%` }} />
                          ))}
                        </div>
                      ) : data.genusData.length > 0 ? (
                        <div className="w-full h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.genusData} layout="vertical" margin={{ top: 10, right: 20, left: 100, bottom: 5 }}>
                              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                              <XAxis type="number" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                              <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: 'hsl(var(--foreground))', fontStyle: 'italic' }} width={95} />
                              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }} />
                              <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      ) : (
                        <div className="empty-state-container h-full flex flex-col items-center justify-center">
                          <AlertCircle className="w-10 h-10 mb-4 text-muted-foreground/50" />
                          <p className="text-muted-foreground text-xs">No genus data available</p>
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="mt-auto border-t border-border/50 bg-muted/10 p-4">
                      <Button variant="outline" className="w-full group" onClick={() => navigate('/statistics/top-genera-details')}>
                        Details <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>
              </div>

              {/* ROW 3: Records by Island, Records by Province, Top Counties */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mb-8">
                {/* Records by Island */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5, delay: 0.35 }} 
                  viewport={{ once: true }}
                >
                  <Card className="h-full flex flex-col shadow-sm hover:shadow-md transition-all duration-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center">
                        <Map className="w-4 h-4 mr-2 text-primary" />
                        Records by Island
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 min-h-[300px] flex flex-col justify-center">
                      {loading ? (
                        <div className="w-full h-full flex items-center justify-center p-4">
                          <Skeleton className="w-48 h-48 rounded-full" />
                        </div>
                      ) : data.islandData.length > 0 ? (
                        <div className="w-full h-[300px] flex flex-col items-center">
                          <div className="w-full h-[180px]">
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie data={data.islandData} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={2} dataKey="value">
                                  {data.islandData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                  ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="w-full mt-2">
                            <ul className="space-y-1.5 max-h-[100px] overflow-y-auto pr-2">
                              {data.islandData.slice(0, 5).map((island, i) => (
                                <li key={i} className="flex items-center justify-between text-xs">
                                  <div className="flex items-center truncate pr-2">
                                    <span className="w-2 h-2 rounded-full mr-2 shrink-0" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                                    <span className="font-medium text-foreground truncate" title={island.name}>{island.name}</span>
                                  </div>
                                  <span className="font-bold text-muted-foreground shrink-0">{island.value}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      ) : (
                        <div className="empty-state-container h-full flex flex-col items-center justify-center">
                          <AlertCircle className="w-10 h-10 mb-4 text-muted-foreground/50" />
                          <p className="text-muted-foreground text-xs">No island data available</p>
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="mt-auto border-t border-border/50 bg-muted/10 p-4">
                      <Button variant="outline" className="w-full group" onClick={() => navigate('/statistics/records-by-island-details')}>
                        Details <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>

                {/* Records by Province */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5, delay: 0.4 }} 
                  viewport={{ once: true }}
                >
                  <Card className="h-full flex flex-col shadow-sm hover:shadow-md transition-all duration-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center">
                        <MapPin className="w-4 h-4 mr-2 text-primary" />
                        Records by Province
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 min-h-[300px]">
                      {loading ? (
                        <div className="w-full h-full flex items-end gap-2 p-4">
                          {[40, 70, 45, 90, 60].map((h, i) => (
                            <Skeleton key={i} className="flex-1 rounded-t-sm" style={{ height: `${h}%` }} />
                          ))}
                        </div>
                      ) : data.provinceData.length > 0 ? (
                        <div className="w-full h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.provinceData.slice(0, 8)} margin={{ top: 20, right: 20, left: -20, bottom: 80 }}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                              <XAxis dataKey="name" angle={-90} textAnchor="end" height={100} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                              <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }} />
                              <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      ) : (
                        <div className="empty-state-container h-full flex flex-col items-center justify-center">
                          <AlertCircle className="w-10 h-10 mb-4 text-muted-foreground/50" />
                          <p className="text-muted-foreground text-xs">No distribution data available</p>
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="mt-auto border-t border-border/50 bg-muted/10 p-4">
                      <Button variant="outline" className="w-full group" onClick={() => navigate('/statistics/records-by-province-details')}>
                        Details <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>

                {/* Top Counties */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5, delay: 0.45 }} 
                  viewport={{ once: true }}
                >
                  <Card className="h-full flex flex-col shadow-sm hover:shadow-md transition-all duration-300">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center">
                        <Compass className="w-4 h-4 mr-2 text-primary" />
                        Top Counties
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 min-h-[300px]">
                      {loading ? (
                        <div className="w-full h-full flex flex-col gap-3 p-4 justify-end">
                          {[90, 75, 60, 45, 30].map((w, i) => (
                            <Skeleton key={i} className="h-6 rounded-sm" style={{ width: `${w}%` }} />
                          ))}
                        </div>
                      ) : data.countyData.length > 0 ? (
                        <div className="w-full h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.countyData.slice(0, 8)} layout="vertical" margin={{ top: 10, right: 20, left: 100, bottom: 5 }}>
                              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                              <XAxis type="number" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                              <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: 'hsl(var(--foreground))' }} width={95} />
                              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }} />
                              <Bar dataKey="value" fill="#087b54" radius={[0, 4, 4, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      ) : (
                        <div className="empty-state-container h-full flex flex-col items-center justify-center">
                          <AlertCircle className="w-10 h-10 mb-4 text-muted-foreground/50" />
                          <p className="text-muted-foreground text-xs">No county data available</p>
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="mt-auto border-t border-border/50 bg-muted/10 p-4">
                      <Button variant="outline" className="w-full group" onClick={() => navigate('/statistics/top-counties-details')}>
                        Details <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>
              </div>

            </div>
          </section>
        </main>
        
        <Footer />
      </div>
    </>
  );
}