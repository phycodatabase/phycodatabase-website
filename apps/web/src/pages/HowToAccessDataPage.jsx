import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import BreadcrumbNav from '@/components/BreadcrumbNav';
import { Card, CardContent } from '@/components/ui/card';
import { KeyRound, ShieldCheck, Mail, ArrowRight, BookOpen } from 'lucide-react';
export default function HowToAccessDataPage() {
  return <>
      <Helmet>
        <title>How to access our data? | PhycoDatabase</title>
        <meta name="description" content="Learn how to request a PhycoDatabase API key and access our taxonomy data through the PhycoDatabase API." />
      </Helmet>

      <Header />

      <main className="min-h-screen bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <BreadcrumbNav items={[{
          label: 'Home',
          href: '/'
        }, {
          label: 'How to access our data?'
        }]} />

          {/* Page Header */}
          <div className="mt-6 mb-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground mb-4">
              <KeyRound className="h-4 w-4" />
              API Access
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-foreground text-balance">
              How to access our data?
            </h1>
            <p className="mt-4 text-lg text-muted-foreground leading-relaxed">PhycoDatabase provides a read-only REST API that allows researchers and applications, such as those built in R or Python, to retrieve standardized taxonomy and occurrence data in JSON format. Access to the API is controlled with an API key to keep our data reliable and secure.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Step 1 */}
              <Card className="border-border/60 shadow-sm">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <span className="text-lg font-bold">1</span>
                    </div>
                    <div className="space-y-3">
                      <h2 className="text-xl md:text-2xl font-semibold text-foreground">
                        Request an API key
                      </h2>
                      <p className="text-muted-foreground leading-relaxed">
                        The API endpoint to use is https://phycodatabase.com/hcgi/api/data. Before you can access the PhycoDatabase API, you must request an
                        API key. The API key identifies your application and authorizes
                        your requests to the API endpoints.
                      </p>
                      <div className="rounded-lg border border-border bg-muted/40 p-4">
                        <p className="text-foreground leading-relaxed">
                          To request a PhycoDatabase API key, please contact{' '}
                          <a href="mailto:contact@phycodatabase.com" className="font-medium text-primary underline underline-offset-4 decoration-primary/40 hover:decoration-primary transition-all">
                            contact@phycodatabase.com
                          </a>
                          .
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Step 2 */}
              <Card className="border-border/60 shadow-sm">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <span className="text-lg font-bold">2</span>
                    </div>
                    <div className="space-y-3">
                      <h2 className="text-xl md:text-2xl font-semibold text-foreground">
                        Use the API key to access the API
                      </h2>
                      <p className="text-muted-foreground leading-relaxed">
                        Once you have received your API key, you can use it to access the
                        PhycoDatabase API endpoints according to the API documentation.
                        Include your API key with every request so the server can
                        authenticate your application and return the requested taxonomy
                        data in JSON format.
                      </p>
                      <p className="text-muted-foreground leading-relaxed">
                        Detailed endpoint paths, request headers, parameters, and example
                        requests will be provided together with your API key. Please refer
                        to the documentation supplied with your key for the exact usage
                        details.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Security note */}
              <Card className="border-amber-300/60 bg-amber-50/50 dark:border-amber-500/30 dark:bg-amber-500/5 shadow-sm">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div className="space-y-2">
                      <h2 className="text-xl md:text-2xl font-semibold text-foreground">
                        Security note
                      </h2>
                      <p className="text-muted-foreground leading-relaxed">
                        Keep your API key confidential. Do not share it publicly, commit
                        it to version control, or embed it in client-side code that is
                        accessible to others. Treat your API key as a secret credential:
                        if it is compromised, contact{' '}
                        <a href="mailto:contact@phycodatabase.com" className="font-medium text-primary underline underline-offset-4 decoration-primary/40 hover:decoration-primary transition-all">
                          contact@phycodatabase.com
                        </a>{' '}
                        immediately so it can be revoked and replaced.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <aside className="space-y-6">
              <Card className="border-border/60 shadow-sm">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center gap-2 text-foreground">
                    <Mail className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Request a key</h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Send your request and a short description of your intended use to:
                  </p>
                  <a href="mailto:contact@phycodatabase.com" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
                    <Mail className="h-4 w-4" />
                    contact@phycodatabase.com
                  </a>
                </CardContent>
              </Card>

              <Card className="border-border/60 shadow-sm">
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center gap-2 text-foreground">
                    <BookOpen className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">At a glance</h3>
                  </div>
                  <ul className="space-y-2.5 text-sm text-muted-foreground">
                    <li className="flex gap-2">
                      <span className="text-primary font-semibold">1.</span>
                      <span>Request an API key by email.</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-primary font-semibold">2.</span>
                      <span>Use the key to access the API endpoints.</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-primary font-semibold">3.</span>
                      <span>Keep your key secret and never share it publicly.</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Link to="/references" className="flex items-center justify-between rounded-xl border border-border/60 bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                <span className="font-medium text-foreground">Explore references</span>
                <ArrowRight className="h-5 w-5 text-primary" />
              </Link>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </>;
}