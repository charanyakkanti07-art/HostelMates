import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Layout
import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';
import ProtectedRoute from '@/components/common/ProtectedRoute';

// Pages
import Home from '@/pages/Home';
import Search from '@/pages/Search';
import HostelDetail from '@/pages/HostelDetail';
import StudentDashboard from '@/pages/StudentDashboard';
import OwnerDashboard from '@/pages/OwnerDashboard';
import Login from '@/pages/Login';
import Signup from '@/pages/Signup';
import Chat from '@/pages/Chat';
import Wishlist from '@/pages/Wishlist';

const App: React.FC = () => {
  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-transparent">
        <Navbar />
        {/* Main content wrapper with top padding to account for fixed navbar */}
        <main className="flex-grow pt-16">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/hostel/:id" element={<HostelDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Student Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
              <Route path="/student-dashboard" element={<StudentDashboard />} />
              <Route path="/wishlist" element={<Wishlist />} />
            </Route>

            {/* Owner Protected Routes */}
            <Route element={<ProtectedRoute allowedRoles={['OWNER']} />}>
              <Route path="/owner-dashboard" element={<OwnerDashboard />} />
            </Route>

            {/* Shared Protected Routes (Both Student and Owner) */}
            <Route element={<ProtectedRoute />}>
              <Route path="/chat" element={<Chat />} />
            </Route>
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
};

export default App;
