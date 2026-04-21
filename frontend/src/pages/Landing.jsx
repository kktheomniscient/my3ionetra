import React, { Suspense, useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF, Float, PresentationControls } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, Users, Calendar, Shield, 
  MapPin, Gift, Building2, Globe, MessageSquare, Menu, X,
  Play, Heart, Share2, ShoppingBag, Radio, Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';

const HanumanModel = ({ scale = 1.8 }) => {
  try {
    const { scene } = useGLTF('/assets/model/source/model.glb');
    const meshRef = useRef();
    useFrame(() => { if (meshRef.current) meshRef.current.rotation.y += 0.005; });
    return <primitive ref={meshRef} object={scene} scale={scale} position={[0, 0, 0]} />; 
  } catch (error) {
    console.warn('Model failed to load:', error);
    return null;
  }
};

const Landing = () => {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div style={containerStyle}>
      <nav style={navbarStyle}>
        <div style={navBrand}>
          <h1 className="logo-text" style={{ fontSize: '1.8rem', color: '#FF9400', filter: 'drop-shadow(0 2px 4px rgba(255,148,0,0.15))' }}>my3ioNetra</h1>
        </div>
        {!isMobile && (
          <div style={navLinks}>
            <a href="#discovery" style={navLink}>Darshan Feed</a>
            <a href="#features" style={navLink}>Ecosystem</a>
            <a href="#services" style={navLink}>Puja</a>
            <Link to="/user-login" style={navLoginBtn}>Temple Portal</Link>
            <Link to="/admin-login" style={navAdminBtn}>Admin Portal</Link>
            <Link to="/signup" className="glow-btn" style={{ textDecoration: 'none', background: 'var(--sacred-gradient)' }}>Join Sanctuary</Link>
          </div>
        )}
        {isMobile && (
          <button onClick={() => setMobileMenu(!mobileMenu)} style={menuToggle}>
            {mobileMenu ? <X color="#1A120B" /> : <Menu color="#1A120B" />}
          </button>
        )}
      </nav>

      {/* Traditional Stories Ring - Marigold Gradient */}
      <section style={storiesRingContainer}>
         <div style={storiesLabel}><Radio size={12} color="#FF4D00" /> Sacred Presence Now</div>
         <div style={storiesScroll}>
           {[
             { name: 'Kashi', src: 'https://t3.ftcdn.net/jpg/03/10/74/64/360_F_310746463_XFnSSCNtiQmXYEGTjl2at2emzMNXZdZw.jpg' },
             { name: 'Somnath', src: 'https://thumbs.dreamstime.com/b/brihadeeswarar-temple-tower-also-known-as-big-peruvudaiyar-kovil-magnificent-hindu-dedicated-to-lord-shiva-located-320985348.jpg' },
             { name: 'Tirupati', src: 'https://thumbs.dreamstime.com/b/brihadeeswarar-temple-tower-also-known-as-big-peruvudaiyar-kovil-magnificent-hindu-dedicated-to-lord-shiva-located-320985348.jpg' },
             { name: 'Varanasi', src: 'https://thumbs.dreamstime.com/b/brihadeeswarar-temple-tower-also-known-as-big-peruvudaiyar-kovil-magnificent-hindu-dedicated-to-lord-shiva-located-320985348.jpg' },
             { name: 'Rameswaram', src: 'https://t3.ftcdn.net/jpg/03/10/74/64/360_F_310746463_XFnSSCNtiQmXYEGTjl2at2emzMNXZdZw.jpg' }
           ].map((s, i) => (
             <div key={i} style={storyItem}>
                <div style={storyRing}><img src={s.src} style={storyImg} /></div>
                <span style={storyName}>{s.name}</span>
             </div>
           ))}
         </div>
      </section>

      {/* Hero Section - Sacred Aura Theme */}
      <section style={{ ...heroSection, gridTemplateColumns: isMobile ? '1fr' : 'minmax(0, 1fr) minmax(0, 1.2fr)' }}>
        <div style={{ ...heroText, padding: isMobile ? '20px' : '64px' }}>
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
             <span style={heroBadge}><Sparkles size={14} color="#FF9400" /> Authorized Temple Ecosystem</span>
             <h2 style={{ fontSize: isMobile ? '3rem' : '5rem', fontWeight: '800', lineHeight: '1.2', marginTop: '24px' }}>
                Tradition <span style={{ color: '#FF9400' }}>Re-Evolved</span> for the New Yuga.
             </h2>
             <p style={{ fontSize: '1.3rem', color: '#4A5568', margin: '32px 0 40px', lineHeight: '1.7' }}>
                Access direct temple sevas, digital darshans, and authentic spiritual tools curated for the modern seeker.
             </p>
             <button className="glow-btn" style={{ padding: '20px 48px', fontSize: '1.1rem' }}>Get seamless darshan <ArrowRight size={20} /></button>
          </motion.div>
        </div>

        <div style={{ ...hero3D, height: isMobile ? '400px' : '850px', marginTop: isMobile ? '-100px' : '-40px' }}>
          <div style={{ ...sanctumHalo, top: isMobile ? '50px' : '80px', width: isMobile ? '350px' : '650px', height: isMobile ? '350px' : '650px' }}></div>
          <Canvas camera={{ position: [0, 0, 5], fov: isMobile ? 65 : 52 }} style={{ zIndex: 5 }} onCreated={(state) => state.gl.setPixelRatio(Math.min(window.devicePixelRatio, 2))}>
            <ambientLight intensity={1.8} />
            <spotLight position={[10, 10, 10]} intensity={2.5} angle={0.3} penumbra={1} color="#FFF8E1" />
            <Suspense fallback={null}>
              <PresentationControls global snap rotation={[0, 0.4, 0]} polar={[-0.2, 0.3]} speed={1.5}>
                <Float speed={2} rotationIntensity={0.5} floatIntensity={0.8}>
                   <HanumanModel scale={isMobile ? 1.5 : 2.4} />
                </Float>
              </PresentationControls>
              <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.8} />
            </Suspense>
          </Canvas>
          <div style={{ ...modelShadowStyle, top: isMobile ? '340px' : '600px' }}></div>
        </div>
      </section>

      {/* Shoppable Marigold Feed */}
      <section id="discovery" style={{ padding: '100px 40px', background: 'white' }}>
         <div style={{ textAlign: 'center', marginBottom: '64px' }}>
            <h3 style={{ fontSize: '3rem', color: '#1A120B' }}>Sangathan Darshan</h3>
            <p style={{ color: '#718096', fontSize: '1.1rem' }}>Real-time divine experiences from authorized sanctuaries.</p>
         </div>
         <div style={discoveryGrid}>
            {[
              { temple: 'Golden Temple', type: 'Featured', label: 'Morning Maha-Aarti', likes: '1.2k', img: 'https://thumbs.dreamstime.com/b/brihadeeswarar-temple-tower-also-known-as-big-peruvudaiyar-kovil-magnificent-hindu-dedicated-to-lord-shiva-located-320985348.jpg' },
              { temple: 'Kashi Vishwanath', type: 'Sponsored', label: 'Rudra Puja Now', likes: '42k', img: 'https://t3.ftcdn.net/jpg/03/10/74/64/360_F_310746463_XFnSSCNtiQmXYEGTjl2at2emzMNXZdZw.jpg' },
              { temple: 'Rameswaram', type: 'Live Now', label: 'Sacred Snanam', likes: '842', img: 'https://i.pinimg.com/736x/11/e0/32/11e03231b061ab9d0a95aecedd0dd229.jpg' }
            ].map((d, i) => (
              <motion.div key={i} style={discoveryStory} whileHover={{ y: -10 }}>
                 <img src={d.img} style={discoveryImg} />
                 <div style={discoveryOverlay}>
                    <div style={storyHeader}>
                       <span style={d.type === 'Sponsored' ? sponsoredBadge : liveBadge}>{d.type}</span>
                       <span style={{ fontSize: '0.8rem', color: 'white', fontWeight: 'bold' }}>{d.likes} Seekers</span>
                    </div>
                    <div style={storyFooter}>
                       <h4 style={{ margin: '0 0 16px', color: 'white', fontSize: '1.25rem' }}>{d.label} at {d.temple}</h4>
                       <div style={{ display: 'flex', gap: '12px' }}>
                          <button style={shoBtn}><ShoppingBag size={14} /> Book Seva</button>
                          <button style={shareBtn}><Share2 size={18} /></button>
                       </div>
                    </div>
                 </div>
              </motion.div>
            ))}
         </div>
      </section>

      <footer style={{ padding: '80px 40px', background: '#FCF8F2', borderTop: '2px solid rgba(255,148,0,0.1)' }}>
        <h1 className="logo-text" style={{ fontSize: '2rem', color: '#FF9400', marginBottom: '24px' }}>my3ioNetra</h1>
        <p style={{ color: '#4A5568', maxWidth: '400px', lineHeight: '1.7' }}>
           Leading the digital spiritual renaissance. Connecting the soul to the sanctuary through authorized technology.
        </p>
        <div style={{ marginTop: '40px', display: 'flex', gap: '24px', color: '#718096', fontSize: '0.9rem' }}>
           <span>© 2026 my3ioNetra</span>
           <span>Privacy Sanctuary</span>
           <span>Terms of Tradition</span>
        </div>
      </footer>
    </div>
  );
};

