'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/axios';

const PRESET_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f97316', '#eab308', '#22c55e', '#06b6d4',
];

function Toast({ toasts, removeToast }) {
  return (
    <div style={toastStyles.container}>
      {toasts.map((t) => (
        <div
          key={t.id}
          style={{
            ...toastStyles.toast,
            ...(t.type === 'success' ? toastStyles.success : {}),
            ...(t.type === 'error' ? toastStyles.error : {}),
            ...(t.type === 'info' ? toastStyles.info : {}),
          }}
          onClick={() => removeToast(t.id)}
        >
          <span style={toastStyles.icon}>
            {t.type === 'success' ? '✓' : t.type === 'error' ? '✕' : '●'}
          </span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

function LabelBadge({ name, color, onRemove }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      fontSize: 11, fontWeight: 600, padding: '2px 8px',
      borderRadius: 4, background: color + '22', color,
      border: `1px solid ${color}44`, letterSpacing: '0.3px',
      textTransform: 'uppercase',
    }}>
      {name}
      {onRemove && (
        <button onClick={onRemove} style={{ background: 'none', border: 'none', fontSize: 10, cursor: 'pointer', padding: '0 0 0 2px', opacity: 0.7, color: 'inherit' }}>✕</button>
      )}
    </span>
  );
}

function LabelManager({ labels, onClose, onAdd, onDelete }) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [loading, setLoading] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    await onAdd(name.trim(), color);
    setName('');
    setLoading(false);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 16, backdropFilter: 'blur(4px)' }} onClick={onClose}>
      <div style={{ background: '#1a1d23', borderRadius: 16, border: '1px solid #2a2d35', width: '100%', maxWidth: 420, padding: 28, boxShadow: '0 25px 50px rgba(0,0,0,0.5)' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, color: '#f1f5f9', margin: 0, fontFamily: "'DM Sans', sans-serif" }}>Kelola Label</h2>
          <button onClick={onClose} style={{ background: '#2a2d35', border: 'none', color: '#64748b', width: 32, height: 32, borderRadius: 8, cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
        </div>

        <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
          <input
            type="text"
            placeholder="Nama label baru..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ padding: '10px 14px', borderRadius: 10, border: '1px solid #2a2d35', fontSize: 14, outline: 'none', background: '#0f1117', color: '#f1f5f9', fontFamily: "'DM Sans', sans-serif" }}
            maxLength={30}
          />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                style={{
                  width: 28, height: 28, borderRadius: 8, background: c, border: color === c ? `3px solid white` : '3px solid transparent',
                  cursor: 'pointer', transition: 'all 0.15s ease', transform: color === c ? 'scale(1.1)' : 'scale(1)',
                }}
              />
            ))}
          </div>
          <button type="submit" disabled={loading || !name.trim()} style={{ padding: '10px 16px', background: color, color: '#fff', borderRadius: 10, border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer', opacity: loading || !name.trim() ? 0.5 : 1, letterSpacing: '0.3px' }}>
            {loading ? '...' : '+ Tambah Label'}
          </button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {labels.length === 0 ? (
            <p style={{ color: '#64748b', fontSize: 13, textAlign: 'center', padding: '16px 0' }}>Belum ada label</p>
          ) : (
            labels.map((l) => (
              <div key={l.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 10, background: '#0f1117', border: '1px solid #2a2d35' }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: l.color, flexShrink: 0 }} />
                <span style={{ flex: 1, fontSize: 14, color: '#e2e8f0' }}>{l.name}</span>
                <button onClick={() => onDelete(l.id)} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: 12, cursor: 'pointer', opacity: 0.7, padding: '4px 8px', borderRadius: 6, transition: 'all 0.15s' }}>Hapus</button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function TodoItem({ todo, labels, onToggle, onDelete, onEdit, onChangeLabel, editingId, editingTitle, setEditingTitle, onSaveEdit, setEditingId }) {
  const [hovered, setHovered] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [showLabelPicker, setShowLabelPicker] = useState(false);
  const isEditing = editingId === todo.id;

  const handleDelete = () => {
    setRemoving(true);
    setTimeout(() => onDelete(todo.id), 280);
  };

  return (
    <div
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 14,
        background: hovered ? '#1e2128' : '#16181f',
        borderRadius: 12, padding: '14px 16px',
        border: `1px solid ${hovered ? '#3a3d45' : '#1e2128'}`,
        transition: 'all 0.2s ease',
        opacity: removing ? 0 : 1,
        transform: removing ? 'translateX(20px)' : 'translateX(0)',
        animation: 'fadeIn 0.2s ease',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setShowLabelPicker(false); }}
    >
      <button
        onClick={() => onToggle(todo)}
        style={{
          width: 22, height: 22, borderRadius: 6, flexShrink: 0, marginTop: 1,
          border: todo.completed ? 'none' : '2px solid #3a3d45',
          background: todo.completed ? '#6366f1' : 'transparent',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 12, color: '#fff', fontWeight: 700, cursor: 'pointer',
          transition: 'all 0.15s ease',
        }}
      >
        {todo.completed && '✓'}
      </button>

      <div style={{ flex: 1, minWidth: 0 }}>
        {isEditing ? (
          <input
            value={editingTitle}
            onChange={(e) => setEditingTitle(e.target.value)}
            onBlur={() => onSaveEdit(todo.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSaveEdit(todo.id);
              if (e.key === 'Escape') setEditingId(null);
            }}
            autoFocus
            style={{ width: '100%', background: 'transparent', border: 'none', borderBottom: '2px solid #6366f1', outline: 'none', fontSize: 15, color: '#f1f5f9', paddingBottom: 2, fontFamily: "'DM Sans', sans-serif" }}
          />
        ) : (
          <span
            style={{ fontSize: 15, color: todo.completed ? '#475569' : '#e2e8f0', display: 'block', textDecoration: todo.completed ? 'line-through' : 'none', cursor: 'default', lineHeight: 1.5 }}
            onDoubleClick={() => onEdit(todo)}
          >
            {todo.title}
          </span>
        )}
        {todo.label_name && (
          <div style={{ marginTop: 6 }}>
            <LabelBadge name={todo.label_name} color={todo.label_color} onRemove={() => onChangeLabel(todo.id, null)} />
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 4, opacity: hovered || isEditing ? 1 : 0, transition: 'all 0.2s ease', flexShrink: 0, position: 'relative' }}>
        <button onClick={() => setShowLabelPicker((v) => !v)} style={{ background: '#2a2d35', border: 'none', color: '#94a3b8', padding: '5px 8px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>🏷</button>
        {showLabelPicker && (
          <div style={{ position: 'absolute', right: 0, top: '100%', marginTop: 6, background: '#1a1d23', border: '1px solid #2a2d35', borderRadius: 12, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', minWidth: 180, zIndex: 100, padding: '8px 0', overflow: 'hidden' }}>
            <p style={{ fontSize: 11, color: '#475569', padding: '4px 14px 8px', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 600 }}>Label</p>
            <button onClick={() => { onChangeLabel(todo.id, null); setShowLabelPicker(false); }} style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 14px', background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: 13, fontFamily: "'DM Sans', sans-serif" }}>
              ✕ Tanpa label
            </button>
            {labels.map((l) => (
              <button key={l.id} onClick={() => { onChangeLabel(todo.id, l.id); setShowLabelPicker(false); }} style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 14px', background: todo.label_id === l.id ? l.color + '18' : 'transparent', border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: l.color, flexShrink: 0 }} />
                <span style={{ fontSize: 13, color: '#e2e8f0' }}>{l.name}</span>
                {todo.label_id === l.id && <span style={{ marginLeft: 'auto', color: l.color, fontSize: 12 }}>✓</span>}
              </button>
            ))}
          </div>
        )}
        {!isEditing && (
          <button onClick={() => onEdit(todo)} style={{ background: '#2a2d35', border: 'none', color: '#94a3b8', padding: '5px 8px', borderRadius: 8, cursor: 'pointer', fontSize: 14 }}>✎</button>
        )}
        <button onClick={handleDelete} style={{ background: '#2a2d35', border: 'none', color: '#ef4444', padding: '5px 8px', borderRadius: 8, cursor: 'pointer', fontSize: 14 }}>✕</button>
      </div>
    </div>
  );
}

function SkeletonList() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {[1, 2, 3].map((i) => (
        <div key={i} style={{ background: '#16181f', borderRadius: 12, padding: '14px 16px', border: '1px solid #1e2128', display: 'flex', gap: 14, alignItems: 'center' }}>
          <div style={{ ...sk, width: 22, height: 22, borderRadius: 6, flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ ...sk, height: 14, borderRadius: 4, marginBottom: 8, width: `${60 + i * 10}%` }} />
            <div style={{ ...sk, height: 10, borderRadius: 4, width: '30%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}
const sk = {
  background: 'linear-gradient(90deg, #1e2128 25%, #2a2d35 50%, #1e2128 75%)',
  backgroundSize: '200% 100%',
  animation: 'shimmer 1.4s infinite',
};

function QuoteWidget() {
  const quotes = [
    { text: "Fokus pada apa yang bisa kamu kendalikan hari ini.", author: "Stoic" },
    { text: "Satu langkah kecil lebih baik dari seribu rencana.", author: "Proverb" },
    { text: "Produktivitas bukan tentang sibuk, tapi tentang hasil.", author: "Unknown" },
    { text: "Selesaikan yang penting, bukan yang mendesak.", author: "Eisenhower" },
  ];
  const [q] = useState(() => quotes[Math.floor(Math.random() * quotes.length)]);
  return (
    <div style={{ background: '#0f1117', borderRadius: 12, padding: '16px 20px', border: '1px solid #1e2128', marginBottom: 8 }}>
      <p style={{ fontSize: 13, color: '#94a3b8', margin: 0, lineHeight: 1.6, fontStyle: 'italic' }}>"{q.text}"</p>
      <p style={{ fontSize: 11, color: '#475569', margin: '6px 0 0', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>— {q.author}</p>
    </div>
  );
}

export default function TodosPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [todos, setTodos] = useState([]);
  const [labels, setLabels] = useState([]);
  const [filter, setFilter] = useState('all');
  const [labelFilter, setLabelFilter] = useState(null);
  const [newTitle, setNewTitle] = useState('');
  const [newLabelId, setNewLabelId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [showLabelManager, setShowLabelManager] = useState(false);
  const [showAddLabelPicker, setShowAddLabelPicker] = useState(false);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  const addToast = useCallback((message, type = 'success') => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  }, []);

  const removeToast = useCallback((id) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { router.replace('/login'); return; }
    const userData = localStorage.getItem('user');
    if (userData) setUser(JSON.parse(userData));
  }, [router]);

  const fetchLabels = useCallback(async () => {
    try {
      const { data } = await api.get('/api/labels');
      setLabels(data);
    } catch {}
  }, []);

  useEffect(() => { fetchLabels(); }, [fetchLabels]);

  const fetchTodos = useCallback(async () => {
    setLoading(true);
    try {
      let url = `/api/todos?filter=${filter}`;
      if (labelFilter) url += `&label_id=${labelFilter}`;
      const { data } = await api.get(url);
      setTodos(data);
    } catch {
      addToast('Gagal memuat todos', 'error');
    } finally {
      setLoading(false);
    }
  }, [filter, labelFilter, addToast]);

  useEffect(() => { fetchTodos(); }, [fetchTodos]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setAdding(true);
    try {
      const { data } = await api.post('/api/todos', { title: newTitle.trim(), label_id: newLabelId });
      setTodos((prev) => [data, ...prev]);
      setNewTitle('');
      setNewLabelId(null);
      addToast('Tugas berhasil ditambahkan', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Gagal menambahkan todo', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleToggle = async (todo) => {
    try {
      const { data } = await api.put(`/api/todos/${todo.id}`, { completed: !todo.completed });
      setTodos((prev) => prev.map((t) => (t.id === todo.id ? data : t)));
      addToast(data.completed ? 'Tugas selesai!' : 'Tugas diaktifkan kembali', 'info');
    } catch {
      addToast('Gagal mengubah status', 'error');
    }
  };

  const startEdit = (todo) => { setEditingId(todo.id); setEditingTitle(todo.title); };

  const handleSaveEdit = async (id) => {
    if (!editingTitle.trim()) return;
    try {
      const { data } = await api.put(`/api/todos/${id}`, { title: editingTitle.trim() });
      setTodos((prev) => prev.map((t) => (t.id === id ? data : t)));
      setEditingId(null);
      addToast('Tugas berhasil diubah', 'success');
    } catch {
      addToast('Gagal mengubah todo', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/todos/${id}`);
      setTodos((prev) => prev.filter((t) => t.id !== id));
      addToast('Tugas dihapus', 'info');
    } catch {
      addToast('Gagal menghapus todo', 'error');
    }
  };

  const handleChangeLabel = async (todoId, labelId) => {
    try {
      const { data } = await api.put(`/api/todos/${todoId}`, { label_id: labelId });
      setTodos((prev) => prev.map((t) => (t.id === todoId ? data : t)));
      addToast(labelId ? 'Label ditambahkan' : 'Label dihapus', 'info');
    } catch {
      addToast('Gagal mengubah label', 'error');
    }
  };

  const handleAddLabel = async (name, color) => {
    try {
      const { data } = await api.post('/api/labels', { name, color });
      setLabels((prev) => [...prev, data]);
      addToast(`Label "${name}" dibuat`, 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Gagal membuat label', 'error');
    }
  };

  const handleDeleteLabel = async (id) => {
    try {
      await api.delete(`/api/labels/${id}`);
      setLabels((prev) => prev.filter((l) => l.id !== id));
      setTodos((prev) => prev.map((t) => t.label_id === id ? { ...t, label_id: null, label_name: null, label_color: null } : t));
      if (labelFilter === id) setLabelFilter(null);
      addToast('Label dihapus', 'info');
    } catch {
      addToast('Gagal menghapus label', 'error');
    }
  };

  const handleClearCompleted = async () => {
    try {
      await api.delete('/api/todos');
      setTodos((prev) => prev.filter((t) => !t.completed));
      addToast('Semua tugas selesai dihapus', 'success');
    } catch {
      addToast('Gagal menghapus', 'error');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.filter((t) => t.completed).length;
  const progressPct = todos.length > 0 ? Math.round((completedCount / todos.length) * 100) : 0;
  const selectedLabel = labels.find((l) => l.id === labelFilter);
  const selectedAddLabel = labels.find((l) => l.id === newLabelId);
  const now = new Date();
  const dateStr = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet" />
      <style>{`
        * { box-sizing: border-box; }
        body { background: #0a0c10 !important; margin: 0; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes shimmer { 0% { background-position:200% 0; } 100% { background-position:-200% 0; } }
        @keyframes slideIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:translateX(0); } }
        input::placeholder { color: #475569; }
        .todo-input:focus { border-color: #6366f1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.15) !important; outline: none; }
        .add-btn:hover:not(:disabled) { background: #4f46e5 !important; }
        .filter-pill:hover { border-color: #6366f1 !important; color: #a5b4fc !important; }
        .label-filter-btn:hover { opacity: 0.9; }
        .clear-btn:hover { background: rgba(239,68,68,0.1) !important; opacity: 1 !important; }
      `}</style>

      <Toast toasts={toasts} removeToast={removeToast} />
      {showLabelManager && (
        <LabelManager labels={labels} onClose={() => setShowLabelManager(false)} onAdd={handleAddLabel} onDelete={handleDeleteLabel} />
      )}

      <div style={{ minHeight: '100vh', background: '#0a0c10', fontFamily: "'DM Sans', sans-serif", padding: '0 0 60px' }}>

        {/* Top nav */}
        <div style={{ borderBottom: '1px solid #1e2128', background: '#0f1117', padding: '0 24px' }}>
          <div style={{ maxWidth: 720, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 56 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: 14 }}>✦</span>
              </div>
              <span style={{ fontWeight: 700, fontSize: 15, color: '#f1f5f9', letterSpacing: '-0.3px' }}>TaskFlow</span>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button onClick={() => setShowLabelManager(true)} style={{ background: '#1e2128', border: '1px solid #2a2d35', color: '#94a3b8', fontSize: 13, padding: '6px 14px', borderRadius: 8, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>🏷</span> Label
              </button>
              <button onClick={handleLogout} style={{ background: 'none', border: '1px solid #2a2d35', color: '#64748b', fontSize: 13, padding: '6px 14px', borderRadius: 8, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                Keluar
              </button>
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 720, margin: '0 auto', padding: '32px 24px' }}>

          {/* Page header */}
          <div style={{ marginBottom: 28 }}>
            <p style={{ fontSize: 12, color: '#475569', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600 }}>{dateStr}</p>
            <h1 style={{ fontSize: 28, fontWeight: 700, color: '#f1f5f9', margin: 0, letterSpacing: '-0.5px' }}>
              Halo, {user?.name || 'Pengguna'} 👋
            </h1>
            <p style={{ fontSize: 14, color: '#64748b', margin: '4px 0 0' }}>
              {activeCount > 0 ? `${activeCount} tugas menunggu diselesaikan` : todos.length === 0 ? 'Belum ada tugas. Yuk mulai!' : 'Semua tugas sudah selesai!'}
            </p>
          </div>

          {/* Stats row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
            {[
              { num: activeCount, label: 'Aktif', color: '#6366f1', icon: '○' },
              { num: completedCount, label: 'Selesai', color: '#22c55e', icon: '✓' },
              { num: todos.length, label: 'Total', color: '#94a3b8', icon: '◈' },
            ].map((s) => (
              <div key={s.label} style={{ background: '#16181f', borderRadius: 12, padding: '16px 18px', border: '1px solid #1e2128' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 24, fontWeight: 700, color: s.color, fontFamily: "'Space Mono', monospace", letterSpacing: '-1px' }}>{s.num}</span>
                  <span style={{ fontSize: 18, color: s.color, opacity: 0.5 }}>{s.icon}</span>
                </div>
                <p style={{ fontSize: 12, color: '#475569', margin: '4px 0 0', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>{s.label}</p>
              </div>
            ))}
          </div>

          {/* Progress bar */}
          {todos.length > 0 && (
            <div style={{ marginBottom: 20, background: '#16181f', borderRadius: 12, padding: '14px 18px', border: '1px solid #1e2128' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Progress</span>
                <span style={{ fontSize: 13, color: '#6366f1', fontWeight: 700, fontFamily: "'Space Mono', monospace" }}>{progressPct}%</span>
              </div>
              <div style={{ background: '#0f1117', borderRadius: 999, height: 6, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${progressPct}%`, background: 'linear-gradient(90deg, #6366f1, #8b5cf6)', borderRadius: 999, transition: 'width 0.5s ease' }} />
              </div>
            </div>
          )}

          {/* Quote */}
          <QuoteWidget />

          {/* Add todo */}
          <form onSubmit={handleAdd} style={{ marginBottom: 16, marginTop: 16 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                placeholder="Tambah tugas baru..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                style={{ flex: 1, padding: '12px 16px', borderRadius: 12, border: '1px solid #2a2d35', background: '#16181f', color: '#f1f5f9', fontSize: 15, fontFamily: "'DM Sans', sans-serif", transition: 'all 0.2s ease' }}
                className="todo-input"
                disabled={adding}
              />
              <button type="submit" disabled={adding || !newTitle.trim()} className="add-btn"
                style={{ width: 48, height: 48, borderRadius: 12, background: '#6366f1', color: '#fff', fontSize: 22, border: 'none', cursor: 'pointer', transition: 'all 0.2s ease', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: adding || !newTitle.trim() ? 0.5 : 1 }}>
                {adding ? '…' : '+'}
              </button>
            </div>
            {/* Label picker */}
            <div style={{ marginTop: 8, position: 'relative', display: 'inline-block' }}>
              <button type="button" onClick={() => setShowAddLabelPicker((v) => !v)}
                style={{ background: '#16181f', border: '1px dashed #2a2d35', borderRadius: 8, padding: '5px 12px', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', gap: 6 }}>
                {selectedAddLabel ? (
                  <LabelBadge name={selectedAddLabel.name} color={selectedAddLabel.color} />
                ) : (
                  <span style={{ color: '#475569', fontSize: 12 }}>+ Pilih label</span>
                )}
              </button>
              {showAddLabelPicker && (
                <div style={{ position: 'absolute', top: '100%', left: 0, marginTop: 6, background: '#1a1d23', border: '1px solid #2a2d35', borderRadius: 12, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', minWidth: 180, zIndex: 100, padding: '8px 0' }}>
                  <p style={{ fontSize: 11, color: '#475569', padding: '4px 14px 8px', textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 600 }}>Label</p>
                  <button type="button" onClick={() => { setNewLabelId(null); setShowAddLabelPicker(false); }} style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 14px', background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: 13, fontFamily: "'DM Sans', sans-serif" }}>
                    ✕ Tanpa label
                  </button>
                  {labels.map((l) => (
                    <button key={l.id} type="button" onClick={() => { setNewLabelId(l.id); setShowAddLabelPicker(false); }}
                      style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '8px 14px', background: newLabelId === l.id ? l.color + '18' : 'transparent', border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                      <span style={{ width: 8, height: 8, borderRadius: 2, background: l.color, flexShrink: 0 }} />
                      <span style={{ fontSize: 13, color: '#e2e8f0' }}>{l.name}</span>
                    </button>
                  ))}
                  {labels.length === 0 && <p style={{ fontSize: 12, color: '#475569', padding: '4px 14px 8px' }}>Buat label dulu via tombol Label.</p>}
                </div>
              )}
            </div>
          </form>

          {/* Filters */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
            {['all', 'active', 'completed'].map((f) => (
              <button key={f} onClick={() => setFilter(f)} className="filter-pill"
                style={{ padding: '6px 16px', borderRadius: 999, background: filter === f ? '#6366f1' : 'transparent', border: `1px solid ${filter === f ? '#6366f1' : '#2a2d35'}`, color: filter === f ? '#fff' : '#64748b', fontSize: 13, fontWeight: 500, transition: 'all 0.2s ease', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                {f === 'all' ? 'Semua' : f === 'active' ? 'Aktif' : 'Selesai'}
              </button>
            ))}
          </div>

          {labels.length > 0 && (
            <div style={{ display: 'flex', gap: 6, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: 11, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>Label:</span>
              <button onClick={() => setLabelFilter(null)} className="label-filter-btn"
                style={{ padding: '4px 12px', borderRadius: 999, background: labelFilter === null ? '#2a2d35' : 'transparent', border: `1px solid ${labelFilter === null ? '#3a3d45' : '#2a2d35'}`, color: labelFilter === null ? '#e2e8f0' : '#64748b', fontSize: 12, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", transition: 'all 0.2s' }}>
                Semua
              </button>
              {labels.map((l) => (
                <button key={l.id} onClick={() => setLabelFilter(l.id)} className="label-filter-btn"
                  style={{ padding: '4px 12px', borderRadius: 999, background: labelFilter === l.id ? l.color : 'transparent', border: `1px solid ${labelFilter === l.id ? l.color : '#2a2d35'}`, color: labelFilter === l.id ? '#fff' : '#64748b', fontSize: 12, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", display: 'flex', alignItems: 'center', gap: 5, transition: 'all 0.2s' }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: labelFilter === l.id ? '#fff' : l.color }} />
                  {l.name}
                </button>
              ))}
            </div>
          )}

          {/* Todo list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {loading ? <SkeletonList /> : todos.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0', border: '1px dashed #1e2128', borderRadius: 16 }}>
                <p style={{ fontSize: 36, marginBottom: 12 }}>{filter === 'completed' ? '🎉' : '✦'}</p>
                <p style={{ color: '#475569', fontSize: 14, margin: 0 }}>
                  {labelFilter ? `Tidak ada tugas dengan label "${selectedLabel?.name}"` :
                    filter === 'completed' ? 'Belum ada tugas yang selesai' :
                    filter === 'active' ? 'Semua tugas sudah selesai!' : 'Belum ada tugas. Yuk tambah!'}
                </p>
              </div>
            ) : todos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                labels={labels}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onEdit={startEdit}
                onChangeLabel={handleChangeLabel}
                editingId={editingId}
                editingTitle={editingTitle}
                setEditingTitle={setEditingTitle}
                onSaveEdit={handleSaveEdit}
                setEditingId={setEditingId}
              />
            ))}
          </div>

          {completedCount > 0 && (
            <div style={{ marginTop: 16, textAlign: 'center' }}>
              <button onClick={handleClearCompleted} className="clear-btn"
                style={{ background: 'transparent', color: '#ef4444', fontSize: 13, padding: '8px 16px', borderRadius: 8, border: '1px solid rgba(239,68,68,0.3)', opacity: 0.7, transition: 'all 0.2s', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                Hapus {completedCount} tugas selesai
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

const toastStyles = {
  container: { position: 'fixed', bottom: '24px', right: '24px', display: 'flex', flexDirection: 'column', gap: '8px', zIndex: 9999, pointerEvents: 'none' },
  toast: { display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', borderRadius: 10, fontSize: '14px', fontWeight: '500', pointerEvents: 'all', cursor: 'pointer', minWidth: '220px', maxWidth: '320px', animation: 'slideIn 0.3s ease', fontFamily: "'DM Sans', sans-serif" },
  success: { background: '#6366f1', color: '#fff' },
  error: { background: '#ef4444', color: '#fff' },
  info: { background: '#1e2128', color: '#e2e8f0', border: '1px solid #2a2d35' },
  icon: { fontSize: '13px', fontWeight: '700', flexShrink: 0 },
};