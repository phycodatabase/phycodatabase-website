import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Edit2, Save, Users } from 'lucide-react';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import BreadcrumbNav from '@/components/BreadcrumbNav.jsx';
import TeamMemberCard from '@/components/TeamMemberCard.jsx';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils.js';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';

const EditableContent = ({ 
  as: Tag = 'div', 
  content, 
  onUpdate, 
  isEditMode, 
  className,
  ...props 
}) => {
  if (!isEditMode) {
    return <Tag className={className} {...props}>{content}</Tag>;
  }

  return (
    <Tag
      className={cn(
        className,
        "cursor-text outline-none focus:ring-2 focus:ring-primary/40 transition-colors rounded-sm px-1 -mx-1",
        "border border-dashed border-primary/30 hover:bg-primary/5 hover:border-primary/60",
        !content && "min-h-[1.5em] min-w-[3em] bg-muted/50 inline-block"
      )}
      contentEditable
      suppressContentEditableWarning
      onBlur={(e) => onUpdate(e.currentTarget.textContent)}
      {...props}
    >
      {content}
    </Tag>
  );
};

function TeamPage() {
  const [isEditMode, setIsEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // States for each section
  const [teamMembers, setTeamMembers] = useState([]);
  const [researchAssistants, setResearchAssistants] = useState([]);
  const [interns, setInterns] = useState([]);
  
  // Page level content
  const [pageContent, setPageContent] = useState({
    heading: 'Our Team',
    subheading: 'Meet the dedicated experts and researchers working tirelessly to document, classify, and preserve knowledge about Indonesia\'s remarkable algae biodiversity.'
  });

  useEffect(() => {
    fetchTeamData();
  }, []);

  const fetchTeamData = async () => {
    try {
      setIsLoading(true);
      const [teamRes, assistantRes, internRes] = await Promise.all([
        pb.collection('team_members').getFullList({ sort: 'created', $autoCancel: false }).catch(() => []),
        pb.collection('research_assistants').getFullList({ sort: 'created', $autoCancel: false }).catch(() => []),
        pb.collection('interns').getFullList({ sort: 'created', $autoCancel: false }).catch(() => [])
      ]);
      
      setTeamMembers(teamRes);
      setResearchAssistants(assistantRes);
      setInterns(internRes);
    } catch (error) {
      console.error('Error fetching team data:', error);
      toast.error('Failed to load team information');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMemberUpdate = (collectionName, updatedMember) => {
    if (collectionName === 'team_members') {
      setTeamMembers(prev => prev.map(m => m.id === updatedMember.id ? updatedMember : m));
    } else if (collectionName === 'research_assistants') {
      setResearchAssistants(prev => prev.map(m => m.id === updatedMember.id ? updatedMember : m));
    } else if (collectionName === 'interns') {
      setInterns(prev => prev.map(m => m.id === updatedMember.id ? updatedMember : m));
    }
  };

  const toggleEditMode = () => {
    if (!pb.authStore.isValid && !isEditMode) {
      toast.error('You must be logged in to edit content.');
      return;
    }
    setIsEditMode(!isEditMode);
  };

  const renderSection = (title, items, collectionName) => {
    // Determine grid layout based on collection type
    const isMainTeam = collectionName === 'team_members';
    // Use smaller gaps for a more compact and efficient grid layout
    const gridClass = isMainTeam 
      ? "grid grid-cols-1 md:grid-cols-2 gap-4" 
      : "grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4";
    
    const skeletonCount = isMainTeam ? 2 : 4;

    return (
      <div className="mb-20 last:mb-0">
        <div className="flex items-center gap-3 mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
            {title}
          </h2>
          <span className="bg-primary/10 text-primary text-xs py-1 px-2.5 rounded-full font-semibold">
            {isLoading ? '-' : items.length}
          </span>
        </div>
        
        {isLoading ? (
          <div className={gridClass}>
            {[...Array(skeletonCount)].map((_, i) => (
              <div key={i} className="flex flex-col bg-card rounded-2xl border shadow-sm h-full overflow-hidden">
                <Skeleton className="w-full aspect-[4/5] rounded-none shrink-0" />
                <div className="p-3.5 sm:p-4 flex flex-col space-y-2.5 flex-1">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-3.5 w-1/2" />
                  <Skeleton className="h-3 w-5/6 mt-2" />
                  <div className="mt-auto pt-3 flex gap-2">
                    <Skeleton className="h-5 w-14 rounded-full" />
                    <Skeleton className="h-5 w-14 rounded-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-12 bg-card rounded-2xl border shadow-sm border-dashed">
            <Users className="w-10 h-10 mx-auto text-muted-foreground mb-3 opacity-50" />
            <h3 className="text-lg font-semibold text-foreground mb-1">No {title.toLowerCase()} found</h3>
            <p className="text-sm text-muted-foreground">
              {isEditMode 
                ? `Add records to the '${collectionName}' collection through the admin dashboard.` 
                : "Information will be updated soon."}
            </p>
          </div>
        ) : (
          <div className={gridClass}>
            {items.map((member, index) => (
              <TeamMemberCard
                key={member.id}
                member={member}
                index={index}
                isEditMode={isEditMode}
                onMemberUpdate={(updated) => handleMemberUpdate(collectionName, updated)}
                collectionName={collectionName}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <Helmet>
        <title>Our Team - PhycoDatabase</title>
        <meta name="description" content="Meet the dedicated team of researchers and experts behind PhycoDatabase, documenting Indonesia's rich algae biodiversity." />
      </Helmet>

      <div className="min-h-screen flex flex-col relative">
        <Header />

        <main className="flex-1 bg-muted/30">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <BreadcrumbNav 
              items={[
                { label: 'Home', path: '/' },
                { label: 'Our Team', path: '/team' }
              ]} 
            />

            <div className="py-10 md:py-14">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-center max-w-2xl mx-auto mb-16"
              >
                <EditableContent
                  as="h1"
                  isEditMode={isEditMode}
                  content={pageContent.heading}
                  onUpdate={(val) => setPageContent({ ...pageContent, heading: val })}
                  className="text-4xl md:text-5xl font-bold text-foreground mb-4 inline-block tracking-tight"
                />
                <EditableContent
                  as="p"
                  isEditMode={isEditMode}
                  content={pageContent.subheading}
                  onUpdate={(val) => setPageContent({ ...pageContent, subheading: val })}
                  className="text-base sm:text-lg text-muted-foreground leading-relaxed block"
                />
              </motion.div>

              <div className="max-w-7xl mx-auto">
                {renderSection('Team Members', teamMembers, 'team_members')}
                {renderSection('Research Assistants', researchAssistants, 'research_assistants')}
                {renderSection('Internships', interns, 'interns')}
              </div>
              
            </div>
          </div>
        </main>

        <Footer />

        {/* Floating Edit Mode Toggle - Only show if authenticated */}
        {pb.authStore.isValid && (
          <div className="fixed bottom-8 right-8 z-50">
            <Button 
              onClick={toggleEditMode}
              size="lg"
              className={cn(
                "rounded-full shadow-xl transition-all duration-300 px-6",
                isEditMode ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-card text-foreground hover:bg-muted border shadow-lg"
              )}
            >
              {isEditMode ? (
                <>
                  <Save className="w-5 h-5 mr-2" />
                  Exit Edit Mode
                </>
              ) : (
                <>
                  <Edit2 className="w-5 h-5 mr-2" />
                  Edit Content
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </>
  );
}

export default TeamPage;