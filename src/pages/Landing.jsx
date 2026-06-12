import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function Landing({ onGetStarted }) {
  const heroCanvasRef = useRef(null);
  const sportsCanvasRef = useRef(null);

  useEffect(() => {
    // Hero Three.js scene
    if (heroCanvasRef.current) {
      const canvas = heroCanvasRef.current;
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(55, canvas.clientWidth / canvas.clientHeight, 0.1, 200);
      camera.position.set(0, 0, 22);

      // Lights
      scene.add(new THREE.AmbientLight(0xffffff, 0.5));
      const l1 = new THREE.DirectionalLight(0xFF5C2A, 1.8); l1.position.set(6, 8, 8); scene.add(l1);
      const l2 = new THREE.DirectionalLight(0x1A73E8, 1.0); l2.position.set(-8, -4, 6); scene.add(l2);
      const l3 = new THREE.DirectionalLight(0x00C98D, 0.7); l3.position.set(0, -8, 10); scene.add(l3);
      const l4 = new THREE.PointLight(0xFF8C00, 2.0, 30); l4.position.set(0, 0, 8); scene.add(l4);

      // Floating geometry shapes
      const shapeData = [
        { g: new THREE.IcosahedronGeometry(1.2, 1), c: 0xFF5C2A, p: [-8, 3.5, -4], s: .0035 },
        { g: new THREE.OctahedronGeometry(1.0, 0), c: 0x1A73E8, p: [8, 2.5, -5], s: .005 },
        { g: new THREE.TetrahedronGeometry(1.1, 0), c: 0x00C98D, p: [5, -3.5, -2], s: .0045 },
        { g: new THREE.DodecahedronGeometry(0.9, 0), c: 0x7C3AED, p: [-6, -3, -3], s: .003 },
        { g: new THREE.IcosahedronGeometry(0.75, 0), c: 0xFF8C00, p: [0, 6, -6], s: .006 },
        { g: new THREE.OctahedronGeometry(0.65, 0), c: 0xF43F5E, p: [-3, -5.5, -4], s: .0055 },
        { g: new THREE.TetrahedronGeometry(0.7, 0), c: 0x1A73E8, p: [10, -1.5, -6], s: .004 },
        { g: new THREE.IcosahedronGeometry(0.55, 0), c: 0x00C98D, p: [3, 7.5, -7], s: .007 },
        { g: new THREE.DodecahedronGeometry(1.4, 0), c: 0x7C3AED, p: [-4, 7.5, -10], s: .002 },
        { g: new THREE.OctahedronGeometry(0.85, 0), c: 0xFF5C2A, p: [-10, 0.5, -7], s: .006 },
      ];

      const meshes = shapeData.map(d => {
        const mat = new THREE.MeshPhongMaterial({ color: d.c, shininess: 80, flatShading: true, transparent: true, opacity: 0.68 });
        const m = new THREE.Mesh(d.g, mat);
        m.position.set(...d.p);
        m.userData = { speed: d.s, offset: Math.random() * Math.PI * 2 };
        scene.add(m);
        return m;
      });

      // Glowing torus rings
      const torusData = [
        { r: 4.0, t: .05, c: 0xFF5C2A, rx: 1.2, ry: .3, speed: .0012 },
        { r: 6.5, t: .04, c: 0x1A73E8, rx: .5, ry: .8, speed: .0008 },
        { r: 8.5, t: .03, c: 0x00C98D, rx: .8, ry: 1.1, speed: .0006 },
      ];
      const rings = torusData.map(d => {
        const g = new THREE.TorusGeometry(d.r, d.t, 8, 80);
        const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: d.c, transparent: true, opacity: 0.14 }));
        m.rotation.x = d.rx; m.rotation.y = d.ry;
        m.userData = { speed: d.speed };
        scene.add(m);
        return m;
      });

      // Particles
      const pGeo = new THREE.BufferGeometry();
      const pN = 200, pPos = new Float32Array(pN * 3), pCol = new Float32Array(pN * 3);
      const palette = [[1, .36, .16], [.1, .45, .91], [0, .79, .55], [.48, .23, .93]];
      for (let i = 0; i < pN; i++) {
        pPos[i * 3] = (Math.random() - .5) * 48;
        pPos[i * 3 + 1] = (Math.random() - .5) * 36;
        pPos[i * 3 + 2] = (Math.random() - .5) * 24 - 8;
        const cl = palette[Math.floor(Math.random() * palette.length)];
        pCol[i * 3] = cl[0]; pCol[i * 3 + 1] = cl[1]; pCol[i * 3 + 2] = cl[2];
      }
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
      scene.add(new THREE.Points(pGeo, new THREE.PointsMaterial({ size: .07, vertexColors: true, transparent: true, opacity: .55 })));

      let mouseX = 0, mouseY = 0;
      const handleMouseMove = (e) => {
        mouseX = (e.clientX / window.innerWidth - .5) * 2;
        mouseY = (e.clientY / window.innerHeight - .5) * 2;
      };
      window.addEventListener('mousemove', handleMouseMove);

      const handleResize = () => {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      handleResize();
      window.addEventListener('resize', handleResize);

      let t = 0;
      const animate = () => {
        requestAnimationFrame(animate);
        t += .016;
        meshes.forEach(m => {
          m.rotation.x += m.userData.speed;
          m.rotation.y += m.userData.speed * 1.4;
          m.position.y += Math.sin(t + m.userData.offset) * .003;
        });
        rings.forEach(r => { r.rotation.z += r.userData.speed; });
        l4.position.x = Math.sin(t * .6) * 5;
        l4.position.y = Math.cos(t * .4) * 3;
        camera.position.x += (mouseX * 2 - camera.position.x) * .04;
        camera.position.y += (-mouseY * 1.2 - camera.position.y) * .04;
        camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
      };
      animate();

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('resize', handleResize);
      };
    }
  }, []);

  useEffect(() => {
    // Sports section Three.js scene
    if (sportsCanvasRef.current) {
      const canvas = sportsCanvasRef.current;
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, .1, 100);
      camera.position.z = 14;

      scene.add(new THREE.AmbientLight(0xffffff, .4));
      const pl = new THREE.PointLight(0xFF5C2A, 3, 40); pl.position.set(0, 0, 8); scene.add(pl);

      const orbData = [
        { c: 0xFF5C2A, p: [-8, 2, -3], r: .6 },
        { c: 0x1A73E8, p: [8, -1, -4], r: .5 },
        { c: 0x00C98D, p: [0, 4, -5], r: .7 },
        { c: 0x7C3AED, p: [-5, -3, -2], r: .45 },
        { c: 0xFF8C00, p: [5, 3, -3], r: .55 },
        { c: 0xF43F5E, p: [-3, -4, -4], r: .4 },
        { c: 0x0F766E, p: [3, -5, -3], r: .5 },
      ];
      const orbs = orbData.map(d => {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(d.r, 16, 16),
          new THREE.MeshPhongMaterial({ color: d.c, transparent: true, opacity: .35, shininess: 120 })
        );
        m.position.set(...d.p);
        m.userData = { offset: Math.random() * Math.PI * 2 };
        scene.add(m);
        return m;
      });

      const ringGeo = new THREE.TorusGeometry(5, .03, 8, 100);
      const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xFF5C2A, transparent: true, opacity: .08 }));
      ring.rotation.x = .5;
      scene.add(ring);

      const handleResize = () => {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      handleResize();
      window.addEventListener('resize', handleResize);

      let t = 0;
      const animate = () => {
        requestAnimationFrame(animate);
        t += .012;
        orbs.forEach(o => { o.position.y += Math.sin(t + o.userData.offset) * .004; o.rotation.y += .008; });
        ring.rotation.z += .002;
        pl.position.x = Math.sin(t) * 6;
        pl.position.y = Math.cos(t * .7) * 4;
        renderer.render(scene, camera);
      };
      animate();

      return () => {
        window.removeEventListener('resize', handleResize);
      };
    }
  }, []);

  useEffect(() => {
    // Scroll reveal effect
    const revealEls = document.querySelectorAll('.reveal');
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.1 });
    revealEls.forEach(el => revealObs.observe(el));

    return () => revealObs.disconnect();
  }, []);

  useEffect(() => {
    // Navbar scroll effect
    const navbar = document.getElementById('navbar');
    const handleScroll = () => {
      navbar?.classList.toggle('scrolled', window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* NAV */}
      <nav id="navbar" className="landing-nav">
        <a href="#" className="nav-logo">
          <div className="logo-mark">
            <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" /></svg>
          </div>
          Sportrack
        </a>
        <ul className="nav-links">
          <li><a href="#features">Features</a></li>
          <li><a href="#dashboard">Dashboard</a></li>
          <li><a href="#how">How it works</a></li>
          <li><a href="#sports">Sports</a></li>
          <li><a href="#testimonials">Reviews</a></li>
        </ul>
        <div className="nav-cta">
          <a href="#" className="btn-nav-login">Log in</a>
          <button onClick={onGetStarted} className="btn-nav-signup">Sign up free</button>
        </div>
      </nav>

      {/* HERO */}
      <section id="hero" className="hero-section">
        <canvas id="hero-canvas" ref={heroCanvasRef}></canvas>
        <div className="hero-inner">
          {/* <div className="hero-badge"><div className="badge-dot"></div>Built for coaches, trusted by 12,000+ teams 🏆</div> */}
          <h1 className="hero-title">Attendance that<br />trains like a <span className="accent">champion.</span></h1>
          <p className="hero-sub">Mark attendance in seconds. Spot patterns before they become problems. Keep every player accountable, every session.</p>
          <div className="hero-btns">
            <button onClick={onGetStarted} className="btn-primary">Start for free →</button>
            <a href="#dashboard" className="btn-outline">See the dashboard</a>
          </div>
          <div className="hero-stats">
            <div className="stat"><div className="stat-num">12K<em>+</em></div><div className="stat-label">Active teams</div></div>
            <div className="stat"><div className="stat-num">98<em>%</em></div><div className="stat-label">Accuracy rate</div></div>
            <div className="stat"><div className="stat-num">5M<em>+</em></div><div className="stat-label">Records logged</div></div>
            <div className="stat"><div className="stat-num">4.9<em>★</em></div><div className="stat-label">Coach rating</div></div>
          </div>
        </div>
      </section>

      {/* BELT */}
      <div id="belt" className="belt-section">
        <div className="belt-track">
          <span className="belt-item"><span className="belt-dot"></span>Attendance Tracking</span>
          <span className="belt-item"><span className="belt-dot"></span>Roster Management</span>
          <span className="belt-item"><span className="belt-dot"></span>AI Insights</span>
          <span className="belt-item"><span className="belt-dot"></span>Real-Time Dashboard</span>
          <span className="belt-item"><span className="belt-dot"></span>Smart Alerts</span>
          <span className="belt-item"><span className="belt-dot"></span>Export Reports</span>
          <span className="belt-item"><span className="belt-dot"></span>Multi-Sport Support</span>
          <span className="belt-item"><span className="belt-dot"></span>Student Portals</span>
          <span className="belt-item"><span className="belt-dot"></span>Attendance Tracking</span>
          <span className="belt-item"><span className="belt-dot"></span>Roster Management</span>
          <span className="belt-item"><span className="belt-dot"></span>AI Insights</span>
          <span className="belt-item"><span className="belt-dot"></span>Real-Time Dashboard</span>
          <span className="belt-item"><span className="belt-dot"></span>Smart Alerts</span>
          <span className="belt-item"><span className="belt-dot"></span>Export Reports</span>
          <span className="belt-item"><span className="belt-dot"></span>Multi-Sport Support</span>
          <span className="belt-item"><span className="belt-dot"></span>Student Portals</span>
        </div>
      </div>

      {/* FEATURES */}
      <section id="features" className="features-section">
        <span className="section-label">Why Sportrack</span>
        <h2 className="section-title reveal">Everything your team needs</h2>
        <p className="section-sub reveal reveal-delay-1">From first whistle to final buzzer — every session tracked, every player counted.</p>
        <div className="features-grid">
          <div className="feat-card reveal reveal-delay-1">
            <div className="feat-icon icon-orange">📊</div>
            <h3>Live Dashboard</h3>
            <p>See attendance as it happens. Visual summaries, class-level breakdowns, and trend lines update in real time.</p>
          </div>
          <div className="feat-card reveal reveal-delay-2">
            <div className="feat-icon icon-blue">📱</div>
            <h3>One-Tap Check-In</h3>
            <p>Mark an entire class present or absent in under 10 seconds. Bulk actions, quick overrides, mobile-optimised.</p>
          </div>
          <div className="feat-card reveal reveal-delay-3">
            <div className="feat-icon icon-green">🔔</div>
            <h3>Smart Alerts</h3>
            <p>Automatic notifications for chronic absences and tardiness. Pattern detection flags at-risk students early.</p>
          </div>
          <div className="feat-card reveal reveal-delay-4">
            <div className="feat-icon icon-purple">📁</div>
            <h3>Roster & Reports</h3>
            <p>Manage students across classes and sections. Download daily or per-student PDF reports with one click.</p>
          </div>
        </div>
      </section>

      {/* DASHBOARD PREVIEW */}
      <section id="dashboard" className="dashboard-section">
        <div className="dashboard-wrap">
          <div className="dashboard-text reveal">
            <span className="section-label">Dashboard</span>
            <h2 className="section-title">Built for coaches,<br />not spreadsheets.</h2>
            <p>Everything you care about — who's in, who's out, how the week is tracking — on one clean screen. No training required, no exports, no waiting.</p>
            <ul className="check-list">
              <li><span className="check-icon">✓</span>Today's attendance at a glance — present, absent, late</li>
              <li><span className="check-icon">✓</span>7-day trend chart per class and section</li>
              <li><span className="check-icon">✓</span>Per-student attendance percentage with colour coding</li>
              <li><span className="check-icon">✓</span>Edit past sessions and add notes to any record</li>
            </ul>
            <button onClick={onGetStarted} className="btn-primary">See the full dashboard →</button>
          </div>
          <div className="dashboard-visual reveal reveal-delay-2">
            <div className="dash-card">
              <div className="dash-topbar">
                <div className="dash-dot r"></div><div className="dash-dot y"></div><div className="dash-dot g"></div>
                <span style={{ fontSize: '.75rem', color: '#6b7280', marginLeft: '10px', fontFamily: "'Syne', sans-serif", fontWeight: '600', letterSpacing: '.06em' }}>SPORTRACK DASHBOARD</span>
              </div>
              <div className="dash-header">
                <h4>Class 10 · Section A</h4>
                <span className="dash-date">Today, Jun 12 2026</span>
              </div>
              <div className="dash-stats">
                <div className="dash-stat">
                  <div className="dash-stat-val green">34</div>
                  <div className="dash-stat-lbl">Present</div>
                </div>
                <div className="dash-stat">
                  <div className="dash-stat-val orange">4</div>
                  <div className="dash-stat-lbl">Absent</div>
                </div>
                <div className="dash-stat">
                  <div className="dash-stat-val blue">89%</div>
                  <div className="dash-stat-lbl">Rate</div>
                </div>
              </div>
              <div className="dash-students">
                <div className="dash-row">
                  <div className="dash-avatar" style={{ background: '#FF5C2A' }}>AK</div>
                  <div className="dash-row-info"><div className="dash-row-name">Arjun Kapoor</div><div className="dash-row-meta">Roll 01 · Class 10A</div></div>
                  <span className="status-pill s-present">Present</span>
                </div>
                <div className="dash-row">
                  <div className="dash-avatar" style={{ background: '#1A73E8' }}>PP</div>
                  <div className="dash-row-info"><div className="dash-row-name">Priya Patel</div><div className="dash-row-meta">Roll 02 · Class 10A</div></div>
                  <span className="status-pill s-absent">Absent</span>
                </div>
                <div className="dash-row">
                  <div className="dash-avatar" style={{ background: '#00C98D' }}>RS</div>
                  <div className="dash-row-info"><div className="dash-row-name">Ravi Sharma</div><div className="dash-row-meta">Roll 03 · Class 10A</div></div>
                  <span className="status-pill s-present">Present</span>
                </div>
                <div className="dash-row">
                  <div className="dash-avatar" style={{ background: '#7C3AED' }}>NK</div>
                  <div className="dash-row-info"><div className="dash-row-name">Neha Kumar</div><div className="dash-row-meta">Roll 04 · Class 10A</div></div>
                  <span className="status-pill s-late">Late</span>
                </div>
              </div>
              <div className="dash-chart">
                <div className="dash-chart-label">7-day trend</div>
                <div className="bars">
                  <div className="bar present" style={{ height: '80%' }}></div>
                  <div className="bar present" style={{ height: '95%' }}></div>
                  <div className="bar present" style={{ height: '70%' }}></div>
                  <div className="bar present" style={{ height: '88%' }}></div>
                  <div className="bar absent" style={{ height: '30%' }}></div>
                  <div className="bar present" style={{ height: '92%' }}></div>
                  <div className="bar present" style={{ height: '85%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="how-section">
        <span className="section-label">Simple process</span>
        <h2 className="section-title reveal">Up and running in 3 minutes</h2>
        <p className="section-sub reveal reveal-delay-1">No training sessions, no IT ticket, no spreadsheet migration. Just sign up and start.</p>
        <div className="steps-grid">
          <div className="step reveal reveal-delay-1">
            <div className="step-num sn1">1</div>
            <h4>Create your class</h4>
            <p>Set up your roster with class, section, and student names. Import a CSV or add manually.</p>
          </div>
          <div className="step reveal reveal-delay-2">
            <div className="step-num sn2">2</div>
            <h4>Mark attendance</h4>
            <p>Select a date, tap present or absent for each student. Bulk actions save you even more time.</p>
          </div>
          <div className="step reveal reveal-delay-3">
            <div className="step-num sn3">3</div>
            <h4>Review reports</h4>
            <p>Daily and per-student reports are generated automatically — download or share instantly.</p>
          </div>
          <div className="step reveal reveal-delay-4">
            <div className="step-num sn4">4</div>
            <h4>Spot patterns</h4>
            <p>AI highlights students slipping below thresholds before it becomes a serious issue.</p>
          </div>
        </div>
      </section>

      {/* SPORTS */}
      <section id="sports" className="sports-section">
        <canvas id="sports-canvas" ref={sportsCanvasRef}></canvas>
        <span className="section-label">Supported disciplines</span>
        <h2 className="section-title reveal">Built for every sport</h2>
        <p className="section-sub reveal reveal-delay-1">One platform, every team in your school — from the pool to the pitch.</p>
        <div className="sports-grid">
          <div className="sport-card sc1 reveal reveal-delay-1"><span className="sport-emoji">⚽</span>Football</div>
          <div className="sport-card sc2 reveal reveal-delay-2"><span className="sport-emoji">🏀</span>Basketball</div>
          <div className="sport-card sc3 reveal reveal-delay-3"><span className="sport-emoji">🏊</span>Swimming</div>
          <div className="sport-card sc4 reveal reveal-delay-1"><span className="sport-emoji">🎾</span>Tennis</div>
          <div className="sport-card sc5 reveal reveal-delay-2"><span className="sport-emoji">🏐</span>Volleyball</div>
          <div className="sport-card sc6 reveal reveal-delay-3"><span className="sport-emoji">🏏</span>Cricket</div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="testimonials-section">
        <span className="section-label">Reviews</span>
        <h2 className="section-title reveal">Coaches love it</h2>
        <p className="section-sub reveal reveal-delay-1">From PE teachers to club coaches — here's what they say.</p>
        <div className="testi-grid">
          <div className="testi-card reveal reveal-delay-1">
            <div className="stars">★★★★★</div>
            <p className="testi-quote">"Used to spend 20 minutes per session on a clipboard. Now it takes me 30 seconds and I have a full history going back two years."</p>
            <div className="testi-author">
              <div className="testi-avatar" style={{ background: 'var(--orange)' }}>RS</div>
              <div><div className="testi-name">Ramesh Sharma</div><div className="testi-role">PE Head, Delhi Public School</div></div>
            </div>
          </div>
          <div className="testi-card reveal reveal-delay-2">
            <div className="stars">★★★★★</div>
            <p className="testi-quote">"The pattern alerts are incredible. Caught three students at risk before they hit 75% and managed to turn it around in time."</p>
            <div className="testi-author">
              <div className="testi-avatar" style={{ background: 'var(--blue)' }}>MK</div>
              <div><div className="testi-name">Meera Krishnamurthy</div><div className="testi-role">Sports Coordinator, Chennai Academy</div></div>
            </div>
          </div>
          <div className="testi-card reveal reveal-delay-3">
            <div className="stars">★★★★★</div>
            <p className="testi-quote">"Parent queries about attendance used to take 20 minutes to answer. Now I pull up the report and forward it in under a minute."</p>
            <div className="testi-author">
              <div className="testi-avatar" style={{ background: 'var(--green)' }}>AJ</div>
              <div><div className="testi-name">Ankit Joshi</div><div className="testi-role">Basketball Coach, Mumbai Sports Club</div></div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="cta" className="cta-section">
        <h2>Ready to run a tighter game?</h2>
        <p>Join 12,000 teams who've switched from clipboards and spreadsheets to Sportrack. Free to start, no credit card needed.</p>
        <button onClick={onGetStarted} className="btn-white">Get started for free →</button>
        <p className="cta-note">Free plan includes 1 class · up to 40 students · unlimited sessions</p>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer">
        <a href="#" className="nav-logo">
          <div className="logo-mark"><svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" /></svg></div>
          Sportrack
        </a>
        <span className="footer-copy">© 2026 Sportrack. All rights reserved.</span>
        <div className="footer-right">
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Contact</a>
          <a href="#">Blog</a>
        </div>
      </footer>
    </>
  );
}
