import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { useAuth } from '@/context/AuthContext';
import { Hostel, Booking } from '@/types';
import { Loader } from '@/components/ui/Loader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Building2, Users, Receipt, PlusCircle, CheckCircle2, XCircle } from 'lucide-react';
import { AddHostelModal } from '@/components/hostel/AddHostelModal';

const OwnerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [hostels, setHostels] = useState<Hostel[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Fetch Hostels
      const hostelsRef = collection(db, 'hostels');
      const qHostels = query(hostelsRef, where('ownerId', '==', user.uid));
      const hostelsSnap = await getDocs(qHostels);
      const hostelsData = hostelsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Hostel));
      setHostels(hostelsData);

      // Fetch Bookings relative to those hostels
      const bookingsRef = collection(db, 'bookings');
      const qBookings = query(bookingsRef, where('ownerId', '==', user.uid));
      const bookingsSnap = await getDocs(qBookings);
      const bookingsData = bookingsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
      setBookings(bookingsData.sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis()));

    } catch (error) {
      console.error("Error fetching owner data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleBookingUpdate = async (bookingId: string, newStatus: 'CONFIRMED' | 'REJECTED') => {
    try {
      const bookingRef = doc(db, 'bookings', bookingId);
      await updateDoc(bookingRef, { status: newStatus });
      // Refresh data locally instead of full refetch for better UX
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: newStatus } : b));
    } catch (error) {
      console.error("Error updating booking status", error);
    }
  };

  // Stats calculate
  const totalBeds = hostels.reduce((sum, h) => sum + h.bedsAvailable, 0);
  const pendingRequests = bookings.filter(b => b.status === 'PENDING');

  return (
    <div className="container mx-auto py-8 lg:py-12 px-4 max-w-7xl">
      <div className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold mb-2 flex items-center gap-3 text-gradient">
            Owner Dashboard
          </h1>
          <p className="text-muted-foreground text-lg">Manage your properties and tenant requests.</p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)} className="rounded-xl shadow-lg shadow-primary/20 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 whitespace-nowrap">
          <PlusCircle className="mr-2 w-5 h-5" /> Add New Property
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-32"><Loader size="lg" /></div>
      ) : (
        <div className="space-y-12">
          
          {/* Quick Stats */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass rounded-3xl p-6 shadow-sm border border-l-4 border-l-primary flex items-center gap-6 group hover:-translate-y-1 transition-transform">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                <Building2 className="w-7 h-7" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Total Properties</p>
                <h3 className="text-3xl font-bold">{hostels.length}</h3>
              </div>
            </div>

            <div className="glass rounded-3xl p-6 shadow-sm border border-l-4 border-l-purple-500 flex items-center gap-6 group hover:-translate-y-1 transition-transform">
              <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform">
                <Users className="w-7 h-7" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Total Available Beds</p>
                <h3 className="text-3xl font-bold">{totalBeds}</h3>
              </div>
            </div>

            <div className="glass rounded-3xl p-6 shadow-sm border border-l-4 border-l-amber-500 flex items-center gap-6 group hover:-translate-y-1 transition-transform">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-600 group-hover:scale-110 transition-transform">
                <Receipt className="w-7 h-7" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Pending Requests</p>
                <h3 className="text-3xl font-bold">{pendingRequests.length}</h3>
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Properties List */}
            <section className="glass rounded-3xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Your Properties</h3>
              </div>
              
              {hostels.length > 0 ? (
                <div className="space-y-4 max-h-[500px] overflow-y-auto custom-scrollbar pr-2">
                  {hostels.map(hostel => (
                    <div key={hostel.id} className="p-4 rounded-2xl bg-background/50 border border-border flex gap-4 items-center">
                      <div className="w-16 h-16 rounded-xl bg-secondary overflow-hidden shrink-0">
                        {hostel.images?.[0] ? (
                          <img src={hostel.images[0]} alt={hostel.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">📷</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-base truncate">{hostel.name}</h4>
                        <p className="text-sm text-muted-foreground truncate">{hostel.location}</p>
                        <div className="flex gap-2 mt-2">
                           <Badge variant="secondary" className="text-[10px]">{hostel.bedsAvailable} Beds</Badge>
                           <Badge variant="secondary" className="text-[10px]">₹{hostel.pricePerMonth}/mo</Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground mb-4">You haven't listed any properties yet.</p>
                  <Button variant="outline" onClick={() => setIsAddModalOpen(true)}>Add your first hostel</Button>
                </div>
              )}
            </section>

            {/* Bookings List */}
            <section className="glass rounded-3xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Booking Requests</h3>
              </div>
              
              {bookings.length > 0 ? (
                <div className="space-y-4 max-h-[500px] overflow-y-auto custom-scrollbar pr-2">
                  {bookings.map(booking => (
                    <div key={booking.id} className="p-5 rounded-2xl bg-background/50 border border-border">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <Badge variant={booking.status === 'CONFIRMED' ? 'success' : booking.status === 'REJECTED' ? 'destructive' : 'secondary'} className="mb-2">
                            {booking.status}
                          </Badge>
                          <p className="text-xs text-muted-foreground">ID: {booking.id.substring(0,8)}</p>
                        </div>
                        <div className="text-right">
                          <span className="font-bold">₹{booking.tokenAmount}</span>
                          <p className="text-xs text-muted-foreground">Advance Token</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-sm text-foreground bg-secondary/30 p-3 rounded-lg mb-4">
                         <div>Student ID: <span className="font-mono text-xs">{booking.studentId.substring(0,5)}</span></div>
                         <div>Sharing: <b>{booking.sharingType}</b></div>
                      </div>

                      {booking.status === 'PENDING' && (
                        <div className="flex gap-3 mt-4 border-t border-border pt-4">
                          <Button 
                            className="flex-1 bg-green-500 hover:bg-green-600 text-white" 
                            onClick={() => handleBookingUpdate(booking.id, 'CONFIRMED')}
                          >
                            <CheckCircle2 className="w-4 h-4 mr-2" /> Approve
                          </Button>
                          <Button 
                            variant="destructive" 
                            className="flex-1"
                            onClick={() => handleBookingUpdate(booking.id, 'REJECTED')}
                          >
                            <XCircle className="w-4 h-4 mr-2" /> Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No booking requests found.</p>
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* Add Hostel Modal Component */}
      <AddHostelModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onSuccess={fetchData} 
      />
    </div>
  );
};

export default OwnerDashboard;
