import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { useAuth } from '@/context/AuthContext';
import { Hostel } from '@/types';
import { Button } from '@/components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  hostel: Hostel;
}

export const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, hostel }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [sharingType, setSharingType] = useState(hostel.sharingOptions?.[0] || '1');
  const [success, setSuccess] = useState(false);

  const handleBooking = async () => {
    if (!user) return;
    setLoading(true);
    
    try {
      await addDoc(collection(db, 'bookings'), {
        hostelId: hostel.id,
        studentId: user.uid,
        ownerId: hostel.ownerId,
        sharingType: sharingType,
        status: 'PENDING',
        tokenAmount: 5000,
        createdAt: serverTimestamp()
      });
      
      setSuccess(true);
      setTimeout(() => {
        onClose();
        setSuccess(false);
      }, 2000);
      
    } catch (error) {
      console.error("Error creating booking request:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="glass-card w-full max-w-md bg-background rounded-3xl overflow-hidden shadow-2xl border border-white/20 relative"
        >
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors z-10"
          >
            <X className="w-5 h-5" />
          </button>

          {success ? (
            <div className="p-8 text-center flex flex-col items-center justify-center h-64">
              <div className="w-16 h-16 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center mb-4">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              </div>
              <h3 className="text-2xl font-bold mb-2">Request Sent!</h3>
              <p className="text-muted-foreground">The owner will review your booking request shortly.</p>
            </div>
          ) : (
            <div className="p-6 md:p-8">
              <h2 className="text-2xl font-bold mb-6">Booking Request</h2>
              
              <div className="mb-6 p-4 rounded-2xl bg-secondary/50 border border-border">
                <h4 className="font-bold text-lg mb-1">{hostel.name}</h4>
                <p className="text-sm text-muted-foreground line-clamp-1">{hostel.location}</p>
              </div>

              <div className="space-y-4 mb-8">
                <div>
                  <label className="text-sm font-medium mb-2 block">Select Sharing Type</label>
                  <select 
                    value={sharingType}
                    onChange={(e) => setSharingType(e.target.value)}
                    className="w-full rounded-xl bg-background border border-input px-4 py-3 outline-none focus:ring-2 focus:ring-primary appearance-none"
                  >
                    {hostel.sharingOptions?.map(opt => (
                      <option key={opt} value={opt}>{opt} Sharing</option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-between items-center py-4 border-b border-border">
                  <span className="text-muted-foreground">Rent per month</span>
                  <span className="font-bold">₹{hostel.pricePerMonth}</span>
                </div>
                
                <div className="flex justify-between items-center text-lg font-bold">
                  <span>Advance Token</span>
                  <span className="text-primary">₹5,000</span>
                </div>
              </div>

              <Button 
                onClick={handleBooking} 
                className="w-full py-6 text-lg rounded-xl shadow-lg shadow-primary/20" 
                isLoading={loading}
              >
                Confirm Request
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
