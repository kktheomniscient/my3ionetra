import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

const NotFound = () => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-gradient)', color: 'white', textAlign: 'center', padding: '24px' }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <h1 style={{ fontSize: '8rem', margin: 0, opacity: 0.2 }}>404</h1>
        <h2 style={{ fontSize: '2rem', marginTop: '-40px' }}>Lost in the Digital Temple?</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>The page you are looking for doesn't exist or has been moved.</p>
        <Link to="/login" style={{ textDecoration: 'none' }}>
           <button className="glow-btn" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
             <Home size={18} /> Back to Sanctuary
           </button>
        </Link>
      </motion.div>
    </div>
  );
};

export default NotFound;