// Immersive Traditional Styles
const containerStyle = { background: '#FCF8F2', minHeight: '100vh', color: '#1A120B' };
const navbarStyle = { padding: '24px 80px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, background: 'rgba(252, 248, 242, 0.95)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(0,0,0,0.05)', zIndex: 1000 };
const navBrand = { fontWeight: '800' };
const navLinks = { display: 'flex', gap: '48px', alignItems: 'center' };
const navLink = { color: '#1A120B', textDecoration: 'none', fontWeight: '700', fontSize: '1rem' };
const navLoginBtn = { color: '#FF9400', textDecoration: 'none', fontWeight: '800', fontSize: '1rem' };
const navAdminBtn = { color: '#FF4D00', textDecoration: 'none', fontWeight: '800', fontSize: '1rem' };

const storiesRingContainer = { padding: '32px 80px', background: 'white' };
const storiesLabel = { fontSize: '0.75rem', fontWeight: '800', color: '#718096', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', letterSpacing: '0.05em' };
const storiesScroll = { display: 'flex', gap: '28px', overflowX: 'auto', paddingBottom: '10px' };
const storyItem = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', cursor: 'pointer' };
const storyRing = { width: '82px', height: '82px', borderRadius: '50%', padding: '3px', background: 'linear-gradient(45deg, #FF9400, #FFD700, #FFB300)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(255, 148, 0, 0.2)' };
const storyImg = { width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '3px solid white' };
const storyName = { fontSize: '0.85rem', fontWeight: '700', color: '#1A120B' };

const heroSection = { display: 'grid', alignItems: 'flex-start', minHeight: '70vh' };
const heroBadge = { background: 'white', padding: '10px 20px', borderRadius: '40px', fontSize: '0.85rem', fontWeight: '800', color: '#FF9400', boxShadow: '0 4px 15px rgba(0,0,0,0.03)', display: 'inline-flex', alignItems: 'center', gap: '10px' };
const heroText = { maxWidth: '800px', paddingTop: '80px' };
const hero3D = { width: '100%', position: 'relative', display: 'flex', alignItems: 'flex-start', justifyContent: 'center' };
const sanctumHalo = { position: 'absolute', background: 'radial-gradient(circle, rgba(255, 148, 0, 0.2) 0%, rgba(255, 215, 0, 0.05) 45%, transparent 70%)', borderRadius: '50%', zIndex: 1, filter: 'blur(40px)' };
const modelShadowStyle = { position: 'absolute', left: '50%', transform: 'translateX(-50%) scaleY(0.12)', width: '400px', height: '120px', background: 'radial-gradient(circle, rgba(26, 18, 11, 0.12) 0%, transparent 70%)', zIndex: 0, opacity: 0.6 };

const discoveryGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '32px' };
const discoveryStory = { height: '540px', borderRadius: '32px', overflow: 'hidden', position: 'relative', cursor: 'pointer', boxShadow: '0 20px 40px rgba(0,0,0,0.08)' };
const discoveryImg = { width: '100%', height: '100%', objectFit: 'cover' };
const discoveryOverlay = { position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(26, 18, 11, 0.9) 0%, rgba(26, 18, 11, 0.3) 50%, transparent 100%)', padding: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' };
const storyHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center' };
const storyFooter = { display: 'flex', flexDirection: 'column' };
const sponsoredBadge = { background: '#FF9400', color: 'white', padding: '6px 14px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: '900', letterSpacing: '0.05em' };
const liveBadge = { background: '#FF4D00', color: 'white', padding: '6px 14px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: '900', letterSpacing: '0.05em' };
const shoBtn = { flex: 1, background: '#FF9400', color: 'white', border: 'none', padding: '16px', borderRadius: '16px', fontWeight: '900', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', cursor: 'pointer' };
const shareBtn = { background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', width: '56px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' };

const menuToggle = { background: 'none', border: 'none', cursor: 'pointer', padding: '8px' };

export default Landing;
