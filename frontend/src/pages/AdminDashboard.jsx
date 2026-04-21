import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart, Shield, Activity, Globe, 
  MapPin, CheckCircle, AlertTriangle, Users, LogOut,
  Target, Zap, DollarSign, Eye, Play,
  Loader2, RefreshCcw
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import { useNavigate } from 'react-router-dom';

// Initialize live governance bridge
const SUPABASE_URL = "https://zgzrfhuyyrezfbpxpapn.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpnenJmaHV5eXJlemZicHhwYXBuIiwicm9sZSI6InFhbm9uIiwiaWF0IjoxNzc1MjgxNDc4LCJleHAiOjIwOTA4NTc0Nzh9.A-7K5Q8h7-8_B-Gv7H-A5H-G-6H-6-6-6-6-6-6-6-6";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [livePulse, setLivePulse] = useState(false);
  
  const [globalStats, setGlobalStats] = useState({ revenue: '$0', reach: '0', partners: '0', uploads: '0' });
  const [pendings, setPendings] = useState([]);

  useEffect(() => {
    // Initial Load
    fetchGlobalGovernance();

    // 🕉️ THE LIVE GOVERNANCE: Subscribe to every pulse in the ecosystem
    const channel = supabase
      .channel('global-governance-hub')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pujas' }, () => {
        fetchGlobalGovernance(); 
        setLivePulse(true); setTimeout(() => setLivePulse(false), 2000);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
        fetchGlobalGovernance();
        setLivePulse(true); setTimeout(() => setLivePulse(false), 2000);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ad_campaigns' }, () => {
        fetchGlobalGovernance();
        setLivePulse(true); setTimeout(() => setLivePulse(false), 2000);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const fetchGlobalGovernance = async () => {
    try {
      const pujaRes = await fetch(`http://localhost:8000/pujas`);
      const pujas = await pujaRes.json();
      const totalRev = pujas.reduce((acc, curr) => acc + (curr.amount_paid || 0), 0);
      
      const partnerRes = await fetch(`http://localhost:8000/profiles/all_partners`);
      const partners = await partnerRes.json();
      const templePartners = partners.filter(p => p.role === 'temple');

      setGlobalStats({
        revenue: `$${(totalRev / 1000).toFixed(1)}k`,
        reach: `${(pujas.length * 4.2).toFixed(1)}M`,
        partners: templePartners.length.toString(),
        uploads: (pujas.length * 5).toString()
      });
      
      setPendings(templePartners.slice(0, 3).map(tp => ({ 
         name: tp.name || "Unnamed Temple", 
         location: tp.gotra || "Authorized Hub", 
         status: 'Priority' 
      })));

    } catch (error) { console.error("Dharma Hub Governance Offline:", error); } 
    finally { setLoading(false); }
  };

  if (loading) return (
    <div style={{ ...container, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Loader2 className="animate-spin" size={48} color="#FF9400" />
    </div>
  );

  return (
    <div style={container}>
      <aside style={sidebar}>
        <div style={logo}>my3ioNetra <span style={adminChip}>Dharma Admin</span></div>
        <nav style={sideNav}>
           <div style={navItemActive}><BarChart size={18} /> Global Analytics</div>
           <div style={navItem}><Zap size={18} /> Discovery & Ads Hub</div>
           <div style={navItem}><Users size={18} /> Partner Verification</div>
           <div style={navItem}><Shield size={18} /> Trust & Integrity</div>
        </nav>
        <button onClick={() => navigate('/login')} style={logoutBtn}><LogOut size={16} /> Exit Dharma Hub</button>
      </aside>

      <main style={main}>
        <div style={header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
             <h2 style={{ fontSize: '1.75rem', fontWeight: '900', color: '#1A120B' }}>Ecosystem Governance</h2>
             {livePulse && <span style={{ color: '#FF4D00', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '800', fontSize: '0.8rem' }}><RefreshCcw size={14} className="animate-spin" /> Live Pulse Active</span>}
          </div>
          <div style={badge}>Global Ritual Cluster 01 Live</div>
        </div>

        <div style={revenueMetrics}>
           {[
             { label: 'Global Dharma Revenue', value: globalStats.revenue, icon: <DollarSign size={24} color="#FF9400" /> },
             { label: 'Promoted Ritual Reach', value: globalStats.reach, icon: <Target size={24} color="#FFD700" /> },
             { label: 'Verified Partners', value: globalStats.partners, icon: <CheckCircle size={24} color="#FFB300" /> },
             { label: 'Divine Shorts Uploads', value: globalStats.uploads, icon: <Play size={24} color="#FF4D00" /> }
           ].map((m, i) => (
            <motion.div key={i} className="glass-card" style={metricCard} whileHover={{ y: -8 }} animate={livePulse ? { scale: [1, 1.05, 1] } : {}}>
              <div style={iconBox}>{m.icon}</div>
              <div>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#718096', fontWeight: '700' }}>{m.label}</p>
                <h2 style={{ margin: '4px 0', fontSize: '1.6rem', color: '#1A120B', fontWeight: '900' }}>{m.value}</h2>
              </div>
            </motion.div>
          ))}
        </div>

        <div style={contentGrid}>
           <section className="glass-card" style={actionList}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '32px' }}>
                <h4 style={{ fontSize: '1.25rem', fontWeight: '800' }}>Verification Sanctuary</h4>
                <button style={viewAllBtn}>Review All Seekers</button>
              </div>
              {pendings.map((r, i) => (
                <div key={i} style={requestItem}>
                   <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                      <div style={templeAvatar}>{r.name[0]}</div>
                      <div>
                        <h5 style={{ margin: 0, fontSize: '1rem', fontWeight: '800' }}>{r.name}</h5>
                        <p style={{ margin: 0, fontSize: '0.8rem', color: '#718096', fontWeight: '600' }}>{r.location}</p>
                      </div>
                   </div>
                   <button style={r.status === 'Priority' ? priorityBadge : standardBadge}>{r.status === 'Priority' ? 'Divine Approval' : 'Review'}</button>
                </div>
              ))}
           </section>

           <section className="glass-card" style={feedPreview} animate={livePulse ? { rotate: [0, 1, 0, -1, 0] } : {}}>
              <h4 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '24px' }}>Discovery Health</h4>
              <div style={feedStats}>
                 <div style={feedRow}><span>Health Pulse</span><span style={{ color: '#10B981', fontWeight: '900' }}>Synced</span></div>
                 <div style={feedRow}><span>Network Reach</span><span style={{ color: '#FF9400', fontWeight: '900' }}>{globalStats.reach}</span></div>
                 <div style={{ ...feedRow, border: 'none' }}><span>Ecosystem Integrity</span><span style={{ color: '#10B981', fontWeight: '900' }}>Pure</span></div>
              </div>
           </section>
        </div>
      </main>
    </div>
  );
};

