import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, Mail, Lock, Building2, 
  ArrowRight, ShieldCheck, CheckCircle2 
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Signup = () => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'temple',
    password: ''
  });
  
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await signup(formData);
      if (res.success) {
        alert("Sanctuary Access Granted. Please log in with your new credentials.");
        navigate('/login');
      } else {
        alert(res.message);
      }
    } catch (err) {
      console.error(err);
      alert("Network disruption. Sanctuary Hub offline.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div style={containerStyle}>
      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="glass-card" style={signupCardStyle}>
        <div style={headerStyle}>
          <div style={logoWrapper}>
            <ShieldCheck size={36} color="#FF9400" />
          </div>
          <h2 style={{ fontSize: '2rem', margin: '20px 0 8px', color: '#1A120B', fontWeight: '800' }}>Join the Sanctuary</h2>
          <p style={{ color: '#718096', fontSize: '0.95rem', fontWeight: '500' }}>Scale your spiritual impact through my3ioNetra.</p>
        </div>

        <form onSubmit={handleSignup} style={formStyle}>
          <div style={inputGroup}>
            <User size={18} style={iconStyle} />
            <input name="name" type="text" placeholder="Authorized Name" required style={inputStyle} value={formData.name} onChange={handleChange} />
          </div>

          <div style={inputGroup}>
            <Mail size={18} style={iconStyle} />
            <input name="email" type="email" placeholder="Temple Email" required style={inputStyle} value={formData.email} onChange={handleChange} />
          </div>

          <div style={inputGroup}>
            <Building2 size={18} style={iconStyle} />
            <select name="role" style={selectStyle} required value={formData.role} onChange={handleChange}>
              <option value="temple">Private Ashram / Temple</option>
              <option value="admin">Dharma Administrator</option>
              <option value="individual">Sanctified Partner</option>
            </select>
          </div>

          <div style={inputGroup}>
            <Lock size={18} style={iconStyle} />
            <input name="password" type="password" placeholder="Create Access Cipher" required style={inputStyle} value={formData.password} onChange={handleChange} />
          </div>

          <div style={trustTag}>
            <CheckCircle2 size={14} color="#FF9400" />
            <span>End-to-End Sacred Data Encryption</span>
          </div>

          <button type="submit" className="glow-btn" style={submitBtnStyle} disabled={loading}>
            {loading ? 'Generating Dharma Entry...' : 'Apply for Access'}
            <ArrowRight size={20} />
          </button>
        </form>

        <div style={footerTextStyle}>
          Already verified? <Link to="/login" style={{ color: '#FF9400', fontWeight: '900', textDecoration: 'none' }}>Login Here</Link>
        </div>
      </motion.div>
    </div>
  );
};

// Styles (same as before)
const containerStyle = { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FCF8F2', padding: '24px' };
const signupCardStyle = { width: '100%', maxWidth: '520px', padding: '56px 48px', background: '#ffffff', border: '2px solid rgba(255,148,0,0.1)', boxShadow: '0 20px 40px rgba(0,0,0,0.05)' };
const headerStyle = { textAlign: 'center', marginBottom: '32px' };
const logoWrapper = { width: '72px', height: '72px', background: '#FFF8E1', borderRadius: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', boxShadow: '0 8px 20px rgba(255, 148, 0, 0.1)' };
const formStyle = { display: 'flex', flexDirection: 'column', gap: '22px' };
const inputGroup = { position: 'relative' };
const iconStyle = { position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#CBD5E0' };
const inputStyle = { width: '100%', padding: '18px 20px 18px 52px', borderRadius: '16px', border: '2px solid #EDF2F7', background: '#FFFFFF', fontSize: '1rem', color: '#1A120B', outline: 'none' };
const selectStyle = { ...inputStyle, appearance: 'none', color: '#718096' };
const trustTag = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#FF9400', fontSize: '0.8rem', fontWeight: '700', marginTop: '4px' };
const submitBtnStyle = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', width: '100%', padding: '18px', marginTop: '8px', background: 'var(--sacred-gradient)', color: 'white', border: 'none', borderRadius: '16px', fontWeight: '900', fontSize: '1.1rem', cursor: 'pointer' };
const footerTextStyle = { marginTop: '40px', textAlign: 'center', color: '#718096', fontSize: '0.95rem' };

export default Signup;
