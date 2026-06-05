import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { Hostel, Review } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { Loader } from '@/components/ui/Loader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { MapPin, Users, Bed, Star, ShieldCheck, User, Info, MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';

const HostelDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  
  const [hostel, setHostel] = useState<Hostel | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const fetchHostelData = async () => {
      setLoading(true);
      try {
        if (!id) return;

        // Fetch Hostel
        const hostelRef = doc(db, 'hostels', id);
        const hostelSnap = await getDoc(hostelRef);

        if (hostelSnap.exists()) {
          setHostel({ id: hostelSnap.id, ...hostelSnap.data() } as Hostel);
          
          // Fetch Reviews
          const reviewsRef = collection(db, 'reviews');
          const q = query(reviewsRef, where('hostelId', '==', id), orderBy('createdAt', 'desc'));
          const reviewsSnap = await getDocs(q);
          const reviewsData = reviewsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Review));
          setReviews(reviewsData);
        }
      } catch (error) {
        console.error("Error fetching hostel details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHostelData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-100px)]">
        <Loader size="lg" />
      </div>
    );
  }

  if (!hostel) {
    return (
      <div className="container mx-auto py-32 text-center flex flex-col items-center">
        <h2 className="text-3xl font-bold mb-4">Hostel Not Found</h2>
        <p className="text-muted-foreground mb-8 text-lg">The hostel you are looking for does not exist or has been removed.</p>
        <Link to="/search">
          <Button size="lg">Back to Search</Button>
        </Link>
      </div>
    );
  }

  // Fallback images if none provided
  const images = hostel.images?.length > 0 ? hostel.images : ['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?q=80&w=1000&auto=format&fit=crop'];

  return (
    <div className="container mx-auto py-8 lg:py-12 px-4 max-w-6xl">
      
      {/* Header Info */}
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl md:text-5xl font-bold">{hostel.name}</h1>
            {hostel.verified && (
              <Badge variant="success" className="py-1 px-3 hidden md:flex">
                <ShieldCheck className="w-3 h-3 mr-1" /> Verified Property
              </Badge>
            )}
          </div>
          
          <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5 font-medium text-foreground">
              <Star className="w-4 h-4 text-yellow-500 fill-current" />
              <span className="text-base">{hostel.ratingAverage > 0 ? hostel.ratingAverage.toFixed(1) : 'New'}</span>
              <span className="text-muted-foreground ml-1">({reviews.length} reviews)</span>
            </div>
            
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              <span>{hostel.location}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline-primary" className="rounded-xl px-4 glass shadow-sm">
            <MessageSquare className="w-4 h-4 mr-2" /> Chat with Owner
          </Button>
        </div>
      </div>

      {/* Image Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10 h-[400px] md:h-[500px]">
        {/* Main Image */}
        <div className="md:col-span-2 h-full rounded-3xl overflow-hidden relative group">
          <motion.img 
            key={activeImage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            src={images[activeImage]} 
            alt={hostel.name} 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>
        
        {/* Thumbnail Selection */}
        <div className="hidden md:flex flex-col gap-4 h-full overflow-y-auto pr-2 custom-scrollbar">
          {images.map((img, idx) => (
            <button 
              key={idx}
              onClick={() => setActiveImage(idx)}
              className={`relative rounded-2xl overflow-hidden h-32 shrink-0 transition-all ${
                activeImage === idx ? 'ring-4 ring-primary ring-offset-2 ring-offset-background' : 'opacity-70 hover:opacity-100'
              }`}
            >
              <img src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      {/* Two Column Layout for Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Left Column - Main Details */}
        <div className="lg:col-span-2 space-y-10">
          
          {/* About */}
          <section className="glass rounded-3xl p-8 shadow-sm">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Info className="text-primary w-6 h-6" /> About this property
            </h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line text-lg">
              {hostel.description}
            </p>
          </section>

          {/* Quick Stats Grid */}
          <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass p-6 rounded-2xl flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-3">
                <Users className="w-6 h-6" />
              </div>
              <h4 className="font-semibold">{hostel.sharingOptions?.join(', ')}</h4>
              <p className="text-xs text-muted-foreground mt-1">Sharing</p>
            </div>
            
            <div className="glass p-6 rounded-2xl flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 bg-purple-500/10 rounded-full flex items-center justify-center text-purple-600 mb-3">
                <Bed className="w-6 h-6" />
              </div>
              <h4 className="font-semibold">{hostel.bedsAvailable}</h4>
              <p className="text-xs text-muted-foreground mt-1">Beds Left</p>
            </div>
          </section>

          {/* Amenities */}
          <section className="glass rounded-3xl p-8 shadow-sm">
            <h2 className="text-2xl font-bold mb-6">What this place offers</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-4">
              {hostel.facilities?.map((facility, idx) => (
                <div key={idx} className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-secondary-foreground">
                      <ShieldCheck className="w-5 h-5 opacity-70" />
                   </div>
                   <span className="font-medium text-lg">{facility}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Map Placeholder */}
          <section className="glass rounded-3xl p-8 shadow-sm">
            <h2 className="text-2xl font-bold mb-6">Where you'll be</h2>
            <div className="w-full h-64 bg-secondary rounded-2xl flex items-center justify-center text-muted-foreground relative overflow-hidden">
               {/* Decorative map-like background pattern */}
               <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#000000_1px,transparent_1px)] dark:bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"></div>
               <div className="z-10 bg-background/80 backdrop-blur px-6 py-3 rounded-full shadow-lg border border-border flex items-center font-medium gap-2">
                 <MapPin className="text-primary" /> Map Integration Coming Soon
               </div>
            </div>
            <p className="mt-4 text-muted-foreground">Location: {hostel.location}</p>
          </section>
        </div>

        {/* Right Column - Booking Card (Sticky) */}
        <div>
          <div className="sticky top-24 glass rounded-3xl p-6 shadow-xl border border-primary/20 bg-background/60 backdrop-blur-2xl">
            <div className="flex justify-between items-end mb-6 pb-6 border-b border-border">
              <div>
                <span className="text-4xl font-extrabold text-foreground">₹{hostel.pricePerMonth}</span>
                <span className="text-muted-foreground font-medium ml-1">/ month</span>
              </div>
            </div>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-sm py-2">
                <span className="text-muted-foreground">Advance Token Amount</span>
                <span className="font-semibold text-primary">₹5,000</span>
              </div>
              <div className="flex justify-between text-sm py-2">
                <span className="text-muted-foreground">Available Status</span>
                {hostel.bedsAvailable > 0 ? (
                  <Badge variant="success" className="bg-green-500/10 text-green-600 border-green-500/20">
                    {hostel.bedsAvailable} Beds Left
                  </Badge>
                ) : (
                  <Badge variant="danger">Sold Out</Badge>
                )}
              </div>
            </div>

            {user?.role === 'STUDENT' ? (
              <Button 
                className="w-full rounded-2xl py-6 text-lg shadow-lg shadow-primary/20 group"
                disabled={hostel.bedsAvailable === 0}
              >
                Request to Book
              </Button>
            ) : user?.role === 'OWNER' ? (
              <Button disabled variant="outline-primary" className="w-full rounded-2xl">
                Owners cannot book
              </Button>
            ) : (
              <Link to="/login">
                <Button className="w-full rounded-2xl py-6 text-lg shadow-lg">
                  Log in to Book
                </Button>
              </Link>
            )}

            <p className="text-xs text-center text-muted-foreground mt-4">
              You won't be charged yet. This is just a booking request.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default HostelDetail;
