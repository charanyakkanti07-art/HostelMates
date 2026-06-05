import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { HostelCard } from '@/components/hostel/HostelCard';
import { Loader } from '@/components/ui/Loader';
import { Search, MapPin, TrendingUp, ShieldCheck } from 'lucide-react';
import { collection, getDocs, query, limit, orderBy } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { Hostel } from '@/types';

const Home: React.FC = () => {
  const [featuredHostels, setFeaturedHostels] = useState<Hostel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const q = query(collection(db, 'hostels'), orderBy('ratingAverage', 'desc'), limit(3));
        const snapshot = await getDocs(q);
        const hostelsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Hostel));
        setFeaturedHostels(hostelsData);
      } catch (error) {
        console.error("Error fetching featured hostels:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeatured();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 md:pt-32 md:pb-40 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[500px] h-[500px] rounded-full bg-primary/20 blur-[100px] pointer-events-none mix-blend-screen"></div>
        <div className="absolute top-1/2 left-0 -ml-20 w-[400px] h-[400px] rounded-full bg-purple-600/20 blur-[100px] pointer-events-none mix-blend-screen"></div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center max-w-4xl mx-auto flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/20 mb-8"
            >
              <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
              <span className="text-sm font-medium">Over 500+ Hostels Listed</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6"
            >
              Find Your Perfect <br />
              <span className="text-gradient">Home Away From Home</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl"
            >
              Discover, compare, and book the best hostels near your college in seconds. Quality verified properties with genuine reviews.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="w-full max-w-2xl glass rounded-full p-2 flex flex-col md:flex-row items-center gap-2 shadow-xl border border-white/30 dark:border-white/10"
            >
              <div className="flex-1 w-full flex items-center px-4">
                <MapPin className="text-muted-foreground w-5 h-5 mr-3" />
                <input 
                  type="text" 
                  placeholder="Enter college or city..." 
                  className="w-full bg-transparent border-none focus:ring-0 text-foreground py-3 outline-none" 
                />
              </div>
              <Button size="lg" className="w-full md:w-auto rounded-full py-6 px-8 text-lg group">
                Search <Search className="w-5 h-5 ml-2 group-hover:scale-110 transition-transform" />
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-black/5 dark:bg-white/5 relative z-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div 
              whileHover={{ y: -5 }}
              className="glass p-8 rounded-3xl text-center flex flex-col items-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center text-primary mb-6">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-3">Smart Discovery</h3>
              <p className="text-muted-foreground">Find hostels perfectly aligned with your budget, required amenities, and preferred sharing options.</p>
            </motion.div>
            
            <motion.div 
              whileHover={{ y: -5 }}
              className="glass p-8 rounded-3xl text-center flex flex-col items-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-purple-500/20 flex items-center justify-center text-purple-600 mb-6">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-3">Verified Properties</h3>
              <p className="text-muted-foreground">Every hostel undergoes manual verification to ensure photos and facilities match reality.</p>
            </motion.div>
            
            <motion.div 
              whileHover={{ y: -5 }}
              className="glass p-8 rounded-3xl text-center flex flex-col items-center"
            >
              <div className="w-16 h-16 rounded-2xl bg-blue-500/20 flex items-center justify-center text-blue-600 mb-6">
                <TrendingUp className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-3">Direct Owner Chat</h3>
              <p className="text-muted-foreground">Connect directly with hostel owners to clear doubts before you pay a single rupee.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Trending / Featured Hostels */}
      <section className="py-24 container mx-auto px-4 relative z-10">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Trending Hostels</h2>
            <p className="text-muted-foreground text-lg">Top-rated spaces loved by students.</p>
          </div>
          <Link to="/search">
            <Button variant="outline-primary" className="hidden md:flex">View All</Button>
          </Link>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center">
            <Loader size="lg" />
          </div>
        ) : featuredHostels.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredHostels.map((hostel) => (
              <HostelCard key={hostel.id} hostel={hostel} />
            ))}
          </div>
        ) : (
          <div className="glass p-12 rounded-3xl text-center shadow-lg">
            <div className="text-4xl mb-4">🏢</div>
            <h3 className="text-2xl font-bold mb-2">No hostels listed yet</h3>
            <p className="text-muted-foreground mb-6">Be the first to list a property on HostelMate.</p>
            <Link to="/signup">
              <Button>Join as Owner</Button>
            </Link>
          </div>
        )}
        
        <div className="mt-8 text-center md:hidden">
           <Link to="/search">
            <Button variant="outline-primary" className="w-full">View All Hostels</Button>
          </Link>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-24 mb-10 container mx-auto px-4 relative z-10">
        <div className="relative rounded-3xl overflow-hidden glass p-12 md:p-20 text-center flex flex-col items-center">
          {/* Internal gradients */}
          <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-purple-600/20 opacity-50"></div>
          
          <div className="relative z-10 max-w-2xl">
            <h2 className="text-4xl font-bold mb-6">Are you a hostel owner?</h2>
            <p className="text-lg text-muted-foreground mb-10">
              List your property on HostelMate to reach thousands of students searching for accommodation in your area.
            </p>
            <Link to="/signup">
              <Button size="lg" className="rounded-full shadow-lg shadow-primary/30 py-6 px-10 text-lg">
                List Your Property For Free
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
