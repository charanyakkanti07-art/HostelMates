import React from 'react';
import { Link } from 'react-router-dom';
import { Hostel } from '@/types';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { MapPin, Users, Star, Bed } from 'lucide-react';
import { motion } from 'framer-motion';

interface HostelCardProps {
  hostel: Hostel;
}

export const HostelCard: React.FC<HostelCardProps> = ({ hostel }) => {
  return (
    <GlassCard hoverEffect className="group flex flex-col h-full">
      <Link to={`/hostel/${hostel.id}`} className="block flex-1 flex flex-col">
        {/* Image Container */}
        <div className="relative aspect-video overflow-hidden pt-4 px-4">
          <motion.div 
            className="w-full h-full rounded-xl overflow-hidden bg-muted relative"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.4 }}
          >
            {hostel.images && hostel.images.length > 0 ? (
              <img 
                src={hostel.images[0]} 
                alt={hostel.name} 
                className="object-cover w-full h-full"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground bg-secondary/50">
                No image available
              </div>
            )}
            
            <div className="absolute top-2 right-2 flex gap-2">
              {hostel.verified && (
                <Badge variant="success" className="shadow-md backdrop-blur-md bg-green-500/80 text-white">
                  Verified
                </Badge>
              )}
            </div>
            
            <div className="absolute bottom-2 left-2">
               <Badge className="shadow-md backdrop-blur-md bg-black/60 text-white border-0">
                  ₹{hostel.pricePerMonth} / month
               </Badge>
            </div>
          </motion.div>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col flex-1">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors line-clamp-1">
              {hostel.name}
            </h3>
            <div className="flex items-center gap-1 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 px-2 py-0.5 rounded-full text-xs font-bold">
              <Star className="w-3 h-3 fill-current" />
              <span>{hostel.ratingAverage > 0 ? hostel.ratingAverage.toFixed(1) : 'New'}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-muted-foreground text-sm mb-4">
            <MapPin className="w-4 h-4 shrink-0" />
            <span className="line-clamp-1 truncate">{hostel.location}</span>
          </div>

          <div className="mt-auto grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-muted-foreground border-t border-border pt-4">
            <div className="flex items-center gap-2">
              <Bed className="w-4 h-4 text-primary" />
              <span>{hostel.bedsAvailable} beds left</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              <span className="truncate">{hostel.sharingOptions?.[0] || 'Multiple'} sharing</span>
            </div>
          </div>
          
          <div className="mt-4 flex flex-wrap gap-1">
            {hostel.facilities?.slice(0, 3).map((facility, idx) => (
              <span key={idx} className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 bg-secondary text-secondary-foreground rounded-md">
                {facility}
              </span>
            ))}
            {hostel.facilities?.length > 3 && (
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 bg-secondary text-secondary-foreground rounded-md">
                 +{hostel.facilities.length - 3}
              </span>
            )}
          </div>
        </div>
      </Link>
    </GlassCard>
  );
};
