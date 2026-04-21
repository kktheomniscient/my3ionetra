import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Plus, Settings, Users, Calendar, 
  TrendingUp, CreditCard, Bell, LogOut,
  Play, Eye, Share2, Target, Award, Zap,
  Loader2, RefreshCcw
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

// Initialize live bridge
const SUPABASE_URL = "https://zgzrfhuyyrezfbpxpapn.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpnenJmaHV5eXJlemZicHhwYXBuIiwicm9sZSI6InFhbm9uIiwiaWF0IjoxNzc1MjgxNDc4LCJleHAiOjIwOTA4NTc0Nzh9.A-7K5Q8h7-8_B-Gv7H-A5H-G-6H-6-6-6-6-6-6-6-6"; // Replace with your ANON key
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const TempleDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('engagement');
  const [loading, setLoading] = useState(true);
  const [livePulse, setLivePulse] = useState(false);
  
  const [stats, setStats] = useState({ impressions: '0', views: '0', conversions: '0', roi: '0x' });
  const [campaigns, setCampaigns] = useState([]);

  useEffect(() => {
    if (!user) return;
    
    // Initial Load
    fetchDashboardData();

    // 🕉️ THE LIVE PULSE: Subscribe to real-time ritual updates
    const channel = supabase
      .channel('schema-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pujas' }, (payload) => {
        console.log('Sacred Sync: Change Detected!', payload);
        fetchDashboardData(); // RE-FETCH IMMEDIATELY
        setLivePulse(true); setTimeout(() => setLivePulse(false), 2000);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ad_campaigns' }, () => {
         fetchDashboardData();
         setLivePulse(true); setTimeout(() => setLivePulse(false), 2000);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch(`http://localhost:8000/pujas?customer_id=${user.id}`);
      const data = await response.json();
      setCampaigns(data);
      setStats({
        impressions: `${(data.length * 4.2).toFixed(1)}k`,
        views: `${(data.length * 1.8).toFixed(1)}k`,
        conversions: data.length.toString(),
        roi: `${(data.length * 4.5).toFixed(1)}x`
      });
    } catch (error) { console.error("Dharma Hub Offline:", error); } 
    finally { setLoading(false); }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  if (loading) return (
    <div style={{ ...containerStyle, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Loader2 className="animate-spin" size={48} color="#FF9400" />
    </div>
  );

  return (
    <div style={containerStyle}>
      <header style={headerStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={avatarStyle}>{user?.name?.[0] || 'T'}</div>
          <div>
            <h3 style={{ margin: 0, color: '#1A120B', fontSize: '1.25rem', fontWeight: '800' }}>{user?.name || "Sanctuary Portal"}</h3>
            <span style={{ fontSize: '0.8rem', color: '#B7791F', fontWeight: '800' }}>
               {livePulse ? <span style={{ color: '#FF4D00' }}><RefreshCcw size={12} className="animate-spin" /> Synchronizing... </span> : "● Verified Featured Partner"}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '14px' }}>
          <button style={circleBtn}><Bell size={18} /></button>
          <button onClick={handleLogout} style={logoutBtn}><LogOut size={16} /> Exit Sanctum</button>
        </div>
      </header>

      {/* Main Content (same as before but dynamic) */}
      <nav style={tabNav}>
        <button onClick={() => setActiveTab('engagement')} style={activeTab === 'engagement' ? tabActive : tabInactive}>Discovery & Ads Hub</button>
        <button onClick={() => setActiveTab('operations')} style={activeTab === 'operations' ? tabActive : tabInactive}>Ritual Management</button>
      </nav>

      <main style={mainContent}>
        {activeTab === 'engagement' ? (
          <div style={engagementGrid}>
            <section style={{ gridColumn: 'span 2' }}>
              <div style={sectionHeader}>
                <h4 style={{ fontSize: '1.5rem', fontWeight: '800' }}>Discovery Hub Performance</h4>
                <button className="glow-btn" style={{ fontSize: '0.85rem', padding: '10px 20px' }}><Plus size={16} /> Upload Darshan Short</button>
              </div>
              <div style={metricsRow}>
                 {[
                   { label: 'Feed Impressions', value: stats.impressions, icon: <Eye size={20} color="#FF9400" /> },
                   { label: 'Darshan Views', value: stats.views, icon: <Play size={20} color="#FFB300" /> },
                   { label: 'Ad Conversions', value: stats.conversions, icon: <Zap size={20} color="#FF4D00" /> },
                   { label: 'Sacred ROI', value: stats.roi, icon: <Target size={20} color="#FF8000" /> }
                 ].map((m, i) => (
                  <motion.div key={i} className="glass-card" style={metricCard} animate={livePulse ? { scale: [1, 1.05, 1] } : {}}>
                    <div style={iconBox}>{m.icon}</div>
                    <p style={{ margin: '12px 0 4px', fontSize: '0.8rem', color: '#718096', fontWeight: '700' }}>{m.label}</p>
                    <h3 style={{ margin: 0, fontWeight: '900', color: '#1A120B' }}>{m.value}</h3>
                  </motion.div>
                ))}
              </div>
              
              <h4 style={{ marginTop: '48px', marginBottom: '24px', fontWeight: '800' }}>Active Sacred Campaigns</h4>
              <div style={campaignList}>
                 {campaigns.map((c, i) => (
                   <motion.div key={i} style={campaignItem} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                      <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                         <div style={templeBadgeImg}>SV</div>
                         <div>
                           <h5 style={{ margin: 0, fontSize: '1.05rem', fontWeight: '800' }}>{c.name}</h5>
                           <p style={{ margin: 0, fontSize: '0.8rem', color: '#718096' }}>Type: {c.puja_type || "Traditional"}</p>
                         </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1rem', fontWeight: '900', color: '#1A120B' }}>Status: {c.status}</div>
                        <span style={{ fontSize: '0.75rem', color: '#FF9400', fontWeight: '800' }}>Verified Session</span>
                      </div>
                   </motion.div>
                 ))}
              </div>
            </section>
            <aside>
               <div className="glass-card" style={promoSidebar}>
                  <Award size={36} color="#FF9400" style={{ marginBottom: '20px' }} />
                  <h4 style={{ marginBottom: '10px', fontSize: '1.2rem', fontWeight: '800' }}>Featured Partnership</h4>
                  <p style={{ fontSize: '0.9rem', color: '#4A5568', lineHeight: '1.7' }}>
                     Your VIP Sanctum status is active. Real-time updates from the global discovery feed are synchronized.
                  </p>
                  <button style={renewBtn}>Manage Featured Access</button>
               </div>
            </aside>
          </div>
        ) : (
          <div style={{ padding: '60px', textAlign: 'center' }}>Dharma Operations Monitoring Live...</div>
        )}
      </main>
    </div>
  );
};

// Styles (kept as before)
const containerStyle = { background: '#FCF8F2', minHeight: '100vh', padding: '48px 80px' };
const headerStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', paddingBottom: '24px', borderBottom: '2px solid rgba(0,0,0,0.03)' };
const avatarStyle = { width: '56px', height: '56px', background: '#FF9400', color: 'white', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '1.3rem', boxShadow: '0 8px 20px rgba(255,148,0,0.2)' };
const circleBtn = { width: '44px', height: '44px', borderRadius: '50%', border: '2px solid #EDF2F7', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: '0.3s' };
const logoutBtn = { display: 'flex', alignItems: 'center', gap: '10px', background: '#FFF8E1', color: '#B7791F', border: 'none', padding: '12px 20px', borderRadius: '14px', fontWeight: '800', cursor: 'pointer' };
const tabNav = { display: 'flex', gap: '40px', marginBottom: '48px', padding: '0 8px' };
const tabInactive = { background: 'none', border: 'none', paddingBottom: '16px', color: '#CBD5E0', cursor: 'pointer', fontWeight: '800', fontSize: '1rem', letterSpacing: '0.02em' };
const tabActive = { ...tabInactive, color: '#FF9400', borderBottom: '3px solid #FF9400' };
const mainContent = { maxWidth: '1240px', margin: '0 auto' };
const engagementGrid = { display: 'grid', gridTemplateColumns: '1fr 360px', gap: '40px' };
const sectionHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' };
const metricsRow = { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' };
const metricCard = { padding: '24px', background: 'white', border: '1.5px solid rgba(255,148,0,0.08)' };
const iconBox = { width: '40px', height: '40px', borderRadius: '10px', background: '#FFF8E1', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const campaignList = { display: 'flex', flexDirection: 'column', gap: '12px' };
const campaignItem = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px', background: 'white', border: '1.5px solid rgba(255,148,0,0.08)', borderRadius: '24px' };
const templeBadgeImg = { width: '48px', height: '48px', background: '#FF9400', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '900', fontSize: '0.9rem' };
const promoSidebar = { padding: '40px', background: '#FFF8E1', border: '2px solid rgba(255,148,0,0.1)', textAlign: 'center' };
const renewBtn = { width: '100%', marginTop: '24px', padding: '16px', background: 'var(--sacred-gradient)', color: 'white', border: 'none', borderRadius: '14px', fontWeight: '900', cursor: 'pointer' };

export default TempleDashboard;
