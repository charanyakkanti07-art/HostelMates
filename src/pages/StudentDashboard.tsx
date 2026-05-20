import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/config/firebase';
import { useAuth } from '@/context/AuthContext';
import { Hostel, Booking } from '@/types';
import { HostelCard } from '@/components/hostel/HostelCard';
import { Loader } from '@/components/ui/Loader';
import { Badge } from '@/components/ui/Badge';
import { LayoutDashboard, Clock, History, CheckCircle2, XCircle, Heart } from 'lucide-react';

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<(Booking & { hostelName?: string })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudentData = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const bookingsRef = collection(db, 'bookings');
        const q = query(bookingsRef, where('studentId', '==', user.uid));
        const snapshot = await getDocs(q);
        
        const bookingsData = [];
        for (const docSnap of snapshot.docs) {
          const booking = { id: docSnap.id, ...docSnap.data() } as Booking;
          // Ideally fetch hostel names, but skipping for demo simplicity unless joined
          bookingsData.push(booking);
        }
        
        setBookings(bookingsData.sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis()));
      } catch (error) {
        console.error("Error fetching student dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, [user]);

  const StatusIcon = ({ status }: { status: string }) => {
    switch(status) {
      case 'CONFIRMED': return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'REJECTED': return <XCircle className="w-5 h-5 text-destructive" />;
      default: return <Clock className="w-5 h-5 text-yellow-500" />;
    }
  };

  return (
    <div className="container mx-auto py-8 lg:py-12 px-4 max-w-7xl">
      <div className="mb-10 flex items-center justify-between">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold mb-2 flex items-center gap-3">
            <LayoutDashboard className="w-8 h-8 text-primary" /> Dashboard
          </h1>
          <p className="text-muted-foreground text-lg">Welcome back, {user?.name.split(' ')[0]}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Stats & Actions */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass rounded-3xl p-6 shadow-sm">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <History className="w-5 h-5 text-primary" /> Booking Summary
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 rounded-xl bg-background/50">
                <span className="text-muted-foreground">Total Requests</span>
                <span className="font-bold text-lg">{bookings.length}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-background/50 border border-green-500/20">
                <span className="text-green-600 dark:text-green-400 font-medium">Confirmed</span>
                <span className="font-bold text-lg">{bookings.filter(b => b.status === 'CONFIRMED').length}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-background/50 border border-yellow-500/20">
                <span className="text-yellow-600 dark:text-yellow-400 font-medium">Pending</span>
                <span className="font-bold text-lg">{bookings.filter(b => b.status === 'PENDING').length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Bookings List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass rounded-3xl p-6 shadow-sm min-h-[400px]">
            <h3 className="text-xl font-bold mb-6">Recent Booking Requests</h3>
            
            {loading ? (
              <div className="flex justify-center py-20">
                <Loader />
              </div>
            ) : bookings.length > 0 ? (
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <div key={booking.id} className="p-4 rounded-2xl bg-background/40 hover:bg-background/80 transition-colors border border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-lg">Hostel ID: {booking.hostelId.substring(0,6)}...</span>
                        <Badge variant={booking.status === 'CONFIRMED' ? 'success' : booking.status === 'REJECTED' ? 'destructive' : 'secondary'}>
                          {booking.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground flex items-center gap-4">
                        <span>{booking.sharingType}</span>
                        <span>Token: ₹{booking.tokenAmount}</span>
                        <span>{booking.createdAt?.toDate().toLocaleDateString() || 'Recently'}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusIcon status={booking.status} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                  <History className="w-8 h-8" />
                </div>
                <h4 className="text-lg font-bold mb-2">No bookings yet</h4>
                <p className="text-muted-foreground">When you request to book a hostel, it will appear here.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
