import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { Home, Search, Heart, MessageSquare, User as UserIcon, LogOut, Sun, Moon } from 'lucide-react';
import { motion } from 'framer-motion';

const Navbar: React.FC = () => {
  const { user, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <nav className="fixed top-0 w-full z-50 glass border-b border-white/20 dark:border-white/10 transition-colors duration-300">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <motion.div 
            whileHover={{ rotate: 180 }} 
            transition={{ duration: 0.3 }}
            className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary to-purple-600 flex items-center justify-center text-white font-bold"
          >
            H
          </motion.div>
          <span className="font-bold text-xl tracking-tight">Hostel<span className="text-primary">Mate</span></span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <Link to="/search" className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors">
            <Search className="w-4 h-4" /> Explore
          </Link>
          
          {user?.role === 'STUDENT' && (
            <Link to="/wishlist" className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors">
              <Heart className="w-4 h-4" /> Wishlist
            </Link>
          )}

          {user && (
            <Link to="/chat" className="flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors">
              <MessageSquare className="w-4 h-4" /> Messages
            </Link>
          )}
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={toggleTheme} 
            className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {user ? (
            <div className="flex items-center gap-4">
              <Link
                to={user.role === 'OWNER' ? '/owner-dashboard' : '/student-dashboard'}
                className="flex items-center gap-2 text-sm font-medium bg-secondary text-secondary-foreground px-4 py-2 rounded-full hover:bg-secondary/80 transition-colors"
              >
                <UserIcon className="w-4 h-4" /> {user.name.split(' ')[0]}
              </Link>
              <button 
                onClick={handleSignOut}
                className="p-2 text-destructive hover:bg-destructive/10 rounded-full transition-colors"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="text-sm font-medium px-4 py-2 hover:text-primary transition-colors">
                Login
              </Link>
              <Link to="/signup" className="text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-full shadow-[0_0_15px_rgba(var(--primary),0.3)] hover:shadow-[0_0_20px_rgba(var(--primary),0.5)] transition-all">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
