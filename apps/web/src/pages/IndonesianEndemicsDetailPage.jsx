import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { 
  ArrowLeft, Home, ChevronRight, Fingerprint, 
  Database, Map, AlertCircle, Percent
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import pb from '@/lib/pocketbaseClient.js';

export default function IndonesianEndemicsDetailPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    totalAlgae: 0,
    endemicTotal: 0,
    endemicTaxaCount: 0,
    percentage: 0,
    ratioData: [],
    islandData: [],
    speciesList: []
  });

  const CHART_COLORS = ['#055c3f', '#10ba80', '#4ce0ae', '#a1f5d8', '#087b54', '#25d59a'];

  useEffect(() => {
    const fetchEndemicDetails = async () => {
      try {
        const records = await pb.collection('algae').getFullList({
          fields: 'id,scientificName,endemicStatus,island',
          $autoCancel: false
        });

        let endemicCount = 0;
        const endemicSpeciesMap = {};
        const islandMap = {};

        records.forEach(record => {
          const status = record.endemicStatus?.toLowerCase() || '';
          if (status.includes('endemic') || status.includes('indonesia')) {
            endemicCount++;
            
            // Species count and record ID
            const name = record.scientificName?.trim() || 'Unknown Species';
            if (!endemicSpeciesMap[name]) {
              endemicSpeciesMap[name] = { count: 0, id: record.id };
            }
            endemicSpeciesMap[name].count++;

            // Island count
            const island = record.island?.trim() || 'Unspecified';
            islandMap[island] = (islandMap[island] || 0) + 1;
          }
        });

        const formatIslandData = (obj) => 
          Object.entries(obj)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);

        const formatSpeciesData = (obj) =>
          Object.entries(obj)
            .map(([name, data]) => ({ name, value: data.count, id: data.id }))
            .sort((a, b) => b.value - a.value);

        const totalAlgae = records.length;
        const percentage = totalAlgae > 0 ? ((endemicCount / totalAlgae) * 100).toFixed(2) : 0;

        setData({
          totalAlgae,
          endemicTotal: endemicCount,
          endemicTaxaCount: Object.keys(endemicSpeciesMap).length,
          percentage,
          ratioData: [
            { name: 'Endemic', value: endemicCount },
            { name: 'Non-Endemic', value: totalAlgae - endemicCount }
          ],
          islandData: formatIslandData(islandMap).filter(i => i.name !== 'Unspecified').slice(0, 10),
          speciesList: formatSpeciesData(endemicSpeciesMap)
        });

      } catch (error) {
        console.error("Error fetching endemic details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEndemicDetails();
  }, []);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card text-card-foreground border border-border shadow-lg p-3 rounded-lg">
          <p className="font-semibold text-sm mb-1">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color || entry.fill }}>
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
        <title>Indonesian Endemics Report | PhycoDatabase</title>
        <meta name="description" content="Detailed analysis and statistics of endemic algae species in Indonesia." />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1 pb-16">
          {/* Page Header & Breadcrumb */}
          <section className="bg-muted/30 border-b border-border py-8">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <nav className="flex items-center text-sm font-medium text-muted-foreground mb-6" aria-label="Breadcrumb">
                <Link to="/" className="hover:text-primary transition-colors flex items-center">
                  <Home className="w-4 h-4 mr-1" />
                  Home
                </Link>
                <ChevronRight className="w-4 h-4 mx-2" />
                <Link to="/statistics" className="hover:text-primary transition-colors">
                  Statistics
                </Link>
                <ChevronRight className="w-4 h-4 mx-2" />
                <span className="text-foreground">Indonesian Endemics</span>
              </nav>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5 }}
                >
                  <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2 tracking-tight" style={{ letterSpacing: '-0.02em' }}>
                    Indonesian Endemics
                  </h1>
                  <p className="text-base text-muted-foreground max-w-2xl">
                    In-depth breakdown of algae species exclusively documented within Indonesian territories.
                  </p>
                </motion.div>
                <Button variant="outline" onClick={() => navigate('/statistics')} className="w-fit">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Statistics
                </Button>
              </div>
            </div>
          </section>

          <section className="py-10">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              
              {/* Highlight Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                {[
                  { title: "Total Endemic Occurrences", value: data.endemicTotal, icon: Database, color: "text-blue-500", bg: "bg-blue-500/10" },
                  { title: "Unique Endemic Taxa", value: data.endemicTaxaCount, icon: Fingerprint, color: "text-primary", bg: "bg-primary/10" },
                  { title: "% of Total Collection", value: `${data.percentage}%`, icon: Percent, color: "text-amber-500", bg: "bg-amber-500/10" }
                ].map((stat, i) => (
                  <motion.div 
                    key={i} 
                    initial={{ opacity: 0, y: 20 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                  >
                    <Card className="shadow-sm hover:shadow-md transition-shadow">
                      <CardContent className="p-6 flex items-center gap-4">
                        <div className={`p-4 rounded-2xl ${stat.bg}`}>
                          <stat.icon className={`w-8 h-8 ${stat.color}`} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wide">
                            {stat.title}
                          </p>
                          {loading ? (
                            <Skeleton className="h-8 w-20" />
                          ) : (
                            <h3 className="text-3xl font-bold text-foreground font-variant-numeric: tabular-nums">
                              {stat.value}
                            </h3>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>

              {/* Visualizations Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
                {/* Endemic vs Non-Endemic */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  <Card className="h-full flex flex-col shadow-sm border-border/50">
                    <CardHeader className="pb-2 border-b border-border/50">
                      <CardTitle className="text-lg">Endemic vs General Records</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col items-center justify-center min-h-[300px] p-6">
                      {loading ? (
                        <Skeleton className="w-64 h-64 rounded-full" />
                      ) : data.ratioData.length > 0 ? (
                        <div className="w-full h-[250px] relative">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={data.ratioData}
                                cx="50%"
                                cy="50%"
                                innerRadius={70}
                                outerRadius={100}
                                paddingAngle={5}
                                dataKey="value"
                              >
                                <Cell fill="hsl(var(--primary))" />
                                <Cell fill="hsl(var(--muted))" />
                              </Pie>
                              <Tooltip content={<CustomTooltip />} />
                            </PieChart>
                          </ResponsiveContainer>
                          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-3xl font-bold text-primary">{data.percentage}%</span>
                            <span className="text-xs text-muted-foreground uppercase font-medium tracking-wider">Endemic</span>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center">
                          <AlertCircle className="w-10 h-10 mx-auto mb-2 text-muted-foreground/50" />
                          <p className="text-muted-foreground">Data not available</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Island Distribution */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  <Card className="h-full flex flex-col shadow-sm border-border/50">
                    <CardHeader className="pb-2 border-b border-border/50">
                      <CardTitle className="text-lg flex items-center">
                        <Map className="w-5 h-5 mr-2 text-primary" />
                        Endemics by Island
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 min-h-[300px] p-6">
                      {loading ? (
                        <div className="flex items-end h-full gap-2 pt-8">
                          {[40, 80, 60, 100, 30].map((h, i) => (
                            <Skeleton key={i} className="flex-1 rounded-t-sm" style={{ height: `${h}%` }} />
                          ))}
                        </div>
                      ) : data.islandData.length > 0 ? (
                        <div className="w-full h-[250px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.islandData} margin={{ top: 20, right: 10, left: -20, bottom: 40 }}>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                              <XAxis 
                                dataKey="name" 
                                angle={-45} 
                                textAnchor="end" 
                                height={60} 
                                tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} 
                              />
                              <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }} />
                              <Bar dataKey="value" name="Records" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center">
                          <AlertCircle className="w-10 h-10 mb-2 text-muted-foreground/50" />
                          <p className="text-muted-foreground">Insufficient island data</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* Complete Species List */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                <Card className="shadow-sm border-border/50 overflow-hidden">
                  <CardHeader className="bg-muted/10 border-b border-border/50">
                    <CardTitle className="text-xl">Endemic Species Register</CardTitle>
                    <p className="text-sm text-muted-foreground">Comprehensive list of all endemic taxa and their recorded occurrences.</p>
                  </CardHeader>
                  <CardContent className="p-0">
                    {loading ? (
                      <div className="p-6 space-y-4">
                        {[...Array(5)].map((_, i) => (
                          <Skeleton key={i} className="h-12 w-full" />
                        ))}
                      </div>
                    ) : data.speciesList.length > 0 ? (
                      <div className="max-h-[500px] overflow-y-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-muted/30 sticky top-0 backdrop-blur-sm z-10">
                            <tr>
                              <th className="py-3 px-6 font-semibold text-muted-foreground border-b border-border">Scientific Name</th>
                              <th className="py-3 px-6 font-semibold text-muted-foreground border-b border-border text-right">Occurrences</th>
                              <th className="py-3 px-6 font-semibold text-muted-foreground border-b border-border text-right">% of Endemics</th>
                            </tr>
                          </thead>
                          <tbody>
                            {data.speciesList.map((species, i) => (
                              <tr key={i} className="border-b border-border/30 hover:bg-muted/5 transition-colors last:border-0 group">
                                <td className="py-3 px-6 font-medium italic text-foreground">
                                  <Link 
                                    to={`/algae/${species.id}`} 
                                    className="hover:text-primary hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                                    aria-label={`View details for ${species.name}`}
                                  >
                                    {species.name}
                                  </Link>
                                </td>
                                <td className="py-3 px-6 text-right font-bold tabular-nums">
                                  {species.value}
                                </td>
                                <td className="py-3 px-6 text-right text-muted-foreground tabular-nums">
                                  {((species.value / data.endemicTotal) * 100).toFixed(1)}%
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="p-12 text-center">
                        <AlertCircle className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
                        <p className="text-muted-foreground text-lg">No endemic species found</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

            </div>
          </section>
        </main>
        
        <Footer />
      </div>
    </>
  );
}