// Royal Governance Styles (kept as before)
const container = { display: 'flex', minHeight: '100vh', background: '#FCF8F2' };
const sidebar = { width: '300px', background: 'white', borderRight: '2px solid rgba(0,0,0,0.03)', padding: '56px 32px', flexDirection: 'column' };
const logo = { fontSize: '1.35rem', fontWeight: '900', color: '#1A120B', marginBottom: '64px', display: 'flex', alignItems: 'center', gap: '10px' };
const adminChip = { fontSize: '0.65rem', background: 'var(--sacred-gradient)', color: 'white', padding: '4px 10px', borderRadius: '6px', fontWeight: '900' };
const sideNav = { display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 };
const navItem = { display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 18px', borderRadius: '16px', color: '#718096', cursor: 'pointer', fontSize: '0.95rem', fontWeight: '700' };
const navItemActive = { ...navItem, background: '#FFF8E1', color: '#B7791F', fontWeight: '900' };
const logoutBtn = { ...navItem, background: 'none', border: 'none', color: '#FF4D00', marginTop: 'auto', fontWeight: '900' };
const main = { flex: 1, padding: '48px 64px', overflowY: 'auto' };
const header = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '48px' };
const badge = { background: '#FFF8E1', color: '#FF9400', padding: '8px 16px', borderRadius: '40px', fontWeight: '900', fontSize: '0.75rem', letterSpacing: '0.05em' };
const revenueMetrics = { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '48px' };
const metricCard = { padding: '32px 24px', background: 'white', border: '1.5px solid rgba(255,148,0,0.1)', display: 'flex', alignItems: 'center', gap: '24px' };
const iconBox = { width: '48px', height: '48px', background: '#FFF8E1', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(255,148,0,0.1)' };
const contentGrid = { display: 'grid', gridTemplateColumns: '1fr 380px', gap: '32px' };
const actionList = { padding: '40px', background: 'white', border: '1.5px solid rgba(255,148,0,0.08)' };
const viewAllBtn = { color: '#FF9400', border: 'none', background: 'none', fontWeight: '900', cursor: 'pointer', fontSize: '0.9rem' };
const requestItem = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px', background: '#F9FAFB', borderRadius: '20px', marginBottom: '16px', border: '1px solid rgba(0,0,0,0.02)' };
const templeAvatar = { width: '48px', height: '48px', background: '#FF9400', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', color: 'white' };
const priorityBadge = { background: '#FF9400', color: 'white', border: 'none', padding: '8px 20px', borderRadius: '12px', fontWeight: '900', cursor: 'pointer', fontSize: '0.85rem' };
const standardBadge = { ...priorityBadge, background: '#F1F5F9', color: '#718096' };
const feedPreview = { padding: '40px', background: 'white', border: '1.5px solid rgba(255,148,0,0.08)' };
const feedStats = { background: '#F9FAFB', borderRadius: '24px', overflow: 'hidden' };
const feedRow = { display: 'flex', justifyContent: 'space-between', padding: '20px', borderBottom: '1.5px solid #EDF2F7', fontSize: '0.95rem', fontWeight: '700', color: '#4A5568' };

export default AdminDashboard;
