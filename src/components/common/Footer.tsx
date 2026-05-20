import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="border-t border-border mt-auto glass">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary to-purple-600 flex items-center justify-center text-white font-bold">
                H
              </div>
              <span className="font-bold text-xl tracking-tight">Hostel<span className="text-primary">Mate</span></span>
            </Link>
            <p className="text-muted-foreground max-w-sm">
              Helping students find their perfect accommodation while empowering owners to manage their properties efficiently.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-foreground">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link to="/search" className="text-muted-foreground hover:text-primary transition-colors">Find a Hostel</Link></li>
              <li><Link to="/login" className="text-muted-foreground hover:text-primary transition-colors">List your Property</Link></li>
              <li><Link to="/about" className="text-muted-foreground hover:text-primary transition-colors">About Us</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4 text-foreground">Support</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Help Center</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Terms of Service</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border mt-8 pt-8 flex items-center justify-between text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} HostelMate. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
