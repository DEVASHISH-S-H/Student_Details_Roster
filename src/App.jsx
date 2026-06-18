import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';

export default function App() {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Track window width state for native mobile/tablet/desktop handling
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  useEffect(() => {
    fetchStudents();

    // Listen for screen size modifications
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  async function fetchStudents() {
    setLoading(true);
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching data:', error.message);
    } else {
      setStudents(data);
    }
    setLoading(false);
  }

  async function handleAddStudent(e) {
    e.preventDefault();
    if (!name || !rollNumber || !department) return alert('Please fill all fields');

    const { error } = await supabase
      .from('students')
      .insert([{ name, roll_number: rollNumber, department }]);

    if (error) {
      alert('Error adding student: ' + error.message);
    } else {
      setName('');
      setRollNumber('');
      setDepartment('');
      fetchStudents();
    }
  }

  async function handleDeleteStudent(id) {
    const { error } = await supabase
      .from('students')
      .delete()
      .eq('id', id);

    if (error) {
      alert('Error deleting student: ' + error.message);
    } else {
      fetchStudents();
    }
  }

  // --- RESPONSIVE STYLE DETERMINATION ---
  const isMobile = windowWidth < 640;
  const isTablet = windowWidth >= 640 && windowWidth < 1024;

  const responsiveStyles = {
    container: {
      ...styles.container,
      padding: isMobile ? '1.5rem 1rem' : isTablet ? '2rem 1.5rem' : '3rem 2rem',
    },
    gridLayout: {
      ...styles.gridLayout,
      gridTemplateColumns: (isMobile || isTablet) ? '1fr' : '1.2fr 1.8fr', // Single column on small devices, optimized wide split on desktops
    },
    card: {
      ...styles.card,
      padding: isMobile ? '1.5rem' : '2.5rem',
    },
    mainTitle: {
      ...styles.mainTitle,
      fontSize: isMobile ? '1.75rem' : '2.25rem',
    }
  };

  return (
    <div style={responsiveStyles.container}>
      <header style={styles.header}>
        <div style={styles.logoIcon}>🎓</div>
        <h1 style={responsiveStyles.mainTitle}>Student Roster Management</h1>
        <p style={styles.subtitle}>A premium full-stack dashboard connected live to Supabase</p>
      </header>

      <div style={responsiveStyles.gridLayout}>
        {/* FORM CONTAINER */}
        <section style={responsiveStyles.card}>
          <h2 style={styles.cardTitle}>Register New Student</h2>
          <p style={styles.cardSubtitle}>Enter details to instantly insert into the cloud database.</p>
          
          <form onSubmit={handleAddStudent} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Full Name</label>
              <input 
                type="text" 
                placeholder="e.g. Rahul Kumar" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                style={styles.input}
              />
            </div>
            
            <div style={styles.inputGroup}>
              <label style={styles.label}>Roll Number</label>
              <input 
                type="text" 
                placeholder="e.g. 125003001" 
                value={rollNumber} 
                onChange={(e) => setRollNumber(e.target.value)} 
                style={styles.input}
              />
            </div>
            
            <div style={styles.inputGroup}>
              <label style={styles.label}>Department</label>
              <input 
                type="text" 
                placeholder="e.g. EEE / Data Science" 
                value={department} 
                onChange={(e) => setDepartment(e.target.value)} 
                style={styles.input}
              />
            </div>
            
            <button type="submit" style={styles.submitBtn}>
              Add Student to Database →
            </button>
          </form>
        </section>

        {/* LIVE RECORDS CONTAINER */}
        <section style={responsiveStyles.card}>
          <div style={styles.tableHeaderFlex}>
            <h2 style={styles.cardTitle}>Live Database Records</h2>
            <div style={styles.liveBadge}>
              <span style={styles.pulseDot}></span> Live Sync
            </div>
          </div>
          <p style={styles.cardSubtitle}>Real-time rows directly fetched from your PostgreSQL instance.</p>

          {loading ? (
            <div style={styles.loadingText}>Fetching secure database records...</div>
          ) : students.length === 0 ? (
            <div style={styles.emptyState}>
              <p>No student records found in your cloud filing cabinet.</p>
            </div>
          ) : (
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Roll No.</th>
                    <th style={styles.th}>Name</th>
                    <th style={styles.th}>Department</th>
                    <th style={{...styles.th, textAlign: 'center'}}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td style={styles.td}>{student.roll_number}</td>
                      <td style={{...styles.td, fontWeight: '600', color: '#f8fafc'}}>{student.name}</td>
                      <td style={styles.td}>
                        <span style={styles.deptBadge}>{student.department}</span>
                      </td>
                      <td style={{...styles.td, textAlign: 'center'}}>
                        <button 
                          onClick={() => handleDeleteStudent(student.id)} 
                          style={styles.deleteBtn}
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

// STYLING SPECIFICATION MAP
const styles = {
  container: { 
    maxWidth: '1240px', 
    margin: '0 auto', 
    fontFamily: '"Inter", system-ui, sans-serif', 
    color: '#e2e8f0',
    backgroundColor: '#0f172a',
    minHeight: '100vh',
    boxSizing: 'border-box'
  },
  header: { 
    textAlign: 'center', 
    marginBottom: '3rem' 
  },
  logoIcon: {
    fontSize: '2.5rem',
    marginBottom: '0.5rem'
  },
  mainTitle: { 
    fontWeight: '800', 
    color: '#ffffff', 
    letterSpacing: '-0.05em',
    margin: '0 0 0.5rem 0'
  },
  subtitle: { 
    color: '#94a3b8', 
    fontSize: '1rem',
    margin: 0
  },
  gridLayout: { 
    display: 'grid', 
    gap: '2rem',
    alignItems: 'start'
  },
  card: { 
    background: '#1e293b', 
    borderRadius: '16px', 
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)', 
    border: '1px solid #334155' 
  },
  
  cardTitle: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#ffffff',
    margin: '0 0 0.25rem 0'
  },
  cardSubtitle: {
    color: '#94a3b8',
    fontSize: '0.85rem',
    margin: '0 0 1.5rem 0'
  },
  form: { 
    display: 'flex', 
    flexDirection: 'column', 
    gap: '1.25rem' 
  },
  inputGroup: { 
    display: 'flex', 
    flexDirection: 'column', 
    gap: '0.5rem' 
  },
  label: {
    fontSize: '0.8rem',
    fontWeight: '600',
    color: '#cbd5e1',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  input: {
    background: '#0f172a',
    border: '1px solid #475569',
    borderRadius: '8px',
    padding: '0.75rem 1rem',
    color: '#ffffff',
    fontSize: '1rem',
    outline: 'none',
    boxSizing: 'border-box',
    width: '100%'
  },
  submitBtn: { 
    background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)', 
    color: '#ffffff', 
    border: 'none', 
    padding: '0.9rem', 
    borderRadius: '8px', 
    fontWeight: '700', 
    fontSize: '1rem',
    cursor: 'pointer', 
    boxShadow: '0 4px 12px rgba(79, 70, 229, 0.3)',
    marginTop: '0.5rem'
  },
  tableHeaderFlex: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.25rem'
  },
  liveBadge: {
    background: 'rgba(34, 197, 94, 0.15)',
    color: '#4ade80',
    padding: '0.35rem 0.65rem',
    borderRadius: '9999px',
    fontSize: '0.75rem',
    fontWeight: '700',
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem'
  },
  pulseDot: {
    width: '6px',
    height: '6px',
    background: '#22c55e',
    borderRadius: '50%',
  },
  tableWrapper: {
    overflowX: 'auto', // Enables smooth side-swiping for table data on narrow phone screens
    borderRadius: '8px',
    border: '1px solid #334155',
    background: '#0f172a'
  },
  table: { 
    width: '100%', 
    borderCollapse: 'collapse', 
    textAlign: 'left',
    fontSize: '0.9rem'
  },
  th: {
    background: '#334155',
    color: '#cbd5e1',
    padding: '0.85rem 1rem',
    fontWeight: '600',
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  td: {
    padding: '0.85rem 1rem',
    borderBottom: '1px solid #334155',
    color: '#cbd5e1'
  },
  deptBadge: {
    background: '#334155',
    color: '#e2e8f0',
    padding: '0.2rem 0.5rem',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: '600',
    whiteSpace: 'nowrap'
  },
  deleteBtn: { 
    background: 'rgba(239, 68, 68, 0.1)', 
    color: '#f87171', 
    border: '1px solid rgba(239, 68, 68, 0.2)', 
    padding: '0.35rem 0.6rem', 
    borderRadius: '6px', 
    cursor: 'pointer'
  },
  loadingText: { textAlign: 'center', padding: '2rem', color: '#94a3b8' },
  emptyState: { textAlign: 'center', padding: '3rem 1rem', color: '#cbd5e1', background: '#0f172a', borderRadius: '8px' }
};