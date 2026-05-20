import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
// Need ref and uploadBytes for actual file upload, but using placeholders for demo since
// Firebase Storage rules/setup might get complex out of the box without strict rules config
import { db } from '@/config/firebase';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Building } from 'lucide-react';

interface AddHostelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AddHostelModal: React.FC<AddHostelModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    location: '',
    pricePerMonth: '',
    bedsAvailable: '',
    sharingOptions: '1,2,3',
    facilities: 'WiFi,AC,Food',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);
    try {
      // In a real scenario, we would upload to Firebase Storage
      // and get the download URLs. For now, placeholders:
      const placeholders = [
        'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?q=80&w=1000',
        'https://images.unsplash.com/photo-1522771731470-813ce53215c3?q=80&w=1000'
      ];

      const newHostel = {
        name: formData.name,
        description: formData.description,
        location: formData.location,
        pricePerMonth: Number(formData.pricePerMonth),
        bedsAvailable: Number(formData.bedsAvailable),
        sharingOptions: formData.sharingOptions.split(',').map(s => s.trim()),
        facilities: formData.facilities.split(',').map(f => f.trim()),
        images: placeholders,
        latitude: 12.9716, // placeholder
        longitude: 77.5946, // placeholder
        ownerId: user.uid,
        verified: false,
        ratingAverage: 0,
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, 'hostels'), newHostel);
      
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error adding hostel:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="glass-card w-full max-w-2xl bg-background rounded-3xl overflow-hidden shadow-2xl border border-white/20 relative my-8"
        >
          <div className="p-6 border-b border-white/10 flex justify-between items-center sticky top-0 bg-background/80 backdrop-blur z-10">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Building className="w-6 h-6 text-primary" /> List New Property
            </h2>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 col-span-1 md:col-span-2">
                  <Label htmlFor="name">Property Name</Label>
                  <Input id="name" name="name" required value={formData.name} onChange={handleChange} placeholder="Sunshine Boys Hostel" />
                </div>

                <div className="space-y-2 col-span-1 md:col-span-2">
                  <Label htmlFor="location">Building Address / Location</Label>
                  <Input id="location" name="location" required value={formData.location} onChange={handleChange} placeholder="123 College Road, City" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pricePerMonth">Monthly Rent (₹)</Label>
                  <Input id="pricePerMonth" name="pricePerMonth" type="number" required value={formData.pricePerMonth} onChange={handleChange} placeholder="6000" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bedsAvailable">Available Beds</Label>
                  <Input id="bedsAvailable" name="bedsAvailable" type="number" required value={formData.bedsAvailable} onChange={handleChange} placeholder="10" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sharingOptions">Sharing Options (comma separated)</Label>
                  <Input id="sharingOptions" name="sharingOptions" required value={formData.sharingOptions} onChange={handleChange} placeholder="1, 2, 3" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="facilities">Facilities (comma separated)</Label>
                  <Input id="facilities" name="facilities" required value={formData.facilities} onChange={handleChange} placeholder="WiFi, AC, Food" />
                </div>

                <div className="space-y-2 col-span-1 md:col-span-2">
                  <Label htmlFor="description">Detailed Description</Label>
                  <textarea 
                    id="description" 
                    name="description" 
                    required 
                    value={formData.description} 
                    onChange={handleChange}
                    className="w-full h-32 rounded-md border border-input bg-background/50 backdrop-blur-sm px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all custom-scrollbar"
                    placeholder="Describe your hostel, rules, meal timings, etc."
                  />
                </div>

                {/* Dummy Upload Zone */}
                <div className="space-y-2 col-span-1 md:col-span-2">
                  <Label>Property Images</Label>
                  <div className="border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-secondary/20 transition-colors">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                      <Upload className="w-6 h-6 text-primary" />
                    </div>
                    <p className="font-medium">Click to upload images</p>
                    <p className="text-sm text-muted-foreground mt-1">SVG, PNG, JPG (Max 5MB)</p>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-border flex justify-end gap-3">
                <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                <Button type="submit" isLoading={loading}>Submit Listing</Button>
              </div>

            </form>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
