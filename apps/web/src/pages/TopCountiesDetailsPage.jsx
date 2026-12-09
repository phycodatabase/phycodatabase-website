import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowLeft, Home, ChevronRight, Compass, Database, Hash } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import pb from '@/lib/pocketbaseClient.js';

export default function TopCountiesDetailsPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    totalRecords: 0,
    uniqueCounties: 0,
    chartData: [],
    tableData: []
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const records = await pb.collection('algae').getFullList({
          fields: 'county',
          $autoCancel: false
        });

        const counts = {};
        let validRecords = 0;

        records.forEach(record => {
          const name = record.county?.trim();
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
          uniqueCounties: formattedData.length,
          chartData: formattedData.slice(0, 15),
          tableData: formattedData
        });
      } catch (error) {
        console.error("Error fetching county details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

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
        <title>Top Counties Details | PhycoDatabase</title>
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
                <span className="text-foreground">Top Counties</span>
              </nav>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                  <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2 tracking-tight">Top Counties / Localities</h1>
                  <p className="text-base text-muted-foreground max-w-2xl">Detailed breakdown of the most commonly recorded counties and localities.</p>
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
                    <div className="p-4 rounded-2xl bg-teal-500/10"><Hash className="w-8 h-8 text-teal-500" /></div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1 uppercase tracking-wide">Unique Counties</p>
                      {loading ? <Skeleton className="h-8 w-20" /> : <h3 className="text-3xl font-bold text-foreground">{data.uniqueCounties}</h3>}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="mb-10 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center"><Compass className="w-5 h-5 mr-2 text-primary" /> Distribution (Top 15)</CardTitle>
                </CardHeader>
                <CardContent className="h-[400px]">
                  {loading ? <Skeleton className="w-full h-full" /> : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.chartData} layout="vertical" margin={{ top: 5, right: 30, left: 120, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                        <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <YAxis type="category" dataKey="name" tick={{ fill: 'hsl(var(--foreground))', fontSize: 12 }} width={110} />
                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }} />
                        <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              <Card className="shadow-sm overflow-hidden">
                <CardHeader className="bg-muted/10 border-b border-border/50">
                  <CardTitle>Complete County Register</CardTitle>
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
                            <th className="py-3 px-6 font-semibold text-muted-foreground border-b border-border">County Name</th>
                            <th className="py-3 px-6 font-semibold text-muted-foreground border-b border-border text-right">Records</th>
                            <th className="py-3 px-6 font-semibold text-muted-foreground border-b border-border text-right">% of Total</th>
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
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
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