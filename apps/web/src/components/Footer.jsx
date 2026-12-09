import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Github, Shield } from 'lucide-react';
import pb from '@/lib/pocketbaseClient.js';
import { openCookiePreferences, CookieConsentCategory, isConsentGranted } from '@/lib/cookieConsent';

function Footer() {
  const [emails, setEmails] = useState([]);

  useEffect(() => {
    let cancelled = false;
    const fetchContact = async () => {
      try {
        const records = await pb.collection('about_us').getList(1, 1, { $autoCancel: false });
        if (cancelled) return;
        const record = records.items[0];
        const list = [];
        if (record?.email_1) list.push(record.email_1);
        if (record?.email_2) list.push(record.email_2);
        setEmails(list);
      } catch (err) {
        console.error('Error fetching contact emails:', err);
      }
    };
    fetchContact();
    return () => { cancelled = true; };
  }, []);

  const isAuthenticated = pb.authStore.isValid;

  return (
    <footer className="bg-primary text-primary-foreground mt-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Column 1: Logo & About */}
          <div>
            <Link to="/" className="inline-block mb-6">
              <span className="relative inline-flex items-start">
                <img 
                  src="https://horizons-cdn.hostinger.com/4bca9213-ade7-4627-bc4a-71ccb08cae1d/b8dc0c5b32485a610c3a586fc88904ef.png" 
                  alt="PhycoDatabase Logo" 
                  className="h-12 md:h-14 w-auto object-contain" 
                />
                <span aria-hidden="true" className="absolute -top-1 -right-1 text-[10px] md:text-xs font-bold leading-none text-primary-foreground select-none">®</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-primary-foreground/80">
              A comprehensive database of algae species, providing detailed taxonomic information, habitat data, and scientific references.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <span className="font-semibold text-primary-foreground block mb-4">Quick Links</span>
            <nav className="flex flex-col gap-2">
              <Link to="/" className="text-sm text-primary-foreground/80 hover:text-accent transition-colors duration-200">Home</Link>
              <Link to="/catalog" className="text-sm text-primary-foreground/80 hover:text-accent transition-colors duration-200">Catalog</Link>
              <Link to="/images" className="text-sm text-primary-foreground/80 hover:text-accent transition-colors duration-200">Images</Link>
              <Link to="/blog" className="text-sm text-primary-foreground/80 hover:text-accent transition-colors duration-200">Blog</Link>
              <Link to="/references" className="text-sm text-primary-foreground/80 hover:text-accent transition-colors duration-200">References</Link>
              <Link to="/team" className="text-sm text-primary-foreground/80 hover:text-accent transition-colors duration-200">Our Team</Link>
              <Link to="/how-to-access-our-data" className="text-sm text-primary-foreground/80 hover:text-accent transition-colors duration-200">How to access our data?</Link>
            </nav>
          </div>

          {/* Column 3: Contact & Admin */}
          <div>
            <span className="font-semibold text-primary-foreground block mb-4">Contact & Admin</span>
            <div className="flex flex-col gap-3">
              {emails.length > 0 ? (
                emails.map((email) => (
                  <a key={email} href={`mailto:${email}`} className="flex items-center gap-2 text-sm text-primary-foreground/80 hover:text-accent transition-colors duration-200 break-all">
                    <Mail className="h-4 w-4 shrink-0" />
                    {email}
                  </a>
                ))
              ) : (
                <span className="flex items-center gap-2 text-sm text-primary-foreground/60 italic">
                  <Mail className="h-4 w-4 shrink-0" />
                  Belum diisi
                </span>
              )}
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-primary-foreground/80 hover:text-accent transition-colors duration-200">
                <Github className="h-4 w-4" />
                GitHub
              </a>
              <div className="pt-4 mt-2 border-t border-primary-foreground/10">
                {!isAuthenticated ? (
                  <Link to="/login" className="flex items-center gap-2 text-sm text-primary-foreground/80 hover:text-accent transition-colors duration-200">
                    <Shield className="h-4 w-4" />
                    Admin Login
                  </Link>
                ) : (
                  <Link to="/manage-blog" className="flex items-center gap-2 text-sm text-primary-foreground/80 hover:text-accent transition-colors duration-200">
                    <Shield className="h-4 w-4" />
                    Admin Dashboard
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Column 4: Website Statistics (Flag Counter) */}
          <div>
            <span className="font-semibold text-primary-foreground block mb-4">Website Statistics</span>
            <div className="flex justify-center items-center bg-primary-foreground/5 rounded-xl p-4 transition-all duration-300 hover:bg-primary-foreground/10 border border-primary-foreground/10">
              <a href="https://www.flagcounter.me/details/huO" target="_blank" rel="noopener noreferrer">
                {isConsentGranted(CookieConsentCategory.Analytics) ? <img src="https://www.flagcounter.me/huO/" alt="Flag Counter" className="max-w-full h-auto rounded" /> : <span className="text-sm">Lihat statistik pengunjung</span>}
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-primary-foreground/70">
            © {new Date().getFullYear()} PhycoDatabase. All rights reserved.
          </p>
          <div className="flex flex-wrap gap-6">
            <button type="button" onClick={openCookiePreferences} className="text-sm text-primary-foreground/70 hover:text-primary-foreground">Pengaturan cookie</button>
            <Link to="/privacy" className="text-sm text-primary-foreground/70 hover:text-accent transition-colors duration-200">Privacy Policy</Link>
            <Link to="/terms" className="text-sm text-primary-foreground/70 hover:text-accent transition-colors duration-200">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
