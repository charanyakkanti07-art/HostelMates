import React, { useState, useEffect } from 'react';
import { collection, query, getDocs, orderBy, where } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { Hostel } from '@/types';
import { HostelCard } from '@/components/hostel/HostelCard';
import { Loader } from '@/components/ui/Loader';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Search as SearchIcon, Filter, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Search: React.FC = () => {
  const [hostels, setHostels] = useState<Hostel[]>([]);
  const [filteredHostels, setFilteredHostels] = useState<Hostel[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [showFilters, setShowFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Filters state
  const [maxPrice, setMaxPrice] = useState<number>(20000);
  const [selectedSharing, setSelectedSharing] = useState<string>('');
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
  
  const allFacilities = ['WiFi', 'AC', 'Food', 'Laundry', 'Parking', 'Gym', 'Library'];
  const sharingOptions = ['1', '2', '3', '4', '4+'];

  useEffect(() => {
    const fetchHostels = async () => {
      setLoading(true);
      try {
        // In a real production app, we would use Algolia or Typesense for advanced text search
        // For this demo with Firestore, we'll fetch all verifed hostels and filter client-side
        const q = query(collection(db, 'hostels'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        const hostelsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Hostel));
        
        setHostels(hostelsData);
        setFilteredHostels(hostelsData);
      } catch (error) {
        console.error("Error fetching hostels:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHostels();
  }, []);

  useEffect(() => {
    // Client-side filtering
    let result = hostels;

    // 1. Text Search (Location or Name)
    if (searchTerm) {
      const lowercasedTerm = searchTerm.toLowerCase();
      result = result.filter(h => 
        h.name.toLowerCase().includes(lowercasedTerm) || 
        h.location.toLowerCase().includes(lowercasedTerm)
      );
    }

    // 2. Price Filter
    result = result.filter(h => h.pricePerMonth <= maxPrice);

    // 3. Sharing Option Filter
    if (selectedSharing) {
      result = result.filter(h => h.sharingOptions?.includes(selectedSharing));
    }

    // 4. Facilities Filter
    if (selectedFacilities.length > 0) {
      result = result.filter(h => 
        selectedFacilities.every(facility => h.facilities?.includes(facility))
      );
    }

    setFilteredHostels(result);
  }, [searchTerm, maxPrice, selectedSharing, selectedFacilities, hostels]);

  const toggleFacility = (facility: string) => {
    setSelectedFacilities(prev => 
      prev.includes(facility) 
        ? prev.filter(f => f !== facility) 
        : [...prev, facility]
    );
  };

  const clearFilters = () => {
    setSearchTerm('');
    setMaxPrice(20000);
    setSelectedSharing('');
    setSelectedFacilities([]);
  };

  return (
    <div className="container mx-auto py-8 lg:py-12 px-4 flex flex-col md:flex-row gap-8">
      
      {/* Mobile Filter Toggle */}
      <div className="md:hidden flex gap-4 w-full">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            className="pl-9 h-12 rounded-xl"
            placeholder="Search city or college..." 
            value={searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button 
          variant="outline-primary" 
          className="h-12 w-12 p-0 shrink-0 rounded-xl"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter className="w-5 h-5" />
        </Button>
      </div>

      {/* Sidebar Filters */}
      <AnimatePresence>
        {(showFilters || window.innerWidth >= 768) && (
          <motion.aside 
            initial={{ opacity: 0, x: -20, height: 0 }}
            animate={{ opacity: 1, x: 0, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`md:w-1/4 shrink-0 space-y-6 ${showFilters ? 'block' : 'hidden md:block'}`}
          >
            <div className="glass rounded-2xl p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-bold text-lg flex items-center gap-2">
                  <Filter className="w-4 h-4"/> Filters
                </h2>
                {(searchTerm || maxPrice < 20000 || selectedSharing || selectedFacilities.length > 0) && (
                  <button onClick={clearFilters} className="text-xs text-primary hover:underline">
                    Clear all
                  </button>
                )}
              </div>

              {/* Desktop Search */}
              <div className="hidden md:block space-y-2 mb-6">
                <label className="text-sm font-medium">Search Location</label>
                <div className="relative">
                  <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    className="pl-9"
                    placeholder="E.g., Koramangala, Delhi" 
                    value={searchTerm}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              {/* Price Filter */}
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium">Max Price</label>
                  <span className="text-sm font-bold text-primary">₹{maxPrice}</span>
                </div>
                <input 
                  type="range" 
                  min="2000" 
                  max="20000" 
                  step="500"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-primary h-2 bg-secondary rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>₹2K</span>
                  <span>₹20K+</span>
                </div>
              </div>

              {/* Sharing Options */}
              <div className="space-y-3 mb-6">
                <label className="text-sm font-medium">Sharing</label>
                <div className="flex flex-wrap gap-2">
                  {sharingOptions.map(option => (
                    <button
                      key={option}
                      onClick={() => setSelectedSharing(selectedSharing === option ? '' : option)}
                      className={`px-3 py-1.5 text-xs rounded-lg border transition-all ${
                        selectedSharing === option 
                          ? 'border-primary bg-primary/10 text-primary font-bold shadow-sm' 
                          : 'border-border bg-transparent text-muted-foreground hover:border-primary/50'
                      }`}
                    >
                      {option} Sharing
                    </button>
                  ))}
                </div>
              </div>

              {/* Facilities */}
              <div className="space-y-3">
                <label className="text-sm font-medium">Amenities</label>
                <div className="space-y-2">
                  {allFacilities.map(facility => (
                    <label key={facility} className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                        selectedFacilities.includes(facility) 
                          ? 'bg-primary border-primary text-white' 
                          : 'border-muted-foreground/30 group-hover:border-primary/50'
                      }`}>
                        {selectedFacilities.includes(facility) && <span className="text-[10px]">✓</span>}
                      </div>
                      <span className="text-sm text-foreground/80 group-hover:text-foreground transition-colors">
                        {facility}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              
              <Button className="w-full mt-8 md:hidden" onClick={() => setShowFilters(false)}>
                View {filteredHostels.length} Results
              </Button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Results List */}
      <main className="flex-1">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-1">Discover Hostels</h1>
            <p className="text-muted-foreground text-sm">
              Showing {filteredHostels.length} result{filteredHostels.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-32">
            <Loader size="lg" />
          </div>
        ) : filteredHostels.length > 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
          >
            {filteredHostels.map((hostel) => (
              <HostelCard key={hostel.id} hostel={hostel} />
            ))}
          </motion.div>
        ) : (
          <div className="glass p-16 rounded-3xl text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
              <SearchIcon className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold mb-2">No hostels found</h3>
            <p className="text-muted-foreground max-w-sm mb-6">
              We couldn't find any hostels matching your current filters. Try adjusting your search criteria.
            </p>
            <Button variant="outline-primary" onClick={clearFilters}>
              Clear all filters
            </Button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Search;
