import React, { useState } from 'react';
import { HostelCard } from '@/components/hostel/HostelCard';
import { Heart } from 'lucide-react';

const Wishlist: React.FC = () => {
  // In a real app we'd fetch this from Firestore `users/{uid}/wishlist` subcollection
  // For demo purposes we will leave an empty state illustration
  const [wishlist] = useState([]);

  return (
    <div className="container mx-auto py-8 lg:py-12 px-4 max-w-7xl min-h-[calc(100vh-200px)]">
      <div className="mb-10 flex items-center gap-3">
        <Heart className="w-8 h-8 text-destructive fill-destructive" />
        <h1 className="text-3xl lg:text-4xl font-bold">My Wishlist</h1>
      </div>

      {wishlist.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {wishlist.map((hostel: any) => (
            <HostelCard key={hostel.id} hostel={hostel} />
          ))}
        </div>
      ) : (
        <div className="glass p-16 rounded-3xl text-center flex flex-col items-center justify-center max-w-2xl mx-auto mt-20">
          <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mb-6">
            <Heart className="w-10 h-10 text-destructive" />
          </div>
          <h2 className="text-2xl font-bold mb-3">Your wishlist is empty</h2>
          <p className="text-muted-foreground text-lg mb-8">
            Save your favorite hostels here to review them later and compare features.
          </p>
          <a href="/search" className="inline-flex items-center justify-center bg-primary text-primary-foreground h-11 px-8 rounded-full font-medium hover:bg-primary/90 transition-colors">
            Explore Hostels
          </a>
        </div>
      )}
    </div>
  );
};

export default Wishlist;
