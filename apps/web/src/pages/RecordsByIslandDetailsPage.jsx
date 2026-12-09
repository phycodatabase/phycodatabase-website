import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowLeft, Home, ChevronRight, Map as MapIcon, Database, Hash, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import pb from '@/lib/pocketbaseClient.js';
import AlgaeDistributionMap from '@/components/AlgaeDistributionMap.jsx';

export default function RecordsByIslandDetailsPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [selectedIsland, setSelectedIsland] = useState(null);
  const [data, setData] = useState({
    totalRecords: 0,
    uniqueIslands: 0,
    chartData: [],
    tableData: []
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const records = await pb.collection('algae').getFullList({
          fields: 'island',
          $autoCancel: false
        });

        const counts = {};
        let validRecords = 0;

        records.forEach(record => {
          const name = record.island?.trim();
          if (name && name.toLowerCase() !== 'unspecified' && name !== '') {
            counts[name] = (counts[name] || 0) + 1;
            validRecords++;
          }
        });

        const formattedData = Object.entries(counts)
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value);

        setData({
          totalRecords: validRecords,
          uniqueIslands: formattedData.length,
          chartData: formattedData.slice(0, 15),
          tableData: formattedData
        });
      } catch (error) {
        console.error("Error fetching island details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleViewOnMap = (islandName) => {
    setSelectedIsland(islandName);
    const mapSection = document.getElementById('map-section');
    if (mapSection) {
      mapSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card text-card-foreground border border-border shadow-lg p-3 rounded-lg">
          <p className="font-semibold text-sm mb-1">{label}</p>
          <p className="text-sm text-primary">
            Records: <span className="font-bold">{payload[0].value}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <>
      <Helmet>
        <title>Records by Island Details | PhycoDatabase</title>
      </Helmet>
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 pb-16">
          <section className="bg-muted/30 border-b border-border py-8">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <nav className="flex items-center text-sm font-medium text-muted-foreground mb-6">
                <Link to="/" className="hover:text-primary transition-colors flex items-center"><Home className="w-4 h-4 mr-1" />Home</Link>
                <ChevronRight className="w-4 h-4 mx-2" />
                <Link to="/statistics" className="hover:text-primary transition-colors">Statistics</Link>
                <ChevronRight className="w-4 h-4 mx-2" />
                <span className="text-foreground">Records by Island</span>
              </nav>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                  <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2 tracking-tight">Records by Island</h1>
                  <p className="text-base text-muted-foreground max-w-2xl">Detailed breakdown of records distributed across various islands.</p>
                </motion.div>
                <Button variant="outline" onClick={() => navigate('/statistics')} className="w-fit">
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back to Statistics
                </Button>
              </div>
            </div>
          </section>

          <section className="py-10">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                <Card className="shadow-sm">
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="p-4 rounded-2xl bg-primary/10"><Database className="w-8 h-8 text-primary" /></div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wide">Total Valid Records</p>
                      {loading ? <Skeleton className="h-8 w-20" /> : <h3 className="text-3xl font-bold text-foreground">{data.totalRecords}</h3>}
                    </div>
                  </CardContent>
                </Card>
                <Card className="shadow-sm">
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="p-4 rounded-2xl bg-emerald-500/10"><Hash className="w-8 h-8 text-emerald-500" /></div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wide">Unique Islands</p>
                      {loading ? <Skeleton className="h-8 w-20" /> : <h3 className="text-3xl font-bold text-foreground">{data.uniqueIslands}</h3>}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="mb-10 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center"><MapIcon className="w-5 h-5 mr-2 text-primary" /> Distribution (Top 15)</CardTitle>
                </CardHeader>
                <CardContent className="h-[400px]">
                  {loading ? <Skeleton className="w-full h-full" /> : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.chartData} margin={{ top: 20, right: 30, left: 0, bottom: 60 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                        <XAxis dataKey="name" angle={-45} textAnchor="end" height={70} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickMargin={20} />
                        <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }} />
                        <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              <Card className="mb-10 shadow-sm overflow-hidden">
                <CardHeader className="bg-muted/10 border-b border-border/50">
                  <CardTitle>Complete Island Register</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  {loading ? (
                    <div className="p-6 space-y-4">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
                  ) : (
                    <div className="max-h-[600px] overflow-y-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-muted/30 sticky top-0 backdrop-blur-sm z-10">
                          <tr>
                            <th className="py-3 px-6 font-semibold text-muted-foreground border-b border-border w-16">Rank</th>
                            <th className="py-3 px-6 font-semibold text-muted-foreground border-b border-border">Island Name</th>
                            <th className="py-3 px-6 font-semibold text-muted-foreground border-b border-border text-right">Records</th>
                            <th className="py-3 px-6 font-semibold text-muted-foreground border-b border-border text-right">% of Total</th>
                            <th className="py-3 px-6 font-semibold text-muted-foreground border-b border-border text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.tableData.map((item, i) => (
                            <tr key={i} className="border-b border-border/30 hover:bg-muted/10 transition-colors">
                              <td className="py-3 px-6 text-muted-foreground font-medium">{i + 1}</td>
                              <td className="py-3 px-6 font-medium text-foreground">{item.name}</td>
                              <td className="py-3 px-6 text-right font-bold tabular-nums">{item.value}</td>
                              <td className="py-3 px-6 text-right text-muted-foreground tabular-nums">
                                {((item.value / data.totalRecords) * 100).toFixed(2)}%
                              </td>
                              <td className="py-3 px-6 text-right">
                                <Button 
                                  variant="secondary" 
                                  size="sm" 
                                  onClick={() => handleViewOnMap(item.name)}
                                >
                                  View Map
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Interactive Map Section at the Bottom */}
              <Card className="shadow-sm overflow-hidden" id="map-section">
                <CardHeader className="bg-muted/10 border-b border-border/50 flex flex-row items-center justify-between flex-wrap gap-4">
                  <CardTitle className="flex items-center">
                    <MapIcon className="w-5 h-5 mr-2 text-primary" /> 
                    {selectedIsland ? `Island Distribution: ${selectedIsland}` : 'All Island Distributions'}
                  </CardTitle>
                  {selectedIsland && (
                    <Button variant="outline" size="sm" onClick={() => setSelectedIsland(null)}>
                      <X className="w-4 h-4 mr-2" /> Clear Filter
                    </Button>
                  )}
                </CardHeader>
                <CardContent className="p-0 h-[500px] md:h-[600px] relative z-0">
                  <AlgaeDistributionMap islandFilter={selectedIsland} />
                </CardContent>
              </Card>

            </div>
          </section>
        </main>
        <Footer />
      </div>
    </>
  );
}