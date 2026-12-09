import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Settings, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import pb from '@/lib/pocketbaseClient.js';
import SearchBox from '@/components/SearchBox.jsx';

export default function Header() {
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(pb.authStore.isValid);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const unsubscribe = pb.authStore.onChange((token) => {
      setIsAuthenticated(!!token);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const handleLogout = () => {
    pb.authStore.clear();
    setIsAuthenticated(false);
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Catalog', path: '/catalog' },
    { name: 'Images', path: '/images' },
    { name: 'Statistics', path: '/statistics' },
    { name: 'News', path: '/blog' },
    { name: 'References', path: '/references' },
    { name: 'Team', path: '/team' },
    { name: 'Support', path: '/support' },
    { name: 'About Us', path: '/about-us' }
  ];

  const NavItems = ({ mobile = false }) => (
    <>
      {navLinks.map((link) => {
        const isActive = location.pathname === link.path || 
                        (link.path !== '/' && location.pathname.startsWith(link.path));
        
        return (
          <Link 
            key={link.path} 
            to={link.path}
            onClick={() => mobile && setIsMobileMenuOpen(false)}
            className={`font-medium transition-colors ${
              mobile 
                ? `text-lg py-3 border-b border-border w-full flex items-center ${isActive ? 'text-primary font-bold' : 'text-foreground hover:text-primary/80'}`
                : `text-sm relative group ${isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`
            }`}
          >
            {link.name}
            {!mobile && isActive && (
              <span className="absolute -bottom-1.5 left-0 w-full h-0.5 bg-primary rounded-full" />
            )}
          </Link>
        );
      })}
      {isAuthenticated && (
        <>
          <Link 
            to="/manage-header"
            onClick={() => mobile && setIsMobileMenuOpen(false)}
            className={`font-medium transition-colors flex items-center gap-2 ${
              mobile 
                ? `text-lg py-3 border-b border-border w-full ${location.pathname === '/manage-header' ? 'text-primary font-bold' : 'text-foreground hover:text-primary/80'}`
                : `text-sm relative group ${location.pathname === '/manage-header' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`
            }`}
          >
            <Settings className="w-4 h-4" />
            Header
            {!mobile && location.pathname === '/manage-header' && (
              <span className="absolute -bottom-1.5 left-0 w-full h-0.5 bg-primary rounded-full" />
            )}
          </Link>
          <Link 
            to="/manage-blog"
            onClick={() => mobile && setIsMobileMenuOpen(false)}
            className={`font-medium transition-colors flex items-center gap-2 ${
              mobile 
                ? `text-lg py-3 border-b border-border w-full ${location.pathname === '/manage-blog' ? 'text-primary font-bold' : 'text-foreground hover:text-primary/80'}`
                : `text-sm relative group ${location.pathname === '/manage-blog' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`
            }`}
          >
            <Shield className="w-4 h-4 text-primary/80" />
            Manage Blog
            {!mobile && location.pathname === '/manage-blog' && (
              <span className="absolute -bottom-1.5 left-0 w-full h-0.5 bg-primary rounded-full" />
            )}
          </Link>
        </>
      )}
    </>
  );

  return (
    <header 
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isScrolled 
          ? 'bg-background/80 backdrop-blur-md border-b shadow-sm' 
          : 'bg-background border-b border-transparent'
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="relative inline-flex items-start">
            <img 
              src="https://horizons-cdn.hostinger.com/4bca9213-ade7-4627-bc4a-71ccb08cae1d/bbfa1bd556c95db735207c412b0f49cc.png" 
              alt="PhycoDatabase Logo"
              onError={(event) => { event.currentTarget.hidden = true; event.currentTarget.nextElementSibling.hidden = false; }}
              className="h-8 sm:h-10 w-auto object-contain transition-transform group-hover:scale-105"
            />
            <span aria-hidden="true" className="absolute -top-1 -right-1 text-[8px] sm:text-[10px] font-bold leading-none text-primary select-none">®</span>
          </span>
          <span hidden className="font-bold text-primary">PhycoDatabase</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden xl:flex items-center gap-6">
          <NavItems />
        </nav>

        <div className="hidden md:flex items-center gap-4 flex-1 xl:flex-none justify-end">
          <SearchBox className="w-56 lg:w-64 max-w-sm hidden md:block" />
          {isAuthenticated ? (
            <Button variant="outline" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          ) : (
            <Button variant="default" size="sm" asChild>
              <Link to="/login">Login</Link>
            </Button>
          )}
        </div>

        {/* Mobile Navigation */}
        <div className="xl:hidden flex items-center gap-2">
          <Button variant="ghost" size="icon" className="xl:hidden" onClick={() => setIsMobileMenuOpen(true)}>
            <Menu className="w-6 h-6" />
            <span className="sr-only">Toggle menu</span>
          </Button>
          
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetContent side="right" className="w-[85vw] max-w-sm flex flex-col pt-12 overflow-y-auto">
              <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
              
              <div className="mt-2 mb-4">
                <SearchBox onSearchComplete={() => setIsMobileMenuOpen(false)} />
              </div>

              <nav className="flex flex-col gap-1 mt-2">
                <NavItems mobile />
              </nav>
              
              <div className="mt-auto pb-8 pt-4">
                {isAuthenticated ? (
                  <Button variant="outline" className="w-full" onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }}>
                    Logout
                  </Button>
                ) : (
                  <Button className="w-full" asChild onClick={() => setIsMobileMenuOpen(false)}>
                    <Link to="/login">Login</Link>
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}