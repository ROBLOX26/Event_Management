import React, { useCallback, useEffect, useState } from 'react';
import { api, getStoredAuth, setStoredAuth } from './api';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import EventDiscovery from './components/EventDiscovery';
import UserDashboard from './components/UserDashboard';
import AdminDashboard from './components/AdminDashboard';
import StaffOpsPanel from './components/StaffOpsPanel';

export default function App() {
  const [auth, setAuth] = useState(() => getStoredAuth());
  const [activeTab, setActiveTab] = useState('discover');
  const [showAuthModal, setShowAuthModal] = useState(false);

  const [events, setEvents] = useState([]);
  const [stations, setStations] = useState([]);
  const [myTickets, setMyTickets] = useState([]);
  const [category, setCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [backendError, setBackendError] = useState('');

  const loadPublicData = useCallback(async () => {
    try {
      const [evList, stList] = await Promise.all([
        api.listEvents(category, searchQuery),
        api.getStationsOccupancy()
      ]);
      setEvents(evList);
      setStations(stList);
      setBackendError('');
    } catch (err) {
      setBackendError(
        `Unable to reach Spring Boot API (${err.message}). Start the backend on port 8080.`
      );
    }
  }, [category, searchQuery]);

  const loadMyTickets = useCallback(async () => {
    if (!auth?.token) {
      setMyTickets([]);
      return;
    }
    try {
      const list = await api.myTickets();
      setMyTickets(list);
    } catch {
      // Ignore for staff/admin if no tickets
    }
  }, [auth]);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    loadMyTickets();
  }, [loadMyTickets]);

  const handleAuthSuccess = (data) => {
    setStoredAuth(data);
    setAuth(data);
    if (data.role === 'ROLE_ADMIN') {
      setActiveTab('admin');
    } else if (data.role === 'ROLE_STAFF') {
      setActiveTab('staff');
    } else {
      setActiveTab('discover');
    }
  };

  const handleLogout = () => {
    setStoredAuth(null);
    setAuth(null);
    setMyTickets([]);
    setActiveTab('discover');
  };

  const handleTicketPurchased = () => {
    loadPublicData();
    loadMyTickets();
    setActiveTab('tickets');
  };

  return (
    <div className="pb-5">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        auth={auth}
        onOpenAuth={() => setShowAuthModal(true)}
        onLogout={handleLogout}
      />

      <main className="container mt-4">
        {backendError && (
          <div className="alert alert-warning d-flex justify-content-between align-items-center">
            <span className="small">{backendError}</span>
            <button className="btn btn-sm btn-outline-dark" onClick={loadPublicData}>
              Retry
            </button>
          </div>
        )}

        {activeTab === 'discover' && (
          <EventDiscovery
            events={events}
            category={category}
            setCategory={setCategory}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            auth={auth}
            onRequireAuth={() => setShowAuthModal(true)}
            onTicketPurchased={handleTicketPurchased}
          />
        )}

        {activeTab === 'tickets' && auth && (
          <UserDashboard tickets={myTickets} onRefresh={loadMyTickets} />
        )}

        {activeTab === 'staff' && auth && (
          <StaffOpsPanel stations={stations} onRefresh={loadPublicData} />
        )}

        {activeTab === 'admin' && auth?.role === 'ROLE_ADMIN' && (
          <AdminDashboard events={events} stations={stations} onRefresh={loadPublicData} />
        )}
      </main>

      <AuthModal
        show={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}
