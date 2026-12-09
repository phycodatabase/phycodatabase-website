import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import BreadcrumbNav from '@/components/BreadcrumbNav';
import { Card, CardContent } from '@/components/ui/card';
import {
  Upload,
  BookOpen,
  Leaf,
  ClipboardCheck,
  ShieldCheck,
  UserCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  Mail,
} from 'lucide-react';

export default function ContributeDataPage() {
  return (
    <>
      <Helmet>
        <title>Contribute Data | PhycoDatabase</title>
        <meta
          name="description"
          content="Contribute algae occurrence data from Indonesia to PhycoDatabase. Learn about the submission steps, required information, review process, and data quality expectations."
        />
      </Helmet>

      <Header />

      <main className="min-h-screen bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <BreadcrumbNav
            items={[
              { label: 'Home', href: '/' },
              { label: 'Contribute Data' },
            ]}
          />

          {/* Page Header */}
          <div className="mt-6 mb-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground mb-4">
              <Upload className="h-4 w-4" />
              Community Contribution
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-foreground text-balance">
              Contribute Data
            </h1>
            <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
              PhycoDatabase is a growing, community-supported repository of algae
              occurrence records from across Indonesia. Researchers, students, and
              citizen scientists can contribute new occurrence data to help build a
              more complete picture of Indonesia&rsquo;s algae diversity. This page
              explains exactly what to prepare and what happens after you submit.
            </p>

            {/* Primary Call-to-Action */}
            <div className="mt-8">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-base font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Upload className="h-5 w-5" />
                Start a Contribution
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Submission steps */}
              <Card className="border-border/60 shadow-sm">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-2 mb-6">
                    <Upload className="h-5 w-5 text-primary" />
                    <h2 className="text-xl md:text-2xl font-semibold text-foreground">
                      Submission steps
                    </h2>
                  </div>
                  <ol className="space-y-5">
                    {[
                      {
                        title: 'Sign in to your account',
                        body: 'You need a free PhycoDatabase account to submit data. If you do not have one yet, request access and then sign in before starting a contribution.',
                      },
                      {
                        title: 'Open the contribution form',
                        body: 'Click the “Start a Contribution” button on this page to open the submission form.',
                      },
                      {
                        title: 'Provide publication information',
                        body: 'Enter the published source that documents the occurrence (see the required publication fields below).',
                      },
                      {
                        title: 'Provide taxa and occurrence information',
                        body: 'Fill in the taxonomic identity and the collection event details for the record (see the required taxa and occurrence fields below).',
                      },
                      {
                        title: 'Submit for review',
                        body: 'Review your entries for accuracy, then submit. Your contribution enters the moderation queue and is assigned a submission status.',
                      },
                    ].map((step, idx) => (
                      <li key={idx} className="flex items-start gap-4">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold">
                          {idx + 1}
                        </div>
                        <div className="space-y-1">
                          <h3 className="font-semibold text-foreground">{step.title}</h3>
                          <p className="text-muted-foreground leading-relaxed">{step.body}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>

              {/* Required publication information */}
              <Card className="border-border/60 shadow-sm">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-2 mb-4">
                    <BookOpen className="h-5 w-5 text-primary" />
                    <h2 className="text-xl md:text-2xl font-semibold text-foreground">
                      Required publication information
                    </h2>
                  </div>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    Every occurrence record must be traceable to a published source.
                    Provide the following details about the publication:
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      'Publication title',
                      'Author(s)',
                      'Publication year',
                      'Publisher or journal',
                      'Publication type',
                      'Source URL (if available)',
                      'How to cite',
                    ].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 rounded-lg border border-border/60 bg-muted/30 px-3 py-2.5 text-sm text-foreground"
                      >
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Required taxa and occurrence information */}
              <Card className="border-border/60 shadow-sm">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-2 mb-4">
                    <Leaf className="h-5 w-5 text-primary" />
                    <h2 className="text-xl md:text-2xl font-semibold text-foreground">
                      Required taxa and occurrence information
                    </h2>
                  </div>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    Records follow the Darwin Core standard. Provide as much of the
                    following as possible; fields marked as required must be filled to
                    submit.
                  </p>

                  <h3 className="font-semibold text-foreground mb-2">Taxa information</h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                    {[
                      'Scientific name (required)',
                      'Scientific name authorship',
                      'Kingdom',
                      'Phylum',
                      'Class',
                      'Order',
                      'Family',
                      'Genus',
                      'Specific epithet',
                      'Taxon rank',
                      'Taxon ID',
                    ].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 rounded-lg border border-border/60 bg-muted/30 px-3 py-2.5 text-sm text-foreground"
                      >
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <h3 className="font-semibold text-foreground mb-2">Occurrence information</h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      'Occurrence ID (required)',
                      'Country / Country code',
                      'State or province',
                      'County',
                      'Island',
                      'Locality',
                      'Waterbody',
                      'Habitat',
                      'Decimal latitude & longitude',
                      'Event date',
                      'Year & month',
                      'Recorded by',
                      'Identified by',
                      'Collection code & catalog number',
                      'Remarks',
                    ].map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 rounded-lg border border-border/60 bg-muted/30 px-3 py-2.5 text-sm text-foreground"
                      >
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Review and moderation */}
              <Card className="border-border/60 shadow-sm">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-2 mb-4">
                    <ClipboardCheck className="h-5 w-5 text-primary" />
                    <h2 className="text-xl md:text-2xl font-semibold text-foreground">
                      Review and moderation process
                    </h2>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    All contributions are reviewed by the PhycoDatabase editorial team
                    before they appear in the public catalog. During review, moderators
                    verify that the record is traceable to a credible published source,
                    that the taxonomic and occurrence fields are internally consistent,
                    and that the geographic and temporal information is plausible for the
                    reported taxon. Moderators may accept a contribution, request
                    clarification, or decline it with a written explanation. You will be
                    notified of the outcome through your account.
                  </p>
                </CardContent>
              </Card>

              {/* Submission statuses */}
              <Card className="border-border/60 shadow-sm">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-2 mb-4">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <h2 className="text-xl md:text-2xl font-semibold text-foreground">
                      Accepted submission statuses
                    </h2>
                  </div>
                  <ul className="space-y-3">
                    {[
                      {
                        label: 'Pending review',
                        body: 'Your submission has been received and is waiting in the moderation queue.',
                      },
                      {
                        label: 'Revision requested',
                        body: 'A moderator needs clarification or corrections. Update the requested fields and resubmit.',
                      },
                      {
                        label: 'Accepted',
                        body: 'The record passed review and is now published in the public catalog.',
                      },
                      {
                        label: 'Declined',
                        body: 'The record did not meet the submission requirements. The reason is provided so you can revise and resubmit if appropriate.',
                      },
                    ].map((status) => (
                      <li
                        key={status.label}
                        className="flex items-start gap-3 rounded-lg border border-border/60 bg-muted/30 px-4 py-3"
                      >
                        <span className="mt-1 inline-block h-2.5 w-2.5 rounded-full bg-primary shrink-0" />
                        <div>
                          <p className="font-semibold text-foreground">{status.label}</p>
                          <p className="text-sm text-muted-foreground leading-relaxed">{status.body}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Account / login requirement */}
              <Card className="border-border/60 shadow-sm">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-2 mb-4">
                    <UserCheck className="h-5 w-5 text-primary" />
                    <h2 className="text-xl md:text-2xl font-semibold text-foreground">
                      Account and login requirement
                    </h2>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    You must be signed in to a PhycoDatabase account to submit data.
                    This keeps contributions attributable and lets moderators contact you
                    with questions or updates about your submission. If you do not have an
                    account yet, request one from the administrator, then sign in and
                    return to this page to start a contribution.
                  </p>
                </CardContent>
              </Card>

              {/* Data quality expectations */}
              <Card className="border-border/60 shadow-sm">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-2 mb-4">
                    <ShieldCheck className="h-5 w-5 text-primary" />
                    <h2 className="text-xl md:text-2xl font-semibold text-foreground">
                      Data quality expectations
                    </h2>
                  </div>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    PhycoDatabase aims to maintain a high-quality, reproducible record of
                    Indonesia&rsquo;s algae diversity. Contributors are expected to:
                  </p>
                  <ul className="space-y-2.5 text-sm text-muted-foreground">
                    {[
                      'Submit only records supported by a published, verifiable source.',
                      'Provide taxonomic identification to the most precise rank supported by the source.',
      'Report coordinates and locality as accurately as the source allows, using decimal degrees when possible.',
      'Ensure the event date, year, and month are consistent with the published record.',
      'Avoid duplicate submissions of records already present in the database.',
      'Use the remarks field to note any uncertainty, corrections, or additional context.',
                    ].map((item) => (
                      <li key={item} className="flex gap-2">
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Privacy guidance */}
              <Card className="border-amber-300/60 bg-amber-50/50 dark:border-amber-500/30 dark:bg-amber-500/5 shadow-sm">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-2 mb-4">
                    <Lock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                    <h2 className="text-xl md:text-2xl font-semibold text-foreground">
                      Privacy guidance
                    </h2>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    Your account email is used only for authentication and for
                    communication about your submissions; it is never displayed publicly
                    alongside occurrence records. Personal contact details you include in
                    a submission (such as recorder or identifier names) are published as
                    scientific attribution only when they appear in the source publication.
                    Do not include sensitive personal information, passwords, or API keys
                    in any contribution field. If you have questions about how your
                    information is handled, contact{' '}
                    <a
                      href="mailto:contact@phycodatabase.com"
                      className="font-medium text-primary underline underline-offset-4 decoration-primary/40 hover:decoration-primary transition-all"
                    >
                      contact@phycodatabase.com
                    </a>
                    .
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <aside className="space-y-6">
              <Card className="border-border/60 shadow-sm">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center gap-2 text-foreground">
                    <Upload className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Ready to contribute?</h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Sign in to your account and open the contribution form to submit a new
                    algae occurrence record from Indonesia.
                  </p>
                  <Link
                    to="/login"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <Upload className="h-4 w-4" />
                    Start a Contribution
                  </Link>
                </CardContent>
              </Card>

              <Card className="border-border/60 shadow-sm">
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center gap-2 text-foreground">
                    <Mail className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">Need help?</h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Questions about contributing data can be sent to:
                  </p>
                  <a
                    href="mailto:contact@phycodatabase.com"
                    className="inline-flex items-center gap-2 rounded-lg border border-border/60 bg-background px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-muted"
                  >
                    <Mail className="h-4 w-4" />
                    contact@phycodatabase.com
                  </a>
                </CardContent>
              </Card>

              <Card className="border-border/60 shadow-sm">
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-center gap-2 text-foreground">
                    <ClipboardCheck className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">At a glance</h3>
                  </div>
                  <ul className="space-y-2.5 text-sm text-muted-foreground">
                    <li className="flex gap-2">
                      <span className="text-primary font-semibold">1.</span>
                      <span>Sign in to your account.</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-primary font-semibold">2.</span>
                      <span>Open the contribution form.</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-primary font-semibold">3.</span>
                      <span>Provide publication, taxa, and occurrence details.</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-primary font-semibold">4.</span>
                      <span>Submit for review and track the status.</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Link
                to="/references"
                className="flex items-center justify-between rounded-xl border border-border/60 bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="font-medium text-foreground">Explore references</span>
                <ArrowRight className="h-5 w-5 text-primary" />
              </Link>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
