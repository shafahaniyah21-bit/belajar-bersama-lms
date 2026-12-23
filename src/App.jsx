import React, { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import Notifications from './Notifications';
import {
  GraduationCap, Cloud, Home, LayoutDashboard, Users, BookOpen, ClipboardCheck,
  FileText, BarChart3, MessageCircle, Award, Settings, LogOut, Menu,
  Plus, Search, Bell, ShieldCheck, CalendarCheck, CheckCircle2, X, Upload, Download, Trash2, UserRound, KeyRound, ChevronDown
} from 'lucide-react';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const menu = [
  ['Dashboard', LayoutDashboard], ['Data Guru', Users], ['Data Murid', GraduationCap], ['Kelas & Materi', BookOpen], ['Jadwal Pembelajaran', CalendarCheck],
  ['Tugas & Kuis', ClipboardCheck], ['Absensi', CalendarCheck], ['Forum Diskusi', MessageCircle],
  ['Laporan Akademik', BarChart3], ['Nilai Siswa', Award], ['Aktivitas Login', ShieldCheck], ['Pengaturan', Settings]
];

function Brand() {
  return <div className="brand"><div className="brand-icon"><Cloud size={29} strokeWidth={2.2}/></div><div><b>Fun Learning Adventure</b><small>EXPLORE • LEARN • GROW</small></div></div>;
}

function SetupNotice() {
  return <div className="setup"><ShieldCheck size={26}/><h2>Hubungkan database Supabase</h2>
    <p>Antarmuka LMS siap digunakan setelah konfigurasi database. Ikuti <b>README.md</b> di paket proyek untuk membuat proyek Supabase, menjalankan SQL, lalu mengisi variabel lingkungan.</p>
    <code>VITE_SUPABASE_URL</code><code>VITE_SUPABASE_ANON_KEY</code>
  </div>;
}

function Auth({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [nisn, setNisn] = useState('');
  const [className, setClassName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      if (!supabase) throw new Error('Database belum dikonfigurasi. Isi file .env.local sesuai README.md.');
      if (mode === 'signup') {
        if (!/^[0-9]+$/.test(nisn.trim())) throw new Error('NISN wajib diisi dengan angka saja.');
        if (!className.trim()) throw new Error('Kelas wajib diisi.');
        const { error: err } = await supabase.auth.signUp({
          email, password, options: { data: { full_name: fullName, nisn: nisn.trim(), class_name: className.trim() } }
        });
        if (err) throw err;
        setError('Pendaftaran dikirim. Periksa email untuk verifikasi jika diaktifkan. Admin harus menetapkan peran akun dari Supabase.');
      } else {
        const { data, error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        await supabase.from('login_activities').insert({user_id:data.user.id,email:data.user.email,full_name:data.user.user_metadata?.full_name||null}).then(()=>{}).catch(()=>{});
        onLogin(data.session);
      }
    } catch (e) { setError(e.message || 'Terjadi kesalahan.'); }
    finally { setBusy(false); }
  }

  return <div className="auth-page"><div className="auth-art"><div className="kids-sky-decor" aria-hidden="true"><span className="kids-sun">☀️</span><span className="kids-rainbow">🌈</span><span className="kids-cloud">☁️</span><span className="kids-tree">🌳</span><span className="kids-school">🏫</span><span className="kids-children">👧🏻 👦🏻</span><span className="kids-books">📚 ✏️</span></div><Brand/><div className="art-copy"><span className="eyebrow">RUANG BELAJAR DIGITAL</span><h1>Fun Learning<br/>Adventure</h1><p>Belajar lebih seru, berkembang lebih jauh bersama kami!</p><div className="art-stats"><span><BookOpen/>Materi terpusat</span><span><Users/>Kelas kolaboratif</span><span><Award/>Progres belajar</span></div></div><div className="art-footer">Fun Learning Adventure • Belajar, Berkarya, Bertumbuh</div></div>
    <div className="auth-form-wrap"><form className="auth-card" onSubmit={submit}><div className="mobile-brand"><Brand/></div><span className="eyebrow">{mode === 'login' ? 'SELAMAT DATANG KEMBALI' : 'BUAT AKUN BARU'}</span><h2>{mode === 'login' ? 'Masuk ke LMS' : 'Daftar akun'}</h2><p className="muted">{mode === 'login' ? 'Masuk untuk melanjutkan kegiatan belajar.' : 'Akun baru tidak otomatis menjadi Admin atau Guru.'}</p>
      {mode === 'signup' && <><label>Nama lengkap<input value={fullName} onChange={e=>setFullName(e.target.value)} required placeholder="Nama lengkap"/></label><label>NISN<input value={nisn} onChange={e=>setNisn(e.target.value.replace(/[^0-9]/g,''))} required inputMode="numeric" pattern="[0-9]*" placeholder="Masukkan NISN"/></label><label>Kelas<input value={className} onChange={e=>setClassName(e.target.value)} required maxLength={80} placeholder="Contoh: 4A, 5B, atau Kelas 6"/></label></> }
      <label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="nama@email.com" autoComplete="email"/></label>
      <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} placeholder="Minimal 8 karakter" autoComplete={mode==='login'?'current-password':'new-password'}/></label>
      {error && <div className="notice">{error}</div>}
      <button className="primary full" disabled={busy}>{busy?'Memproses…':mode==='login'?'Masuk':'Daftar'}</button>
      <p className="switch">{mode==='login'?'Belum punya akun?':'Sudah punya akun?'} <button type="button" className="link" onClick={()=>{setMode(mode==='login'?'signup':'login');setError('')}}>{mode==='login'?'Daftar':'Masuk'}</button></p>
      <p className="security"><ShieldCheck size={15}/> Login memakai Supabase Auth. Jangan bagikan password.</p>
    </form></div></div>;
}

function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState('Dashboard');
  const [mobileNav, setMobileNav] = useState(false);
  const [sidebarMenuOpen, setSidebarMenuOpen] = useState(true);
  const [search, setSearch] = useState('');
  const [summary, setSummary] = useState({ users: 0, classes: 0, assignments: 0, attendance: 0 });
  const [users, setUsers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [attendance, setAttendance] = useState([]);
  const [editingAttendance, setEditingAttendance] = useState(null);
  const [posts, setPosts] = useState([]);
  const [forumReplies, setForumReplies] = useState([]);
  const [grades, setGrades] = useState([]);
  const [message, setMessage] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [createKind, setCreateKind] = useState(null);
  const [classworkFilter, setClassworkFilter] = useState('semua');
  const [classworkSearch, setClassworkSearch] = useState('');
  const [materialSearch, setMaterialSearch] = useState('');
  const [openedClassId, setOpenedClassId] = useState(null);
  const [classTab, setClassTab] = useState('stream');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [profileDialog, setProfileDialog] = useState(null);
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState('');
  const [gradePercentile, setGradePercentile] = useState('75');
  const [gradeStatsMode, setGradeStatsMode] = useState('student');
  const [showGradeStats, setShowGradeStats] = useState(false);
  const [loginActivities, setLoginActivities] = useState([]);
  const [studySchedules, setStudySchedules] = useState([]);
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [scheduleDraft, setScheduleDraft] = useState(null);

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session || !supabase) { setProfile(null); return; }
    let alive = true;
    (async () => {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle();
      if (alive) {
        if (error) setMessage(error.message);
        setProfile(data);
        await loadData();
      }
    })();
    return () => { alive = false; };
  }, [session]);

  async function loadData() {
    if (!supabase) return;
    const [u,c,co,a,at,p,g,sub,fr,sj,la,sch] = await Promise.all([
      supabase.from('profiles').select('id,full_name,email,role,subject_id,nisn,class_id,class_name,created_at').order('created_at',{ascending:false}).limit(100),
      supabase.from('classes').select('*').order('created_at',{ascending:false}).limit(100),
      supabase.from('courses').select('*').order('created_at',{ascending:false}).limit(100),
      supabase.from('assignments').select('*').order('created_at',{ascending:false}).limit(100),
      supabase.from('attendance').select('*').order('date',{ascending:false}).limit(100),
      supabase.from('forum_posts').select('*').order('created_at',{ascending:false}).limit(100),
      supabase.from('grades').select('*').order('created_at',{ascending:false}).limit(100),
      supabase.from('submissions').select('*').order('submitted_at',{ascending:false}).limit(200),
      supabase.from('forum_replies').select('*').order('created_at',{ascending:true}).limit(500),
      supabase.from('subjects').select('*').order('name',{ascending:true}),
      supabase.from('login_activities').select('*').order('logged_at',{ascending:false}).limit(500),
      supabase.from('study_schedules').select('*').order('lesson_date',{ascending:true}).order('start_time',{ascending:true})
    ]);
    setUsers(u.data||[]); setClasses(c.data||[]); setCourses(co.data||[]); setAssignments(a.data||[]);
    setAttendance(at.data||[]); setPosts(p.data||[]); setForumReplies(fr.data||[]); setGrades(g.data||[]); setSubmissions(sub.data||[]); setSubjects(sj.data||[]); setLoginActivities(la.data||[]); setStudySchedules(sch.data||[]);
    setSummary({users:u.data?.length||0,classes:c.data?.length||0,assignments:a.data?.length||0,attendance:at.data?.length||0});
  }

  async function saveSchedule(e) {
    e.preventDefault();
    if (!isAdmin || uploading) return;
    const fd = new FormData(e.currentTarget);
    const teacherId = String(fd.get('teacher_id') || '');
    const classId = String(fd.get('class_id') || '');
    const teacher = users.find(u => u.id === teacherId && u.role === 'guru');
    const startTime = String(fd.get('start_time') || '');
    const endTime = String(fd.get('end_time') || '');
    if (!teacher || !classId) { setMessage('Pilih guru dan kelas terlebih dahulu.'); return; }
    if (!startTime || !endTime || endTime <= startTime) { setMessage('Jam selesai harus lebih akhir dari jam mulai.'); return; }
    const payload = {
      subject: String(fd.get('subject') || '').trim(),
      lesson_date: String(fd.get('lesson_date') || ''),
      start_time: startTime,
      end_time: endTime,
      class_id: classId,
      teacher_id: teacherId,
      teacher_name: teacher.full_name || teacher.email || 'Guru',
      topic: String(fd.get('topic') || '').trim() || null,
      meeting_url: String(fd.get('meeting_url') || '').trim() || null
    };
    if (!payload.subject || !payload.lesson_date) { setMessage('Mata pelajaran dan tanggal wajib diisi.'); return; }
    setUploading(true);
    try {
      const result = scheduleDraft
        ? await supabase.from('study_schedules').update(payload).eq('id', scheduleDraft.id)
        : await supabase.from('study_schedules').insert({ ...payload, created_by: session.user.id });
      if (result.error) throw result.error;
      setMessage(scheduleDraft ? 'Jadwal berhasil diperbarui.' : 'Jadwal berhasil ditambahkan.');
      setShowScheduleForm(false); setScheduleDraft(null); await loadData();
    } catch (err) { setMessage('Gagal menyimpan jadwal: ' + err.message); }
    finally { setUploading(false); }
  }

  async function deleteSchedule(item) {
    if (!isAdmin || uploading) return;
    if (!window.confirm('Hapus jadwal ' + item.subject + '?')) return;
    setUploading(true);
    try {
      const { error } = await supabase.from('study_schedules').delete().eq('id', item.id);
      if (error) throw error;
      setMessage('Jadwal berhasil dihapus.');
      await loadData();
    } catch (err) { setMessage('Gagal menghapus jadwal: ' + err.message); }
    finally { setUploading(false); }
  }

  async function saveGrade(e, assignment, studentId) {
    e.preventDefault(); const fd=new FormData(e.currentTarget); const score=Number(fd.get('score')); const feedback=String(fd.get('feedback')||'').trim();
    if(!Number.isFinite(score)||score<0||score>100){setMessage('Nilai harus antara 0 sampai 100.');return;}
    setUploading(true); const existing=grades.find(g=>g.assignment_id===assignment.id&&g.student_id===studentId);
    const payload={assignment_id:assignment.id,student_id:studentId,score,feedback,graded_by:session.user.id};
    const result=existing?await supabase.from('grades').update(payload).eq('id',existing.id):await supabase.from('grades').insert(payload);
    setUploading(false); if(result.error){setMessage('Gagal menyimpan nilai: '+result.error.message);return;} setMessage('Nilai siswa berhasil disimpan.'); await loadData();
  }
  async function logout() { await supabase?.auth.signOut(); setSession(null); setProfile(null); }
 
  async function createClass(e) {
    e.preventDefault();
    if (!canManage || uploading) return;
    const fd = new FormData(e.currentTarget);
    const name=String(fd.get('title')||'').trim();
    const teacherName = String(fd.get('teacher_name')||'').trim();
    if(!name){setMessage('Nama kelas harus diisi.');return;}
    if(!teacherName){setMessage('Nama guru yang mengajar harus diisi.');return;}
    setUploading(true);
    try {
      const {error}=await supabase.from('classes').insert({name,teacher_id:isTeacher?session.user.id:null,teacher_name:teacherName});
      if(error)throw error;
      setMessage('Kelas berhasil dibuat. Klik kartu kelas untuk menambahkan materi.');
      setShowCreate(false);setCreateKind(null);await loadData();
    }catch(err){setMessage('Gagal membuat kelas: '+err.message);}
    finally{setUploading(false);}
  }
  async function deleteClass(c) {
    if (!canManage || (!isAdmin && c.teacher_id!==session.user.id) || uploading) return;
    setUploading(true);
    try {
      const checks=await Promise.all([
        supabase.from('courses').select('id',{count:'exact',head:true}).eq('class_id',c.id),
        supabase.from('assignments').select('id',{count:'exact',head:true}).eq('class_id',c.id),
        supabase.from('forum_posts').select('id',{count:'exact',head:true}).eq('class_id',c.id),
        supabase.from('class_members').select('student_id',{count:'exact',head:true}).eq('class_id',c.id),
        supabase.from('attendance').select('id',{count:'exact',head:true}).eq('class_id',c.id)
      ]);
      if(checks.some(x=>x.error))throw new Error('Tidak dapat memeriksa isi kelas. Penghapusan dibatalkan.');
      if(checks.some(x=>(x.count||0)>0)){setMessage('Kelas masih memiliki materi, tugas, diskusi, anggota, atau absensi. Demi keamanan data, kelas belum dapat dihapus.');return;}
      if(!window.confirm('Hapus kelas "'+c.name+'"? Tindakan ini tidak dapat dibatalkan.'))return;
      const {data,error}=await supabase.from('classes').delete().eq('id',c.id).select('id');
      if(error)throw error;
      if(!data?.length)throw new Error('Tidak ada kelas yang terhapus. Periksa izin akun.');
      if(openedClassId===c.id)setOpenedClassId(null);
      setMessage('Kelas berhasil dihapus.');await loadData();
    }catch(err){setMessage('Gagal menghapus kelas: '+err.message);}
    finally{setUploading(false);}
  }
  async function createCourse(e) {
    e.preventDefault();
    if (!canManage || uploading) return;
    if (isTeacher && !profile.subject_id) { setMessage('Minta Admin menetapkan mata pelajaran sebelum menambahkan materi.'); return; }

    const fd = new FormData(e.currentTarget);
    const file = fd.get('attachment');
    setUploading(true);

    try {
      if (file instanceof File && file.size > MAX_FILE_BYTES) {
        throw new Error('Ukuran file maksimal 20 MB.');
      }

      const { data, error } = await supabase
        .from('courses')
        .insert({
          title: fd.get('title'),
          description: fd.get('description'),
          class_id: fd.get('class_id') || null,
          subject_id: isTeacher ? profile.subject_id : (fd.get('subject_id') || null),
          created_by: session.user.id
        })
        .select('id')
        .single();

      if (error) throw error;

      if (file instanceof File && file.size > 0) {
        const path = await uploadLmsFile(
          file, 'courses', data.id
        );

        const { error: saveError } = await supabase
          .from('courses')
          .update({ attachment_path: path })
          .eq('id', data.id);

        if (saveError) throw saveError;
      }

      setMessage('Materi berhasil ditambahkan.');
      setShowCreate(false);
      await loadData();
    } catch (err) {
      setMessage(`Gagal menyimpan materi: ${err.message}`);
    } finally {
      setUploading(false);
    }
  }

  const MAX_FILE_BYTES = 20 * 1024 * 1024;
  async function uploadLmsFile(file, kind, assignmentId) {
    if (!file) return null;
    if (file.size > MAX_FILE_BYTES) throw new Error('Ukuran file maksimal 20 MB.');
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-100);
    const path = `${session.user.id}/${kind}/${assignmentId}/${crypto.randomUUID()}-${safeName}`;
    const { error } = await supabase.storage.from('lms-files').upload(path, file, {
      upsert: false, contentType: file.type || 'application/octet-stream'
    });
    if (error) throw error;
    return path;
  }
  async function downloadLmsFile(path) {
    if (!path) return;
    const { data, error } = await supabase.storage.from('lms-files').createSignedUrl(path, 60);
    if (error) { setMessage(`Gagal mengunduh: ${error.message}`); return; }
    window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  }
  
async function deleteCourse(course) {
  if (!isAdmin || uploading) return;

  const confirmed = window.confirm(
    `Yakin ingin menghapus materi "${course.title}"?`
  );

  if (!confirmed) return;

  setUploading(true);

  try {
    const { error } = await supabase
      .from('courses')
      .delete()
      .eq('id', course.id)
      .select('id')
      .single();

    if (error) throw error;

    setMessage('Materi berhasil dihapus.');
    await loadData();
  } catch (err) {
    setMessage(`Gagal menghapus materi: ${err.message}`);
  } finally {
    setUploading(false);
  }
}

  async function saveAttendance(e) {
    e.preventDefault();
    if (!canManage || uploading) return;
    const form = e.currentTarget;
    const fd = new FormData(form);
    const typedStudentName = String(fd.get('student_name') || '').trim();
    const normalizedStudentName = typedStudentName.toLocaleLowerCase('id-ID');
    const matchingStudents = users.filter(u => u.role === 'murid' &&
      String(u.full_name || '').trim().toLocaleLowerCase('id-ID') === normalizedStudentName);
    const student = matchingStudents.length === 1 ? matchingStudents[0] : null;
    const nisn = String(fd.get('nisn') || '').trim();
    if (!typedStudentName) { setMessage('Nama murid harus diisi.'); return; }
    if (matchingStudents.length > 1) { setMessage('Ada beberapa murid dengan nama yang sama. Gunakan nama lengkap yang berbeda atau ubah nama profil murid terlebih dahulu.'); return; }
    if (!student) { setMessage('Nama harus sesuai dengan nama akun murid yang sudah terdaftar di LMS.'); return; }
    if (!/^\d+$/.test(nisn)) {
  setMessage('NISN hanya boleh berisi angka.');
  return;
}
    const payload = {
      date: fd.get('date'),
      student_id: studentId,
      student_name: student.full_name || student.email || '',
      nisn,
      class_id: fd.get('class_id') || null,
      status: String(fd.get('status') || '').toLowerCase(),
      note: String(fd.get('note') || '').trim() || null
    };
    setUploading(true);
    try {
      const result = editingAttendance
        ? await supabase.from('attendance').update(payload).eq('id', editingAttendance.id).select('id')
        : await supabase.from('attendance').insert({ ...payload, recorded_by: session.user.id }).select('id');
      if (result.error) throw result.error;
      if (!result.data?.length) throw new Error('Tidak ada data berubah. Periksa izin update/insert di Supabase.');
      setMessage(editingAttendance ? 'Absensi berhasil diperbarui.' : 'Absensi berhasil disimpan.');
      setEditingAttendance(null);
      form.reset();
      await loadData();
    } catch (err) {
      setMessage(`Gagal menyimpan absensi: ${err.message}`);
    } finally { setUploading(false); }
  }

  async function saveStudentAttendance(e) {
    e.preventDefault();
    if (profile?.role !== 'murid' || uploading || !session?.user?.id) return;
    const form = e.currentTarget;
    const fd = new FormData(form);
    const today = new Date();
    const localDate = [today.getFullYear(), String(today.getMonth()+1).padStart(2,'0'), String(today.getDate()).padStart(2,'0')].join('-');
    const nisn = String(fd.get('nisn') || '').trim();
    const status = String(fd.get('status') || '');
    if (!/^[0-9]+$/.test(nisn)) { setMessage('NISN hanya boleh berisi angka.'); return; }
    if (!['hadir','izin','sakit'].includes(status)) { setMessage('Pilih status kehadiran yang valid.'); return; }
    if (attendance.some(a => a.student_id === session.user.id && a.date === localDate)) {
      setMessage('Absensi hari ini sudah tercatat. Hubungi admin jika perlu koreksi.');
      return;
    }
    setUploading(true);
    try {
      const { error } = await supabase.from('attendance').insert({
        date: localDate,
        student_id: session.user.id,
        student_name: profile.full_name || session.user.email || 'Murid',
        nisn,
        class_id: fd.get('class_id') || null,
        status,
        note: String(fd.get('note') || '').trim() || null,
        recorded_by: session.user.id
      });
      if (error) throw error;
      setMessage('Absensi kamu berhasil disimpan. Untuk perubahan, hubungi admin.');
      form.reset();
      await loadData();
    } catch (err) {
      setMessage('Gagal menyimpan absensi: ' + err.message + '. Pastikan SQL izin absensi murid sudah dijalankan di Supabase.');
    } finally { setUploading(false); }
  }

  async function deleteAttendance(item) {
    if (!isAdmin || uploading) return;
    if (!window.confirm(`Hapus absensi ${item.student_name || 'murid'} pada ${item.date}? Tindakan ini tidak dapat dibatalkan.`)) return;
    setUploading(true);
    try {
      const { data, error } = await supabase.from('attendance').delete().eq('id', item.id).select('id');
      if (error) throw error;
      if (!data?.length) throw new Error('Data tidak terhapus. Periksa izin delete di Supabase.');
      if (editingAttendance?.id === item.id) setEditingAttendance(null);
      setMessage('Absensi berhasil dihapus.');
      await loadData();
    } catch (err) { setMessage(`Gagal menghapus absensi: ${err.message}`); }
    finally { setUploading(false); }
  }

  async function createAssignment(e) {
    e.preventDefault();
    if (!canManage || uploading) return;
    if (isTeacher && !profile.subject_id) { setMessage('Minta Admin menetapkan mata pelajaran sebelum membuat tugas.'); return; }
    const fd = new FormData(e.currentTarget);
    const file = fd.get('attachment');
    setUploading(true);
    try {
      const { data, error } = await supabase.from('assignments').insert({
        title: fd.get('title'), description: fd.get('description'),
        due_at: fd.get('due_at') || null, class_name: fd.get('class_name') || null, subject_id: isTeacher ? profile.subject_id : (fd.get('subject_id') || null), created_by: session.user.id
      }).select('id').single();
      if (error) throw error;
      if (file instanceof File && file.size > 0) {
        const path = await uploadLmsFile(file, 'assignments', data.id);
        const { error: saveError } = await supabase.from('assignments')
          .update({ attachment_path: path }).eq('id', data.id);
        if (saveError) throw saveError;
      }
      setMessage('Tugas berhasil dibuat.'); setShowCreate(false); await loadData();
    } catch (err) { setMessage(`Gagal menyelesaikan pembuatan tugas: ${err.message}. Periksa apakah tugas sudah tersimpan sebelum mencoba lagi.`); }
    finally { setUploading(false); }
  }
  async function deleteAssignment(assignment) {
    if (!isAdmin || uploading) return;
    const confirmed = window.confirm(`Hapus tugas "${assignment.title}"?\n\nTindakan ini tidak dapat dibatalkan. Pastikan jawaban murid sudah dicadangkan.`);
    if (!confirmed) return;
    setUploading(true);
    try {
      const { error } = await supabase.from('assignments')
        .delete().eq('id', assignment.id).select('id').single();
      if (error) throw error;
      setMessage('Tugas berhasil dihapus dari database. File lampiran yang tersimpan perlu dibersihkan secara terpisah.');
      await loadData();
    } catch (err) {
      setMessage(`Gagal menghapus tugas: ${err.message}. Jika sudah ada pengumpulan murid, jangan hapus datanya sebelum dicadangkan.`);
    } finally {
      setUploading(false);
    }
  }

  async function submitAssignment(e, assignmentId) {
    e.preventDefault();
    if (uploading || canManage) return;
    const fd = new FormData(e.currentTarget);
    const file = fd.get('answer_file');
    const answer = String(fd.get('answer_text') || '').trim();
    if ((!file || !file.size) && !answer) { setMessage('Isi jawaban atau pilih file dahulu.'); return; }
    setUploading(true);
    try {
      const existing = submissions.find(s => s.assignment_id === assignmentId && s.student_id === session.user.id);
      let path = existing?.file_url || null;
      if (file instanceof File && file.size > 0) path = await uploadLmsFile(file, 'submissions', assignmentId);
      const payload = { answer_text: answer, file_url: path, submitted_at: new Date().toISOString() };
      const result = existing
        ? await supabase.from('submissions').update(payload).eq('id', existing.id)
        : await supabase.from('submissions').insert({ ...payload, assignment_id: assignmentId, student_id: session.user.id });
      if (result.error) throw result.error;
      setMessage('Jawaban berhasil dikumpulkan.'); await loadData();
    } catch (err) { setMessage(`Gagal mengumpulkan jawaban: ${err.message}`); }
    finally { setUploading(false); }
  }
  async function unsubmitAssignment(assignmentId) {
    if (uploading || canManage || !session?.user?.id) return;
    const existing = submissions.find(item => item.assignment_id === assignmentId && item.student_id === session.user.id);
    if (!existing) return;
    if (!window.confirm('Batalkan pengumpulan tugas ini? Jawaban yang sudah dikirim akan dihapus dari daftar pengumpulan. Kamu bisa mengumpulkan ulang.')) return;
    setUploading(true);
    try {
      const { data, error } = await supabase.from('submissions')
        .delete().eq('id', existing.id).eq('student_id', session.user.id).select('id');
      if (error) throw error;
      if (!data?.length) throw new Error('Tidak ada jawaban yang terhapus. Periksa izin pengumpulan tugas.');
      setMessage('Pengumpulan berhasil dibatalkan. Kamu dapat mengumpulkan tugas kembali.');
      await loadData();
    } catch (err) { setMessage('Gagal membatalkan pengumpulan: ' + err.message); }
    finally { setUploading(false); }
  }
  async function removeStudentSubmission(submission, assignment) {
    if (!canManage || uploading || !session?.user?.id) return;
    if (!isAdmin && assignment.created_by !== session.user.id) {
      setMessage('Guru hanya dapat mengelola pengumpulan pada tugas yang dibuatnya.');
      return;
    }
    const studentName = users.find(u => u.id === submission.student_id)?.full_name || 'murid ini';
    if (!window.confirm(`Hapus pengumpulan tugas dari ${studentName}? Murid dapat mengumpulkan ulang. Tindakan ini menghapus catatan pengumpulan, bukan file di penyimpanan.`)) return;
    setUploading(true);
    try {
      const { data, error } = await supabase.from('submissions')
        .delete().eq('id', submission.id).select('id');
      if (error) throw error;
      if (!data?.length) throw new Error('Pengumpulan tidak dapat dihapus. Periksa izin akun.');
      setMessage('Pengumpulan murid berhasil dihapus. Murid dapat mengumpulkan ulang.');
      await loadData();
    } catch (err) { setMessage('Gagal menghapus pengumpulan murid: ' + err.message); }
    finally { setUploading(false); }
  }
  async function createPost(e) {
    e.preventDefault(); if (isTeacher && !profile.subject_id) { setMessage('Minta Admin menetapkan mata pelajaran sebelum membuat diskusi.'); return; } const fd = new FormData(e.currentTarget);
    const { error } = await supabase.from('forum_posts').insert({ title: fd.get('title'), body: fd.get('body'), class_id: fd.get('class_id') || null, subject_id: isTeacher ? profile.subject_id : (fd.get('subject_id') || null), author_id: session.user.id });
    if (error) setMessage(error.message); else { setMessage('Diskusi berhasil dipublikasikan.'); setShowCreate(false); loadData(); }
  }
  async function replyToClassPost(e, postId) {
    e.preventDefault();
    if (!session?.user?.id || uploading) return;
    const form=e.currentTarget;
    const body=String(new FormData(form).get('reply')||'').trim();
    if (!body) return;
    setUploading(true);
    try {
      const {error}=await supabase.from('forum_replies').insert({post_id:postId,author_id:session.user.id,body});
      if(error)throw error;
      form.reset();
      setMessage('Balasan berhasil dikirim.');
      await loadData();
    }catch(err){setMessage('Gagal mengirim balasan: '+err.message);}
    finally{setUploading(false);}
  }
  async function deleteClassDiscussion(kind, item) {
    if (!session?.user?.id || uploading || !(isAdmin || item.author_id===session.user.id)) return;
    const isReply=kind==='reply';
    if(!window.confirm(isReply?'Hapus balasan ini?':'Hapus postingan diskusi ini beserta seluruh balasannya?'))return;
    setUploading(true);
    try {
      const table=isReply?'forum_replies':'forum_posts';
      const {data,error}=await supabase.from(table).delete().eq('id',item.id).select('id');
      if(error)throw error;
      if(!data?.length)throw new Error('Tidak memiliki izin menghapus komentar ini.');
      setMessage(isReply?'Balasan berhasil dihapus.':'Postingan diskusi berhasil dihapus.');
      await loadData();
    }catch(err){setMessage('Gagal menghapus: '+err.message);}
    finally{setUploading(false);}
  }
  async function deleteRegisteredUser(user) {
    if (!isAdmin || uploading || !user?.id || user.id === session.user.id) return;
    const name = user.full_name || user.email || 'pengguna ini';
    if (!window.confirm(`Hapus akun "${name}" secara permanen? Pengguna tidak akan bisa login lagi. Data absensi, nilai, pengumpulan tugas, serta postingan dan komentar yang ditulis akun tersebut dapat ikut terhapus. Materi dan tugas yang dibuatnya akan dipertahankan dan dialihkan ke akun admin kamu. Tindakan ini tidak dapat dibatalkan.`)) return;
    setUploading(true);
    try {
      const { data, error } = await supabase.functions.invoke('delete-user', {
        body: { userId: user.id }
      });
      if (error) {
        let detail = error.message || 'Permintaan gagal.';
        try {
          const body = await error.context?.json?.();
          if (body?.error) detail = body.error;
        } catch {}
        throw new Error(detail + ' Pastikan fungsi delete-user sudah dipasang di Supabase.');
      }
      if (data?.error) throw new Error(data.error);
      setMessage('Akun ' + name + ' berhasil dihapus.');
      await loadData();
      setUsers(current => {
        const remaining = current.filter(item => item.id !== user.id);
        setSummary(previous => ({ ...previous, users: remaining.length }));
        return remaining;
      });
    } catch (err) {
      setMessage('Gagal menghapus pengguna: ' + err.message);
    } finally {
      setUploading(false);
    }
  }

  async function changeRole(id, role) {
    const { error } = await supabase.from('profiles').update({role, ...(role !== 'guru' ? { subject_id: null } : {})}).eq('id',id);
    setMessage(error ? error.message : 'Peran pengguna diperbarui.'); if (!error) loadData();
  }
  async function saveStudentDetails(studentId, form) {
    if (!canManage || uploading) return;
    const fd=new FormData(form);
    const nisn=String(fd.get('nisn')||'').trim();
    if (!/^\\d+$/.test(nisn)) { setMessage('NISN hanya boleh berisi angka.'); return; }
    setUploading(true);
    const {error}=await supabase.rpc('update_student_academic_data',{p_student_id:studentId,p_nisn:nisn,p_class_name:String(fd.get('class_name')||'').trim()});
    setUploading(false);
    setMessage(error?'Gagal menyimpan data murid: '+error.message:'NISN dan kelas murid berhasil disimpan dan diselaraskan dengan riwayat absensi.');
    if(!error) await loadData();
  }

  async function assignTeacherSubject(teacherId, subjectId) {
    const { error } = await supabase.from('profiles').update({ subject_id: subjectId || null }).eq('id', teacherId).eq('role','guru');
    if (error) { setMessage('Gagal menetapkan mata pelajaran: '+error.message); return; }
    if (subjectId) {
      const updates = await Promise.all([
        supabase.from('courses').update({subject_id:subjectId}).eq('created_by',teacherId).is('subject_id',null),
        supabase.from('assignments').update({subject_id:subjectId}).eq('created_by',teacherId).is('subject_id',null),
        supabase.from('forum_posts').update({subject_id:subjectId}).eq('author_id',teacherId).is('subject_id',null)
      ]);
      const failed = updates.find(result=>result.error);
      if (failed) { setMessage('Mata pelajaran guru tersimpan, tetapi sebagian konten lama belum berhasil dikategorikan: '+failed.error.message); await loadData(); return; }
    }
    setMessage('Mata pelajaran guru berhasil diperbarui. Konten lama yang belum berkategori ikut disesuaikan.');
    await loadData();
  }
  async function saveSubject(e) {
    e.preventDefault(); if (!isAdmin || uploading) return;
    const form=e.currentTarget; const name=String(new FormData(form).get('name')||'').trim();
    if (!name) return;
    setUploading(true); const {error}=await supabase.from('subjects').insert({name}); setUploading(false);
    setMessage(error ? 'Gagal menambahkan mata pelajaran: '+error.message : 'Mata pelajaran berhasil ditambahkan.');
    if (!error) { form.reset(); await loadData(); }
  }
  async function renameSubject(subject) {
    if (!isAdmin || uploading) return;
    const name=window.prompt('Ubah nama mata pelajaran:', subject.name);
    if (name===null) return;
    const clean=name.trim(); if (!clean) { setMessage('Nama mata pelajaran tidak boleh kosong.'); return; }
    setUploading(true); const {error}=await supabase.from('subjects').update({name:clean}).eq('id',subject.id); setUploading(false);
    setMessage(error ? 'Gagal mengubah mata pelajaran: '+error.message : 'Nama mata pelajaran berhasil diubah.'); if (!error) await loadData();
  }
  async function deleteSubject(subject) {
    if (!isAdmin || uploading) return;
    if (!window.confirm('Hapus mata pelajaran '+subject.name+'? Guru yang mengampu akan menjadi belum ditetapkan. Data pembelajaran lama tetap tersimpan.')) return;
    setUploading(true); const {error}=await supabase.from('subjects').delete().eq('id',subject.id); setUploading(false);
    setMessage(error ? 'Gagal menghapus mata pelajaran: '+error.message : 'Mata pelajaran dihapus.'); if (!error) await loadData();
  }

  async function saveMyProfile(e) {
    e.preventDefault();
    if (!session || profileBusy) return;
    const name = String(new FormData(e.currentTarget).get('full_name') || '').trim();
    if (!name || name.length > 120) { setProfileFeedback('Nama harus diisi (maksimal 120 karakter).'); return; }
    setProfileBusy(true); setProfileFeedback('');
    try {
      const { data, error } = await supabase.from('profiles').update({ full_name: name }).eq('id', session.user.id).select('id,full_name').single();
      if (error) throw error;
      setProfile(prev => ({ ...prev, full_name: data.full_name }));
      setUsers(prev => prev.map(u => u.id === session.user.id ? { ...u, full_name: data.full_name } : u));
      setProfileDialog(null); setMessage('Nama profil berhasil diperbarui.');
    } catch (err) { setProfileFeedback('Gagal memperbarui profil: ' + err.message); }
    finally { setProfileBusy(false); }
  }

  async function saveMyPassword(e) {
    e.preventDefault();
    if (profileBusy) return;
    const fd = new FormData(e.currentTarget);
    const password = String(fd.get('password') || '');
    const confirm = String(fd.get('confirm_password') || '');
    if (password.length < 8) { setProfileFeedback('Password minimal 8 karakter.'); return; }
    if (password !== confirm) { setProfileFeedback('Konfirmasi password tidak sama.'); return; }
    setProfileBusy(true); setProfileFeedback('');
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setProfileDialog(null); setMessage('Password berhasil diperbarui.');
    } catch (err) { setProfileFeedback('Gagal mengubah password: ' + err.message + '. Jika diminta verifikasi ulang, ikuti instruksi email dari Supabase.'); }
    finally { setProfileBusy(false); }
  }

  function openProfileDialog(kind) {
    setProfileMenuOpen(false);
    setProfileFeedback('');
    setProfileDialog(kind);
  }

  const isAdmin = profile?.role === 'admin';
  const isTeacher = profile?.role === 'guru';
  const canManage = isAdmin || isTeacher;
  // Guru hanya menilai tugas yang dibuatnya atau tugas pada kelas yang dia ampu.
  const gradeAssignments = assignments.filter(a => (isAdmin || (isTeacher && a.subject_id === profile?.subject_id) || a.created_by === session?.user?.id || (a.class_id && classes.some(cl => cl.id === a.class_id && cl.teacher_id === session?.user?.id))) && (!isTeacher || a.subject_id === profile?.subject_id));
  const filteredUsers = useMemo(()=>users.filter(u=>(u.full_name||'').toLowerCase().includes(search.toLowerCase())||(u.email||'').toLowerCase().includes(search.toLowerCase())),[users,search]);
  const roleFilteredUsers = filteredUsers.filter(u => u.role === (active === 'Data Guru' ? 'guru' : 'murid'));

  const teacherSubjectAssignmentIds = new Set(assignments.filter(a=>a.subject_id===profile?.subject_id).map(a=>a.id));
  const teacherRelevantStudentIds = new Set(submissions.filter(s=>teacherSubjectAssignmentIds.has(s.assignment_id)).map(s=>s.student_id));
  const visibleGradeStudents = users.filter(u=>u.role==='murid' && (isAdmin || (isTeacher && teacherRelevantStudentIds.has(u.id))));
  const taskGradeRows = grades.filter(g=>isAdmin || (isTeacher && teacherSubjectAssignmentIds.has(g.assignment_id))).map(g => {
    const student = users.find(u => u.id === g.student_id);
    const assignment = assignments.find(a => a.id === g.assignment_id);
    return { ...g, studentName: student?.full_name || student?.email || 'Murid', className: student?.class_name || classes.find(c=>c.id===student?.class_id)?.name || 'Belum diatur', assignmentTitle: assignment?.title || 'Tugas / Kuis' };
  }).filter(g => Number.isFinite(Number(g.score)));
  const studentGradeSummary = visibleGradeStudents.map(student=>{
    const rows=taskGradeRows.filter(g=>g.student_id===student.id);
    const className=student.class_name||classes.find(c=>c.id===student.class_id)?.name||'Belum diatur';
    return {id:student.id,name:student.full_name||student.email||'Murid',className,count:rows.length,average:rows.length?rows.reduce((sum,g)=>sum+Number(g.score),0)/rows.length:null};
  }).sort((a,b)=>a.className.localeCompare(b.className,'id')||a.name.localeCompare(b.name,'id'));
  const classGradeSummary=Object.values(studentGradeSummary.reduce((acc,s)=>{
    if(!acc[s.className])acc[s.className]={className:s.className,students:0,gradedStudents:0,count:0,total:0};
    acc[s.className].students++;
    if(s.average!==null){acc[s.className].gradedStudents++;acc[s.className].count+=s.count;acc[s.className].total+=s.average;}
    return acc;
  },{})).map(c=>({...c,average:c.gradedStudents?c.total/c.gradedStudents:null}));
  const gradeStatsRows = gradeStatsMode === 'student'
    ? taskGradeRows
    : Object.values(taskGradeRows.reduce((acc,g)=>{const key=g.className; if(!acc[key])acc[key]={studentName:key,className:key,assignmentTitle:'Rata-rata kelas',scoreTotal:0,count:0};acc[key].scoreTotal+=Number(g.score);acc[key].count+=1;return acc;},{})).map(g=>({...g,score:g.scoreTotal/g.count}));
  const sortedGradeScores = gradeStatsRows.map(g=>Number(g.score)).sort((a,b)=>a-b);
  const percentileValue = Math.max(0,Math.min(100,Number(gradePercentile)||0));
  const percentileScore = sortedGradeScores.length ? sortedGradeScores[Math.max(0,Math.ceil(percentileValue/100*sortedGradeScores.length)-1)] : null;
  const gradeMean = sortedGradeScores.length ? sortedGradeScores.reduce((a,b)=>a+b,0)/sortedGradeScores.length : 0;
  const gradeMedian = sortedGradeScores.length ? (sortedGradeScores.length%2 ? sortedGradeScores[(sortedGradeScores.length-1)/2] : (sortedGradeScores[sortedGradeScores.length/2-1]+sortedGradeScores[sortedGradeScores.length/2])/2) : 0;
  const gradeCounts = sortedGradeScores.reduce((acc,n)=>({...acc,[n]:(acc[n]||0)+1}),{});
  const gradeMode = sortedGradeScores.length ? Number(Object.keys(gradeCounts).sort((a,b)=>gradeCounts[b]-gradeCounts[a]||Number(a)-Number(b))[0]) : 0;
  const gradeVariance = sortedGradeScores.length ? sortedGradeScores.reduce((sum,n)=>sum+(n-gradeMean)**2,0)/sortedGradeScores.length : 0;
  const gradeStdDev = Math.sqrt(gradeVariance);
  const gradeQuantile = q => {if(!sortedGradeScores.length)return 0;const pos=(sortedGradeScores.length-1)*q;const lo=Math.floor(pos),hi=Math.ceil(pos);return sortedGradeScores[lo]+(sortedGradeScores[hi]-sortedGradeScores[lo])*(pos-lo);};
  const gradeRange = sortedGradeScores.length ? sortedGradeScores[sortedGradeScores.length-1]-sortedGradeScores[0] : 0;

  const visibleCourses = isTeacher ? courses.filter(item => item.subject_id && item.subject_id === profile.subject_id) : courses;
  const visibleAssignments = isTeacher ? assignments.filter(item => item.subject_id && item.subject_id === profile.subject_id) : assignments;
  const visiblePosts = isTeacher ? posts.filter(item => item.subject_id && item.subject_id === profile.subject_id) : posts;
  const visibleClasses = isTeacher ? classes.filter(item => item.teacher_id === session.user.id) : classes;

  if (loading) return <div className="loading"><div className="spinner"/>Memuat Fun Learning Adventure…</div>;
  if (!supabase) return <SetupNotice/>;
  if (!session) return <Auth onLogin={setSession}/>;
  if (!profile) return <div className="loading"><div className="spinner"/><div><b>Akun belum memiliki profil LMS.</b><p>Pastikan SQL setup sudah dijalankan. Jika baru mendaftar, minta Admin menetapkan peran.</p><button className="secondary" onClick={logout}>Keluar</button>{message && <p>{message}</p>}</div></div>;

  const openedClass = classes.find(c => c.id === openedClassId);
  const pageTitle = active;
  const openCreate = () => { setCreateKind(active==='Kelas & Materi'?'class':active==='Tugas & Kuis'?'assignment':'post'); setShowCreate(true); };
  const iconFor = (name) => { const I = ({Dashboard:LayoutDashboard,'Data Guru':Users,'Data Murid':GraduationCap,'Kelas & Materi':BookOpen,'Jadwal Pembelajaran':CalendarCheck,'Tugas & Kuis':ClipboardCheck,Absensi:CalendarCheck,'Forum Diskusi':MessageCircle,'Laporan Akademik':BarChart3,'Nilai Siswa':Award,Pengaturan:Settings})[name]||LayoutDashboard; return <I size={19}/>; };

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?'open':''}`}><div className="sidebar-topline"><Brand/></div><div className="workspace"><div className="workspace-dot"/><div><b>Fun Learning Adventure</b><small>{isAdmin?'Administrator':isTeacher?'Panel Guru':'Area Murid'}</small></div></div>
      <nav id="sidebar-menu-list" hidden={!sidebarMenuOpen} style={{display:sidebarMenuOpen?undefined:'none'}}>{menu.filter(([n])=>isAdmin || (isTeacher ? !['Data Guru','Pengaturan','Aktivitas Login'].includes(n) : ['Dashboard','Kelas & Materi','Tugas & Kuis','Absensi','Forum Diskusi','Nilai Siswa'].includes(n))).map(([n,I])=><button key={n} className={`nav-item ${active===n?'selected':''}`} onClick={()=>{setActive(n);setMobileNav(false)}}><I size={18}/><span>{n}</span>{isAdmin&&n==='Data Guru'&&<em>{users.filter(u=>u.role==='guru').length}</em>}{isAdmin&&n==='Data Murid'&&<em>{users.filter(u=>u.role==='murid').length}</em>}</button>)}</nav>
      <div className="sidebar-bottom"><button type="button" className="sidebar-user-card" onClick={()=>setSidebarMenuOpen(open=>!open)} aria-expanded={sidebarMenuOpen} aria-controls="sidebar-menu-list" title={sidebarMenuOpen?'Sembunyikan menu':'Tampilkan menu'}><div className="avatar">{(profile.full_name||session.user.email||'U').slice(0,1).toUpperCase()}</div><div className="profile-text"><b>{profile.full_name||'Pengguna'}</b><small>{session.user.email}</small><span className="role-chip">{isAdmin?'Administrator':isTeacher?'Guru':'Murid'}</span></div><ChevronDown className="profile-menu-chevron" size={18} style={{transform:sidebarMenuOpen?'rotate(0deg)':'rotate(180deg)',transition:'transform .2s ease'}}/></button></div>
    </aside>
    {mobileNav&&<div className="scrim" onClick={()=>setMobileNav(false)}/>}
    <main className="main"><header className="topbar"><button className="icon-button mobile-menu" onClick={()=>setMobileNav(!mobileNav)}><Menu/></button><div className="breadcrumb"><Home size={20} strokeWidth={2}/><span>Fun Learning Adventure</span><i>/</i><b>{pageTitle}</b></div><div className="top-actions"><Notifications supabase={supabase} userId={session.user.id} role={profile.role} onNavigate={(page)=>{setActive(page);setProfileMenuOpen(false);}}/><div style={{position:'relative'}}>
      <button type="button" onClick={()=>setProfileMenuOpen(v=>!v)} aria-expanded={profileMenuOpen} aria-haspopup="menu" aria-label="Buka menu profil" style={{display:'flex',alignItems:'center',gap:10,background:'transparent',border:'1px solid #e2e8f0',borderRadius:24,padding:'5px 10px 5px 5px',cursor:'pointer',color:'#24364f'}}>
        <div className="avatar small">{(profile.full_name||'U').slice(0,1).toUpperCase()}</div><span style={{fontSize:13,fontWeight:600,maxWidth:150,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{profile.full_name||'Profil Saya'}</span><ChevronDown size={15}/>
      </button>
      {profileMenuOpen && <><button type="button" aria-label="Tutup menu profil" onClick={()=>setProfileMenuOpen(false)} style={{position:'fixed',inset:0,border:0,background:'transparent',zIndex:1000,cursor:'default'}}/><div role="menu" style={{position:'absolute',right:0,top:'calc(100% + 10px)',width:270,zIndex:1001,background:'#fff',border:'1px solid #e2e8f0',borderRadius:14,boxShadow:'0 14px 40px rgba(18,35,61,.16)',padding:10}}>
        <div style={{padding:'10px 12px',borderBottom:'1px solid #edf1f7',marginBottom:6}}><b style={{display:'block',fontSize:14}}>{profile.full_name||'Pengguna'}</b><small style={{display:'block',color:'#64748b',overflowWrap:'anywhere'}}>{session.user.email}</small><small style={{color:'#64748b',textTransform:'capitalize'}}>{profile.role}</small></div>
        <button type="button" role="menuitem" onClick={()=>openProfileDialog('edit')} style={{display:'flex',alignItems:'center',gap:12,width:'100%',border:0,background:'transparent',padding:12,textAlign:'left',cursor:'pointer',color:'#253653',borderRadius:8}}><UserRound size={18}/> Edit Profil</button>
        <button type="button" role="menuitem" onClick={()=>openProfileDialog('password')} style={{display:'flex',alignItems:'center',gap:12,width:'100%',border:0,background:'transparent',padding:12,textAlign:'left',cursor:'pointer',color:'#253653',borderRadius:8}}><KeyRound size={18}/> Ubah Password</button>
        <button type="button" role="menuitem" onClick={()=>{setProfileMenuOpen(false);logout()}} style={{display:'flex',alignItems:'center',gap:12,width:'100%',border:0,background:'transparent',padding:12,textAlign:'left',cursor:'pointer',color:'#b42318',borderTop:'1px solid #edf1f7',marginTop:5}}><LogOut size={18}/> Log Out</button>
      </div></>}
    </div></div></header>
      <div className="content">{active!=='Dashboard'&&<div className="page-heading"><div><div className="eyebrow">RUANG KERJA {isAdmin?'ADMIN':isTeacher?'GURU':'MURID'}</div><h1>{active}</h1><p>{`Kelola ${active.toLowerCase()} Fun Learning Adventure.`}</p></div>{active==='Jadwal Pembelajaran'&&isAdmin&&<button className="primary" onClick={()=>{setScheduleDraft(null);setShowScheduleForm(true)}}><Plus size={17}/> Tambah Jadwal</button>}{canManage&&['Kelas & Materi','Tugas & Kuis','Forum Diskusi'].includes(active)&&<button className="primary" onClick={openCreate}><Plus size={17}/> Tambah {active==='Kelas & Materi'?'Kelas':active==='Tugas & Kuis'?'Tugas':'Diskusi'}</button>}</div>}
      {message&&<div className="toast"><CheckCircle2 size={17}/>{message}<button onClick={()=>setMessage('')}><X size={16}/></button></div>}
      {active==='Jadwal Pembelajaran'&&<section className="panel" style={{padding:20,borderRadius:18,background:'#fff',border:'1px solid #e7edf5'}}>
        {isAdmin&&showScheduleForm&&<form onSubmit={saveSchedule} style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',gap:14,marginBottom:24,padding:18,borderRadius:14,background:'#f8fbff'}}>
          <div style={{gridColumn:'1/-1',display:'flex',justifyContent:'space-between',alignItems:'center'}}><h3 style={{margin:0}}>{scheduleDraft?'Edit Jadwal':'Tambah Jadwal Pembelajaran'}</h3><button type="button" className="secondary" onClick={()=>{setShowScheduleForm(false);setScheduleDraft(null)}}>Batal</button></div>
          <label>Mata pelajaran<input name="subject" required defaultValue={scheduleDraft?.subject||''} placeholder="Contoh: Matematika"/></label>
          <label>Tanggal pembelajaran<input name="lesson_date" type="date" required defaultValue={scheduleDraft?.lesson_date||''}/></label>
          <label>Jam mulai<input name="start_time" type="time" required defaultValue={scheduleDraft?.start_time?.slice(0,5)||''}/></label>
          <label>Jam selesai<input name="end_time" type="time" required defaultValue={scheduleDraft?.end_time?.slice(0,5)||''}/></label>
          <label>Guru pengajar<select name="teacher_id" required defaultValue={scheduleDraft?.teacher_id||''}><option value="">Pilih guru</option>{users.filter(u=>u.role==='guru').map(u=><option key={u.id} value={u.id}>{u.full_name||u.email}</option>)}</select></label>
          <label>Kelas<select name="class_id" required defaultValue={scheduleDraft?.class_id||''}><option value="">Pilih kelas</option>{classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label style={{gridColumn:'1/-1'}}>Topik / materi<input name="topic" defaultValue={scheduleDraft?.topic||''} placeholder="Topik yang akan dipelajari"/></label>
          <label style={{gridColumn:'1/-1'}}>Link pembelajaran (opsional)<input name="meeting_url" type="url" defaultValue={scheduleDraft?.meeting_url||''} placeholder="https://..."/></label>
          <div style={{gridColumn:'1/-1'}}><button className="primary" disabled={uploading}><Plus size={16}/>{uploading?'Menyimpan…':scheduleDraft?'Simpan Perubahan':'Simpan Jadwal'}</button></div>
        </form>}
        {studySchedules.length===0?<div style={{textAlign:'center',padding:36,color:'#64748b'}}><CalendarCheck size={36}/><h3>Belum ada jadwal pembelajaran</h3><p>{isAdmin?'Tambahkan jadwal pertama melalui tombol Tambah Jadwal.':'Jadwal yang ditugaskan kepada akunmu akan muncul di sini.'}</p></div>:<div style={{overflowX:'auto'}}><table style={{width:'100%',borderCollapse:'collapse',minWidth:760}}><thead><tr style={{textAlign:'left',background:'#f4f7fb'}}>{['Tanggal','Waktu','Mata Pelajaran / Topik','Kelas','Guru','Link','Aksi'].map(h=><th key={h} style={{padding:12,borderBottom:'1px solid #e5eaf1'}}>{h}</th>)}</tr></thead><tbody>{studySchedules.map(item=>{const className=classes.find(c=>c.id===item.class_id)?.name||'Kelas';return <tr key={item.id}><td style={{padding:12,borderBottom:'1px solid #edf1f5',whiteSpace:'nowrap'}}>{new Date(item.lesson_date+'T00:00:00').toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'})}</td><td style={{padding:12,borderBottom:'1px solid #edf1f5',whiteSpace:'nowrap'}}>{String(item.start_time).slice(0,5)}–{String(item.end_time).slice(0,5)}</td><td style={{padding:12,borderBottom:'1px solid #edf1f5'}}><b>{item.subject}</b>{item.topic&&<div style={{fontSize:12,color:'#64748b',marginTop:4}}>{item.topic}</div>}</td><td style={{padding:12,borderBottom:'1px solid #edf1f5'}}>{className}</td><td style={{padding:12,borderBottom:'1px solid #edf1f5'}}>{item.teacher_name}</td><td style={{padding:12,borderBottom:'1px solid #edf1f5'}}>{item.meeting_url?<a href={item.meeting_url} target="_blank" rel="noreferrer">Buka link</a>:'—'}</td><td style={{padding:12,borderBottom:'1px solid #edf1f5',whiteSpace:'nowrap'}}>{isAdmin&&<><button type="button" className="secondary" onClick={()=>{setScheduleDraft(item);setShowScheduleForm(true)}}>Edit</button> <button type="button" className="secondary" onClick={()=>deleteSchedule(item)}>Hapus</button></>}</td></tr>})}</tbody></table></div>}
      </section>}
      {active==='Dashboard'&&<div className="dashboard-adventure">
        <section className="adventure-hero">
          <div className="adventure-hero-copy">
            <h2>Selamat Datang, {((profile.full_name||'Pengguna').split(' ')[0])}! <span aria-hidden="true">👋</span></h2>
            <p>Kelola pembelajaran dan pantau aktivitas di Fun Learning Adventure.</p>
          </div>
        </section>
        <div className="section-head adventure-section-head"><h3>Ringkasan LMS <span aria-hidden="true">✨</span></h3><span>Data yang dapat kamu akses</span></div>
        <div className="stat-grid adventure-stats">{(isAdmin?[['Total Pengguna',summary.users,Users],['Kelas Tersedia',summary.classes,BookOpen],['Tugas Dibuat',summary.assignments,ClipboardCheck],['Catatan Absensi',summary.attendance,CalendarCheck]]:[['Kelas Tersedia',summary.classes,BookOpen],['Tugas Tersedia',summary.assignments,ClipboardCheck],['Catatan Absensi',summary.attendance,CalendarCheck],['Nilai Tercatat',grades.length,BarChart3]]).map(([label,value,I],i)=><div className="stat-card adventure-stat" key={label}><div className={`stat-icon adventure-tone-${i}`}><I size={25}/></div><div><span>{label}</span><strong>{value}</strong></div></div>)}</div>
        <div className="section-head adventure-section-head"><h3>Akses Cepat <span aria-hidden="true">✨</span></h3></div>
        <div className="adventure-shortcuts">
          {[[BookOpen,'Kelas & Materi','Kelola materi pembelajaran','shortcut-sky'],[ClipboardCheck,'Tugas & Kuis','Buat dan kerjakan tugas serta kuis','shortcut-sun'],[CalendarCheck,'Absensi','Catat kehadiran peserta didik','shortcut-mint'],[MessageCircle,'Forum Diskusi','Berdiskusi dan berbagi ide','shortcut-lilac']].map(([I,label,desc,tone])=><button type="button" key={label} className={`adventure-shortcut ${tone}`} onClick={()=>{setActive(label);setOpenedClassId(null)}}><span className="shortcut-illustration"><img src={label==='Kelas & Materi'?'/fla-shortcut-book.svg':label==='Tugas & Kuis'?'/fla-shortcut-task.svg':label==='Absensi'?'/fla-shortcut-calendar.svg':'/fla-shortcut-chat.svg'} alt="" /></span><b>{label}</b><small>{desc}</small><span className="shortcut-arrow">→</span></button>)}
        </div>
        <div className="dashboard-grid adventure-bottom-grid">
          <section className="panel adventure-panel"><div className="panel-head"><div><h3><span className="panel-emoji">☷</span> Aktivitas Terbaru</h3><p>Ringkasan kegiatan</p></div><button className="text-button" onClick={()=>setActive('Tugas & Kuis')}>Lihat Semua</button></div>
            {visibleCourses.slice(0,1).map(c=><div className="list-row adventure-list-row" key={c.id}><div className="row-icon adventure-row-blue"><BookOpen size={19}/></div><div className="row-copy"><b>Materi baru ditambahkan</b><small>{c.title}</small></div><span className="activity-time">Terbaru</span></div>)}
            {visibleAssignments.slice(0,1).map(a=><div className="list-row adventure-list-row" key={a.id}><div className="row-icon adventure-row-yellow"><ClipboardCheck size={19}/></div><div className="row-copy"><b>Tugas baru dibuat</b><small>{a.title}</small></div><span className="activity-time">{a.due_at?new Date(a.due_at).toLocaleDateString('id-ID'):'Baru'}</span></div>)}
            {isAdmin&&users.filter(u=>u.id!==session.user.id).slice(0,1).map(u=><div className="list-row adventure-list-row" key={u.id}><div className="row-icon adventure-row-purple"><Users size={19}/></div><div className="row-copy"><b>Pengguna terdaftar</b><small>{u.full_name||u.email||'Pengguna baru'}</small></div><span className="activity-time">Anggota</span></div>)}
            {!courses.length&&!assignments.length&&(!isAdmin||users.length<=1)&&<div className="empty">Aktivitas pembelajaran akan muncul di sini.</div>}
          </section>
          <section className="panel adventure-panel adventure-announcements"><div className="panel-head"><div><h3><span className="panel-emoji">📣</span> Pengumuman</h3><p>Informasi penting kelas</p></div><button className="text-button" onClick={()=>setActive('Forum Diskusi')}>Lihat Semua</button></div>
            {posts.slice(0,1).map(p=><div className="announcement-card" key={p.id}><b>{p.title||'Informasi terbaru'}</b><p>{p.body}</p><small>{users.find(u=>u.id===p.author_id)?.full_name||'Tim Fun Learning Adventure'}</small></div>)}
            {!posts.length&&<div className="announcement-card announcement-empty"><b>Simak Informasi Terbaru!</b><p>Cek pengumuman penting terkait kegiatan pembelajaran di sini.</p><span aria-hidden="true">📢</span></div>}
          </section>
        </div>
      </div>}
      {active==='Kelas & Materi' && openedClass && <div className="classroom-overlay"><section className="classroom-detail"><button className="secondary" type="button" onClick={()=>setOpenedClassId(null)}>← Kembali ke semua kelas</button><div className="classroom-banner"><span>RUANG KELAS · BELAJAR BERSAMA</span><h2>{openedClass.name}</h2><p>Materi, tugas, pengumuman, dan diskusi kelas.</p></div>{canManage && <button type="button" className="primary" style={{justifySelf:'start'}} onClick={()=>{setCreateKind('material');setShowCreate(true)}}><Plus size={16}/> Tambah Materi ke Kelas Ini</button>}<div className="classroom-tabs">{[['stream','Beranda'],['materi','Materi'],['diskusi','Diskusi']].map(([key,label])=><button type="button" key={key} className={classTab===key?'selected':''} onClick={()=>setClassTab(key)}>{label}</button>)}</div>
        {classTab==='stream' && <div className="classroom-feed"><div className="classroom-feed-main">{canManage && <form className="classroom-post-form" onSubmit={async e=>{e.preventDefault();const form=e.currentTarget;const fd=new FormData(form);const body=String(fd.get('body')||'').trim();if(!body)return;setUploading(true);const {error}=await supabase.from('forum_posts').insert({title:'Pengumuman kelas',body,class_id:openedClass.id,subject_id:isTeacher?profile.subject_id:null,author_id:session.user.id});setUploading(false);if(error)setMessage('Gagal membuat pengumuman: '+error.message);else{form.reset();setMessage('Pengumuman berhasil diposting.');await loadData();}}}><h3>Buat pengumuman kelas</h3><textarea name="body" required rows="3" placeholder="Tulis pengumuman untuk kelas ini…"/><button className="primary" disabled={uploading}>Posting pengumuman</button></form>}{posts.filter(p=>p.class_id===openedClass.id).map(p=><article key={p.id} className="classroom-feed-post"><b>{users.find(u=>u.id===p.author_id)?.full_name||'Pengguna'}</b><small>{p.created_at?new Date(p.created_at).toLocaleString('id-ID'):''}</small><h3>{p.title}</h3><p>{p.body}</p></article>)}{!posts.some(p=>p.class_id===openedClass.id)&&<div className="panel empty">Belum ada pengumuman. Mulai diskusi melalui tab Diskusi.</div>}</div><aside className="classroom-upcoming"><h3>Tugas kelas</h3><p className="classroom-reminder-intro">Pengingat tugas untuk murid di kelas ini.</p>{assignments.filter(a=>a.class_id===openedClass.id).sort((a,b)=>(a.due_at?new Date(a.due_at).getTime():Infinity)-(b.due_at?new Date(b.due_at).getTime():Infinity)).slice(0,5).map(a=><div className="classroom-reminder" key={a.id}><strong>{a.title}</strong><small>{a.due_at?'Tenggat: '+new Date(a.due_at).toLocaleString('id-ID'):'Tanpa tenggat'}</small><button type="button" className="secondary" onClick={()=>{setClassworkSearch(a.title);setClassworkFilter('semua');setActive('Tugas & Kuis');setOpenedClassId(null)}}>Lihat tugas →</button></div>)}{!assignments.some(a=>a.class_id===openedClass.id)&&<p>Belum ada tugas untuk kelas ini.</p>}</aside></div>}
        {classTab==='materi' && <div className="classroom-feed-main"><div className="classroom-feed-post"><h3>Materi kelas</h3>{courses.filter(c=>c.class_id===openedClass.id && (!isTeacher || c.subject_id===profile.subject_id)).map(c=><div key={c.id} className="classroom-item"><BookOpen size={20}/><div><b>{c.title}</b><p>{c.description||'Materi pembelajaran'}</p><small>{subjects.find(subject=>subject.id===c.subject_id)?.name||'Mata pelajaran belum ditentukan'}</small></div>{c.attachment_path&&<button className="secondary" onClick={()=>downloadLmsFile(c.attachment_path)}>Unduh</button>}{canManage&&(isAdmin||c.created_by===session.user.id)&&<button type="button" className="secondary" disabled={uploading} onClick={()=>deleteCourse(c)} style={{color:'#b42318',borderColor:'#fecdca'}}>Hapus materi</button>}</div>)}{!courses.some(c=>c.class_id===openedClass.id)&&<p>Belum ada materi yang ditautkan ke kelas ini.</p>}</div></div>}
        {classTab==='diskusi' && <div className="classroom-feed-main"><form className="classroom-post-form" onSubmit={async e=>{e.preventDefault();const form=e.currentTarget;const fd=new FormData(form);const body=String(fd.get('body')||'').trim();if(!body)return;setUploading(true);const {error}=await supabase.from('forum_posts').insert({title:'Diskusi kelas',body,class_id:openedClass.id,subject_id:isTeacher?profile.subject_id:null,author_id:session.user.id});setUploading(false);if(error)setMessage('Gagal mengirim komentar: '+error.message);else{form.reset();setMessage('Komentar berhasil dikirim.');await loadData();}}}><h3>Ruang diskusi {openedClass.name}</h3><p>Guru dan murid dapat bertanya, berbagi pendapat, dan berdiskusi.</p><textarea name="body" rows="3" required placeholder="Tulis komentar atau pertanyaan…"/><button className="primary" disabled={uploading}>Kirim komentar</button></form>{posts.filter(p=>p.class_id===openedClass.id).map(p=><article className="classroom-feed-post" key={p.id}>
          <div className="classroom-post-header"><div><b>{users.find(u=>u.id===p.author_id)?.full_name||'Pengguna'}</b><small>{p.created_at?new Date(p.created_at).toLocaleString('id-ID'):''}</small></div>{(isAdmin||p.author_id===session.user.id)&&<button type="button" className="secondary classroom-delete-button" disabled={uploading} onClick={()=>deleteClassDiscussion('post',p)}><Trash2 size={14}/> Hapus postingan</button>}</div>
          <p>{p.body}</p>
          <div className="classroom-replies"><h4>Balasan ({forumReplies.filter(reply=>reply.post_id===p.id).length})</h4>
          {forumReplies.filter(reply=>reply.post_id===p.id).map(reply=><div className="classroom-reply" key={reply.id}><div className="classroom-post-header"><div><b>{users.find(u=>u.id===reply.author_id)?.full_name||'Pengguna'}</b><small>{reply.created_at?new Date(reply.created_at).toLocaleString('id-ID'):''}</small></div>{(isAdmin||reply.author_id===session.user.id)&&<button type="button" className="secondary classroom-delete-button" disabled={uploading} onClick={()=>deleteClassDiscussion('reply',reply)}><Trash2 size={14}/> Hapus</button>}</div><p>{reply.body}</p></div>)}
          <form className="classroom-reply-form" onSubmit={e=>replyToClassPost(e,p.id)}><textarea name="reply" rows="2" required maxLength={4000} placeholder="Tulis balasan untuk postingan ini…"/><button type="submit" className="primary" disabled={uploading}>Kirim balasan</button></form>
          </div>
        </article>)}{!posts.some(p=>p.class_id===openedClass.id)&&<div className="panel empty">Belum ada komentar di kelas ini.</div>}</div>}
      </section></div>}
      {(active==='Data Guru'&&isAdmin||active==='Data Murid'&&(isAdmin||isTeacher))&&<section className="panel"><div className="panel-head"><div><h3>{active}</h3><p>{active==='Data Guru'?'Daftar akun yang login sebagai Guru.':'Daftar akun murid yang terdaftar.'}{isAdmin?' Perubahan peran akan otomatis memindahkan akun ke daftar sesuai perannya.':' Guru dapat melihat data murid, tetapi tidak dapat mengubah peran atau menghapus akun.'}</p></div><div className="searchbox"><Search size={16}/><input placeholder="Cari nama atau email…" value={search} onChange={e=>setSearch(e.target.value)}/></div></div><div className="table-wrap"><table><thead><tr><th>Nama</th><th>Email</th>{active==='Data Murid'&&<><th>NISN Terakhir</th><th>Kelas Terakhir</th>{canManage&&<th>Ubah Data Absensi</th>}</>}{isAdmin&&<th>Peran Login</th>}{isAdmin&&active==='Data Guru'&&<th>Mata Pelajaran</th>}<th>Terdaftar</th>{isAdmin&&<th>Aksi</th>}</tr></thead><tbody>{roleFilteredUsers.map(u=><tr key={u.id}><td><b>{u.full_name||'—'}</b></td><td>{u.email||'—'}</td>{active==='Data Murid'&&<><td>{u.nisn||'—'}</td><td>{u.class_name||classes.find(c=>c.id===u.class_id)?.name||'—'}</td>{canManage&&<td><form id={'student-data-'+u.id} onSubmit={e=>{e.preventDefault();saveStudentDetails(u.id,e.currentTarget)}} style={{display:'flex',gap:6,flexWrap:'wrap'}}><input name="nisn" defaultValue={u.nisn||''} inputMode="numeric" pattern="[0-9]*" required placeholder="NISN" style={{minWidth:110}}/><input name="class_name" defaultValue={u.class_name||classes.find(c=>c.id===u.class_id)?.name||''} required maxLength={80} placeholder="Ketik kelas" style={{minWidth:130}}/><button type="submit" className="secondary" disabled={uploading}>Simpan</button></form></td>}</>}{isAdmin&&<td><select value={u.role} disabled={uploading} onChange={e=>changeRole(u.id,e.target.value)}><option value="murid">Murid</option><option value="guru">Guru</option><option value="admin">Admin</option></select></td>}{isAdmin&&active==='Data Guru'&&<td><select value={u.subject_id||''} disabled={uploading} onChange={e=>assignTeacherSubject(u.id,e.target.value)}><option value="">Pilih mata pelajaran</option>{subjects.map(subject=><option key={subject.id} value={subject.id}>{subject.name}</option>)}</select></td>}<td>{u.created_at?new Date(u.created_at).toLocaleDateString('id-ID'):'—'}</td>{isAdmin&&<td><button type="button" className="secondary" disabled={uploading} onClick={()=>deleteRegisteredUser(u)} style={{color:'#b42318',borderColor:'#fecdca',whiteSpace:'nowrap'}}><Trash2 size={14}/> Hapus pengguna</button></td>}</tr>)}</tbody></table></div>{!roleFilteredUsers.length&&<div className="empty">Belum ada akun {active==='Data Guru'?'guru':'murid'} yang sesuai pencarian.</div>}{isAdmin&&active==='Data Guru'&&<div style={{marginTop:24,paddingTop:20,borderTop:'1px solid #e2e8f0'}}><h3>Kelola Mata Pelajaran</h3><p className="hint">Hanya Admin yang dapat menambah atau menghapus mata pelajaran dan menetapkan satu mata pelajaran untuk setiap guru.</p><form onSubmit={saveSubject} style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:16}}><input name="name" required maxLength="100" placeholder="Contoh: Matematika" style={{flex:'1 1 220px'}}/><button className="primary" disabled={uploading}><Plus size={15}/> Tambah Mata Pelajaran</button></form><div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{subjects.map(subject=><span key={subject.id} className="pill" style={{display:'inline-flex',alignItems:'center',gap:8}}>{subject.name}<button type="button" className="link" disabled={uploading} onClick={()=>renameSubject(subject)}>Edit</button><button type="button" className="link" disabled={uploading} onClick={()=>deleteSubject(subject)} aria-label={'Hapus '+subject.name}>×</button></span>)}</div>{!subjects.length&&<div className="empty">Belum ada mata pelajaran. Tambahkan melalui kolom di atas.</div>}</div>}<p className="hint">{isAdmin?'Data dipisahkan berdasarkan peran akun yang tersimpan di Supabase. Hanya admin yang dapat mengubah peran atau menghapus akun.':'Daftar ini hanya untuk melihat data murid. Pengubahan peran dan penghapusan akun tetap khusus Admin.'}</p></section>}
      {active==='Kelas & Materi'&&!openedClass&&<><div className="section-head"><h3>Daftar kelas</h3><span>{visibleClasses.length} kelas</span></div><div className="classroom-class-grid">{visibleClasses.map(c=><div key={c.id} className="classroom-class-card"><button type="button" className="classroom-open-button" onClick={()=>{setOpenedClassId(c.id);setClassTab('stream')}}><span className="classroom-class-icon"><BookOpen size={24}/></span><strong>{c.name}</strong><small>Guru: {c.teacher_name||users.find(u=>u.id===c.teacher_id)?.full_name||'Belum ditentukan'}</small><small>Buka ruang kelas →</small></button>{canManage&&(isAdmin||c.teacher_id===session.user.id)&&<button type="button" className="secondary" disabled={uploading} onClick={()=>deleteClass(c)} style={{color:'#b42318',borderColor:'#fecdca',marginTop:12}}><Trash2 size={15}/> Hapus Kelas</button>}</div>)}</div></>}
             {active==='Tugas & Kuis'&&<section className="panel"><div className="panel-head"><div><h3>Daftar tugas</h3><p>Tugas dan kuis pembelajaran</p></div></div>{canManage&&<section style={{margin:'18px 0 22px',padding:18,border:'1px solid #e7dff2',borderRadius:18,background:'#fcf8ff'}}><h3 style={{margin:'0 0 12px',color:'#60417e'}}>Analisis Nilai Tugas</h3><label style={{display:'grid',gap:7,maxWidth:600,fontWeight:700,fontSize:13}}>Persentil yang ditampilkan (0–100)<input type="number" min="0" max="100" value={gradePercentile} onChange={e=>setGradePercentile(e.target.value)} style={{padding:12,border:'1px solid #c9b8df',borderRadius:10,background:'#fff'}}/></label><button type="button" className="primary" style={{marginTop:12,background:'#704b91'}} onClick={()=>setShowGradeStats(true)}>Hitung statistika</button>{showGradeStats&&<><div style={{display:'flex',gap:10,flexWrap:'wrap',margin:'16px 0'}}><button type="button" className={gradeStatsMode==='student'?'primary':'secondary'} onClick={()=>setGradeStatsMode('student')}>Data per Siswa</button><button type="button" className={gradeStatsMode==='class'?'primary':'secondary'} onClick={()=>setGradeStatsMode('class')}>Data per Kelas</button></div>{sortedGradeScores.length?<><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(125px,1fr))',gap:10,marginBottom:16}}>{[['Mean',gradeMean.toFixed(2)],['Median',gradeMedian.toFixed(2)],['Modus',gradeMode.toFixed(2)],['Kuartil 1',gradeQuantile(.25).toFixed(2)],['Kuartil 3',gradeQuantile(.75).toFixed(2)],[`Persentil ${percentileValue}`,percentileScore.toFixed(2)],['Range',gradeRange.toFixed(2)],['Varians',gradeVariance.toFixed(2)],['Simpangan baku',gradeStdDev.toFixed(2)]].map(([label,value])=><div key={label} style={{padding:12,borderRadius:12,background:'#f1eafa',border:'1px solid #e1d2f0'}}><small style={{display:'block',color:'#72558d'}}>{label}</small><b style={{fontSize:20,color:'#48305f'}}>{value}</b></div>)}</div><p style={{fontSize:13,color:'#5d4c6c'}}>Interpretasi: {gradeMean>=85?'Rata-rata nilai sangat baik.':gradeMean>=70?'Rata-rata nilai cukup baik, masih ada ruang peningkatan.':'Rata-rata nilai perlu ditingkatkan melalui pendampingan dan latihan.'} Total data: {sortedGradeScores.length}.</p><div style={{overflowX:'auto'}}><table><thead><tr><th>{gradeStatsMode==='student'?'Nama siswa':'Kelas'}</th><th>{gradeStatsMode==='student'?'Tugas':'Jumlah nilai'}</th><th>Nilai (%)</th></tr></thead><tbody>{gradeStatsRows.map((g,i)=><tr key={g.id||g.className+'-'+i}><td>{g.studentName}</td><td>{gradeStatsMode==='student'?g.assignmentTitle:g.count+' nilai'}</td><td><b>{Number(g.score).toFixed(1)}</b></td></tr>)}</tbody></table></div></>:<div className="empty">Belum ada nilai tugas yang tersimpan. Guru atau Admin perlu memberi nilai terlebih dahulu.</div>}<div style={{marginTop:22}}><h3 style={{color:'#48305f',marginBottom:6}}>Rekap Nilai per Siswa</h3><p style={{fontSize:13,color:'#6d5b7c'}}>Jumlah nilai dan rata-rata dari tugas yang sudah dinilai.</p><div style={{overflowX:'auto'}}><table><thead><tr><th>Nama siswa</th><th>Kelas</th><th>Jumlah nilai</th><th>Rata-rata</th><th>Mean (rata-rata)</th></tr></thead><tbody>{studentGradeSummary.map(s=><tr key={s.id}><td><b>{s.name}</b></td><td>{s.className}</td><td>{s.count}</td><td>{s.average===null?'—':s.average.toFixed(2)}</td><td>{s.average===null?'Belum ada data':s.average.toFixed(2)}</td></tr>)}{!studentGradeSummary.length&&<tr><td colSpan="5">Belum ada data siswa untuk mata pelajaran ini.</td></tr>}</tbody></table></div><h3 style={{color:'#48305f',margin:'22px 0 8px'}}>Rekap Nilai per Kelas</h3><div style={{overflowX:'auto'}}><table><thead><tr><th>Kelas</th><th>Jumlah siswa</th><th>Siswa sudah dinilai</th><th>Jumlah nilai</th><th>Rata-rata kelas</th></tr></thead><tbody>{classGradeSummary.map(c=><tr key={c.className}><td><b>{c.className}</b></td><td>{c.students}</td><td>{c.gradedStudents}</td><td>{c.count}</td><td>{c.average===null?'Belum ada data':c.average.toFixed(2)}</td></tr>)}{!classGradeSummary.length&&<tr><td colSpan="5">Belum ada data kelas.</td></tr>}</tbody></table></div></div>}</section>}<div className="classwork-tools"><label>Cari tugas<input value={classworkSearch} onChange={e=>setClassworkSearch(e.target.value)} placeholder="Cari judul atau instruksi…" /></label><label>Tampilkan<select value={classworkFilter} onChange={e=>setClassworkFilter(e.target.value)}><option value="semua">Semua tugas</option><option value="belum">Belum dikumpulkan</option><option value="terkumpul">Sudah dikumpulkan</option><option value="terlambat">Lewat tenggat</option></select></label></div>
         {assignments.filter(a => { if (!canManage && a.class_name) { const taskLevel=String(a.class_name).match(/[1-6]/)?.[0]; const studentLevel=String(profile?.class_name||'').match(/[1-6]/)?.[0]; if (!taskLevel || !studentLevel || taskLevel!==studentLevel) return false; } if (isTeacher && a.subject_id!==profile.subject_id) return false; const mine = submissions.find(s => s.assignment_id === a.id && s.student_id === session.user.id); const late = a.due_at && new Date(a.due_at).getTime() < Date.now(); const match = (a.title + ' ' + (a.description || '')).toLowerCase().includes(classworkSearch.toLowerCase()); return match && (classworkFilter === 'semua' || (classworkFilter === 'belum' && !mine) || (classworkFilter === 'terkumpul' && !!mine) || (classworkFilter === 'terlambat' && late && !mine)); }).map(a => {
           const mine = submissions.find(s => s.assignment_id === a.id && s.student_id === session.user.id);
           const related = submissions.filter(s => s.assignment_id === a.id);
           return <div className="list-row assignment-card" key={a.id} style={{alignItems:'flex-start', flexWrap:'wrap', gap:12}}>
             <div className="row-icon"><ClipboardCheck size={18}/></div>
             <div className="row-copy assignment-body" style={{minWidth:220, flex:'1 1 280px'}}>
               <b>{a.title}</b><small>{a.class_name ? a.class_name+' · ' : ''}{subjects.find(subject=>subject.id===a.subject_id)?.name||'Mata pelajaran belum ditentukan'} · {a.description||'Tidak ada instruksi tambahan'}</small><div className="classwork-meta"><span>{mine ? '✓ Sudah dikumpulkan' : a.due_at && new Date(a.due_at).getTime() < Date.now() ? 'Lewat tenggat' : 'Belum dikumpulkan'}</span>{mine?.submitted_at && <span>Dikirim {new Date(mine.submitted_at).toLocaleString('id-ID')}</span>}</div>
               {a.attachment_path && <button type="button" className="secondary" style={{marginTop:10}} onClick={()=>downloadLmsFile(a.attachment_path)}><Download size={15}/> Unduh lampiran tugas</button>}
               {!canManage && <form className="assignment-answer-form" onSubmit={e=>submitAssignment(e,a.id)} style={{marginTop:12,display:'grid',gap:8}}>
                 <label>Jawaban tertulis<textarea name="answer_text" rows="3" defaultValue={mine?.answer_text||''} placeholder="Tulis jawaban (opsional jika mengunggah file)"/></label>
                 <label>Unggah file jawaban <span className="assignment-optional">(maks. 20 MB)</span><input name="answer_file" type="file" /></label>
                 {mine?.file_url && <button type="button" className="secondary" onClick={()=>downloadLmsFile(mine.file_url)}><Download size={15}/> Lihat file jawaban saya</button>}
                  {mine && <button type="button" className="secondary" disabled={uploading} onClick={()=>unsubmitAssignment(a.id)} style={{color:'#b42318',borderColor:'#fecdca'}}><Trash2 size={15}/> Batalkan Pengumpulan / Hapus Jawaban</button>}
                 <button className="primary" disabled={uploading}><Upload size={15}/>{uploading?'Mengunggah…':mine?'Perbarui jawaban':'Kumpulkan jawaban'}</button>
               </form>}
              {canManage && related.length>0 && <div style={{marginTop:12}}><b>Pengumpulan ({related.length})</b>{related.map(s=>{const student=users.find(u=>u.id===s.student_id);const grade=grades.find(g=>g.assignment_id===a.id&&g.student_id===s.student_id);return <div key={s.id} style={{marginTop:10,padding:10,border:'1px solid #e5edf5',borderRadius:10}}><small style={{display:'block',marginBottom:6}}>Murid: {student?.full_name || student?.email || s.student_id}</small>{s.answer_text&&<small style={{display:'block',marginBottom:6}}>{s.answer_text}</small>}{s.file_url&&<button type="button" className="secondary" onClick={()=>downloadLmsFile(s.file_url)}><Download size={15}/> Unduh jawaban</button>}{canManage&&<form onSubmit={e=>saveGrade(e,a,s.student_id)} style={{display:'flex',alignItems:'end',gap:8,flexWrap:'wrap',marginTop:8}}><label style={{display:'grid',gap:5,fontSize:11,fontWeight:700}}>Nilai tugas (0–100%)<input name="score" type="number" min="0" max="100" step="1" required defaultValue={grade?.score??''} placeholder="0–100" style={{width:115,padding:8,border:'1px solid #d7e1ec',borderRadius:8}}/></label><button type="submit" className="primary" disabled={uploading}>{grade?'Perbarui nilai':'Simpan nilai'}</button>{grade&&<span className="pill success">Nilai: {grade.score}/100</span>}</form>}{(isAdmin || a.created_by === session.user.id) && <button type="button" className="secondary" disabled={uploading} onClick={()=>removeStudentSubmission(s,a)} style={{marginTop:8,color:'#b42318',borderColor:'#fecdca'}}><Trash2 size={15}/> Batalkan / Hapus Pengumpulan</button>}</div>})}</div>}
             </div>
                           <div style={{display:'flex', flexDirection:'column', alignItems:'flex-end', gap:8}}>
                <span className="pill">{a.due_at?`Tenggat ${new Date(a.due_at).toLocaleDateString('id-ID')}`:'Tanpa tenggat'}</span>
                {isAdmin && <button type="button" className="secondary" disabled={uploading}
                  onClick={() => deleteAssignment(a)}
                  style={{color:'#b42318', borderColor:'#fecdca'}}>
                  <Trash2 size={15}/> Hapus tugas
                </button>}
              </div>
           </div>;
         })}
         {!assignments.length&&<div className="empty">Belum ada tugas atau kuis.</div>}
       </section>}
{active === 'Absensi' && (
  <section className="panel" style={{padding: 24}}>
    <div className="panel-head" style={{marginBottom: 22}}>
      <div><h3>Absensi Murid</h3><p>Catat, perbarui, dan kelola kehadiran murid.</p></div>
      <span className="pill">{attendance.length} catatan</span>
    </div>
    {profile?.role === 'murid' && (
      <form onSubmit={saveStudentAttendance} className="student-attendance-form">
        <div className="student-attendance-heading"><div><h3>Isi Absensi Saya</h3><p>Catat kehadiran hari ini menggunakan akunmu sendiri. Data yang tersimpan hanya dapat diubah atau dihapus admin.</p></div><span className="pill">Khusus murid</span></div>
        <div className="student-attendance-fields">
          <label>Nama Murid<input type="text" readOnly value={profile.full_name || session.user.email || 'Murid'} /></label>
          <label>NISN<input name="nisn" type="text" inputMode="numeric" pattern="[0-9]+" placeholder="Masukkan NISN" required /></label>
          
<label>
  Kelas
  <select name="class_id" required defaultValue="">
    <option value="">Pilih kelas</option>
    {classes.map(c => (
      <option key={c.id} value={c.id}>
        {c.name}
      </option>
    ))}
  </select>
</label>

          <label>Status Kehadiran<select name="status" required defaultValue="hadir"><option value="hadir">Hadir</option><option value="izin">Izin</option><option value="sakit">Sakit</option></select></label>
          <label>Catatan (opsional)<textarea name="note" rows="2" placeholder="Keterangan tambahan jika diperlukan" /></label>
        </div>
        <button type="submit" className="primary" disabled={uploading || attendance.some(a=>a.student_id===session.user.id && a.date === [new Date().getFullYear(),String(new Date().getMonth()+1).padStart(2,'0'),String(new Date().getDate()).padStart(2,'0')].join('-'))}>
          {uploading ? 'Menyimpan…' : attendance.some(a=>a.student_id===session.user.id && a.date === [new Date().getFullYear(),String(new Date().getMonth()+1).padStart(2,'0'),String(new Date().getDate()).padStart(2,'0')].join('-')) ? 'Sudah Absen Hari Ini' : 'Simpan Absensi Saya'}
        </button>
      </form>
    )}
    {canManage && (
      <form key={editingAttendance?.id || 'new'} onSubmit={saveAttendance}
        style={{background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:16, padding:20, marginBottom:24}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,marginBottom:18,flexWrap:'wrap'}}>
          <h3 style={{margin:0}}>{editingAttendance ? 'Edit Absensi' : 'Tambah Absensi'}</h3>
          {editingAttendance && <button type="button" className="secondary" disabled={uploading}
            onClick={()=>setEditingAttendance(null)}>Batal Edit</button>}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit, minmax(min(100%, 250px), 1fr))',gap:16}}>
          <label style={{display:'grid',gap:7}}>Tanggal
            <input style={{width:'100%',boxSizing:'border-box'}} name="date" type="date" required defaultValue={editingAttendance?.date || ''}/>
          </label>
          <label style={{display:'grid',gap:7}}>Nama Murid
            <input style={{width:'100%',boxSizing:'border-box'}} name="student_name" type="text" required
              placeholder="Ketik nama lengkap murid yang terdaftar"
              defaultValue={editingAttendance?.student_name || users.find(u=>u.id===editingAttendance?.student_id)?.full_name || ''}/>
          </label>
          <label style={{display:'grid',gap:7}}>NISN
            <input style={{width:'100%',boxSizing:'border-box'}} name="nisn" type="text" inputMode="numeric" pattern="[0-9]+"
              placeholder="Masukkan NISN" required defaultValue={editingAttendance?.nisn || ''}/>
          </label>
          <label style={{display:'grid',gap:7}}>Kelas
            <select style={{width:'100%',boxSizing:'border-box'}} name="class_id" defaultValue={editingAttendance?.class_id || ''}>
              <option value="">Pilih kelas (opsional)</option>
              {classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label style={{display:'grid',gap:7}}>Status Kehadiran
            <select style={{width:'100%',boxSizing:'border-box'}} name="status" required defaultValue={editingAttendance?.status || 'hadir'}>
              <option value="hadir">Hadir</option><option value="izin">Izin</option>
              <option value="sakit">Sakit</option><option value="alpa">Alpa</option>
            </select>
          </label>
          <label style={{display:'grid',gap:7}}>Catatan
            <textarea style={{width:'100%',boxSizing:'border-box',minHeight:44}} name="note" rows="2"
              placeholder="Catatan tambahan (opsional)" defaultValue={editingAttendance?.note || ''}/>
          </label>
        </div>
        <div style={{display:'flex',gap:10,marginTop:20,flexWrap:'wrap'}}>
          <button type="submit" className="primary" disabled={uploading} style={{minWidth:180,justifyContent:'center'}}>
            {uploading ? 'Memproses…' : editingAttendance ? 'Simpan Perubahan' : 'Simpan Absensi'}
          </button>
          {editingAttendance && <button type="button" className="secondary" disabled={uploading} onClick={()=>setEditingAttendance(null)}>Batal</button>}
        </div>
      </form>
    )}
    <div className="table-wrap" style={{border:'1px solid #e2e8f0',borderRadius:12,overflowX:'auto'}}>
      <table style={{width:'100%',borderCollapse:'collapse',minWidth:800}}>
        <thead><tr><th>Tanggal</th><th>Nama Murid</th><th>NISN</th><th>Kelas</th><th>Status</th><th>Catatan</th>{canManage&&<th>Aksi</th>}</tr></thead>
        <tbody>{attendance.map(a=><tr key={a.id}>
          <td>{a.date ? new Date(`${a.date}T00:00:00`).toLocaleDateString('id-ID') : '-'}</td>
          <td><b>{a.student_name || users.find(u=>u.id===a.student_id)?.full_name || '-'}</b></td>
          <td>{a.nisn || '-'}</td>
          <td>{classes.find(c=>c.id===a.class_id)?.name || '-'}</td>
          <td><span className="pill">{({hadir:'Hadir',izin:'Izin',sakit:'Sakit',alpa:'Alpa'})[a.status] || a.status}</span></td>
          <td>{a.note || '-'}</td>
          {canManage&&<td><div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
            <button type="button" className="secondary" disabled={uploading} onClick={()=>{setEditingAttendance(a);setMessage('');window.scrollTo({top:0,behavior:'smooth'});}}>Edit</button>
            {isAdmin&&<button type="button" className="secondary" disabled={uploading} style={{color:'#b42318',borderColor:'#fecdca'}} onClick={()=>deleteAttendance(a)}><Trash2 size={14}/> Hapus</button>}
          </div></td>}
        </tr>)}</tbody>
      </table>
    </div>
    {!attendance.length && <div className="empty">Belum ada catatan absensi.</div>}
  </section>
)}
      {active==='Forum Diskusi'&&<section className="panel"><div className="panel-head"><div><h3>Forum diskusi semua kelas</h3><p>Pilih diskusi untuk langsung masuk ke ruang diskusi kelas dan membalas komentar.</p></div></div>
        {classes.filter(c=>posts.some(p=>p.class_id===c.id && (!isTeacher || p.subject_id===profile.subject_id))).map(c=><div key={c.id} className="forum-class-group"><div className="forum-class-heading"><BookOpen size={18}/><strong>{c.name}</strong><span>{posts.filter(p=>p.class_id===c.id).length} diskusi</span></div>
        {posts.filter(p=>p.class_id===c.id && (!isTeacher || p.subject_id===profile.subject_id)).map(p=><button type="button" className="forum-post forum-linked-post" key={p.id} onClick={()=>{setOpenedClassId(c.id);setClassTab('diskusi');setActive('Kelas & Materi');window.scrollTo({top:0,behavior:'smooth'});}}><div className="row-icon"><MessageCircle size={18}/></div><div className="forum-linked-content"><h3>{p.title}</h3><p>{p.body}</p><small>{new Date(p.created_at).toLocaleString('id-ID')} · {forumReplies.filter(reply=>reply.post_id===p.id).length} balasan</small></div><span className="forum-open-label">Buka diskusi →</span></button>)}</div>)}
        {posts.filter(p=>!p.class_id && (!isTeacher || p.subject_id===profile.subject_id)).map(p=><article className="forum-post" key={p.id}><div className="row-icon"><MessageCircle size={18}/></div><div><h3>{p.title}</h3><p>{p.body}</p><small>Diskusi umum · {new Date(p.created_at).toLocaleString('id-ID')}</small></div></article>)}
        {!posts.length&&<div className="empty">Belum ada diskusi.</div>}
        {posts.some(p=>p.class_id&&!classes.some(c=>c.id===p.class_id))&&<p className="forum-access-note">Sebagian diskusi berasal dari kelas yang belum dapat diakses akun ini.</p>}
      </section>}
      {active==='Laporan Akademik'&&isAdmin&&<section className="panel"><div className="panel-head"><div><h3>Ringkasan akademik</h3><p>Data agregat dari tabel LMS</p></div></div><div className="report-grid"><div><span>Total pengguna</span><b>{summary.users}</b></div><div><span>Total kelas</span><b>{summary.classes}</b></div><div><span>Total tugas</span><b>{summary.assignments}</b></div><div><span>Catatan absensi</span><b>{summary.attendance}</b></div><div><span>Nilai tercatat</span><b>{grades.length}</b></div><div><span>Diskusi</span><b>{posts.length}</b></div></div><button className="secondary" onClick={()=>{const csv='nama,email,peran\\n'+users.map(u=>[u.full_name,u.email,u.role].map(x=>`"${String(x||'').replaceAll('"','""')}"`).join(',')).join('\\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='laporan-pengguna-fun-learning-adventure.csv';a.click();URL.revokeObjectURL(a.href)}}>Unduh laporan pengguna (CSV)</button></section>}
      {active==='Nilai Siswa'&&<section className="panel"><div className="panel-head"><div><h3>{canManage?'Penilaian Tugas & Kuis':'Nilai Saya'}</h3><p>{canManage?'Berikan nilai dan keterangan untuk setiap pengumpulan murid.':'Lihat nilai dan catatan dari guru atau admin.'}</p></div><span className="pill">{canManage?grades.length+' nilai tersimpan':grades.filter(g=>g.student_id===session.user.id).length+' nilai diterima'}</span></div>{canManage ? gradeAssignments.map(a=>{const related=submissions.filter(s=>s.assignment_id===a.id);return <div key={a.id} className="grade-assignment"><div className="grade-assignment-title"><b>{a.title}</b><small>{a.class_id?classes.find(c=>c.id===a.class_id)?.name||'Kelas':'Umum'} · {related.length} pengumpulan</small></div>{related.length?related.map(s=>{const student=users.find(u=>u.id===s.student_id);const grade=grades.find(g=>g.assignment_id===a.id&&g.student_id===s.student_id);return <form className="grade-entry" key={s.id} onSubmit={e=>saveGrade(e,a,s.student_id)}><div><b>{student?.full_name||student?.email||'Murid'}</b><small>{s.submitted_at?'Dikumpulkan '+new Date(s.submitted_at).toLocaleString('id-ID'):''}</small>{s.answer_text&&<p>{s.answer_text}</p>}{s.file_url&&<button type="button" className="secondary" onClick={()=>downloadLmsFile(s.file_url)}><Download size={14}/> Lihat jawaban</button>}</div><label>Nilai (0–100)<input name="score" type="number" min="0" max="100" required defaultValue={grade?.score??''} placeholder="Contoh: 90"/></label><label>Keterangan<textarea name="feedback" rows="2" defaultValue={grade?.feedback||''} placeholder="Jelaskan hasil, koreksi, atau saran untuk murid…"/></label><button className="primary" disabled={uploading}>{grade?'Perbarui nilai':'Simpan nilai'}</button></form>}) : <div className="empty">Belum ada murid mengumpulkan tugas ini.</div>}</div>}) : grades.filter(g=>g.student_id===session.user.id).map(g=>{const a=assignments.find(x=>x.id===g.assignment_id);return <div className="grade-student-card" key={g.id}><div><b>{a?.title||'Tugas / Kuis'}</b><small>{a?.class_id?classes.find(c=>c.id===a.class_id)?.name||'Kelas':'Umum'}</small></div><strong>{g.score}/100</strong><p>{g.feedback||'Belum ada keterangan dari guru.'}</p></div>})}{!canManage&&!grades.some(g=>g.student_id===session.user.id)&&<div className="empty">Belum ada nilai yang diberikan.</div>}</section>}
      {active==='Aktivitas Login'&&isAdmin&&<section className="panel"><div className="panel-head"><div><h3>Aktivitas Login</h3><p>Riwayat masuk akun pengguna LMS, terbaru hingga 500 aktivitas.</p></div><button type="button" className="secondary" onClick={loadData}>Muat ulang</button></div><div className="table-wrap"><table><thead><tr><th>Nama pengguna</th><th>Email</th><th>Peran</th><th>Waktu login</th></tr></thead><tbody>{loginActivities.map(item=>{const user=users.find(u=>u.id===item.user_id);return <tr key={item.id}><td><b>{user?.full_name||item.full_name||'Pengguna'}</b></td><td>{user?.email||item.email||'—'}</td><td>{user?.role||item.role||'—'}</td><td>{item.logged_at?new Date(item.logged_at).toLocaleString('id-ID'):'—'}</td></tr>})}{!loginActivities.length&&<tr><td colSpan="4">Belum ada riwayat login. Pastikan SQL Aktivitas Login sudah dijalankan.</td></tr>}</tbody></table></div></section>}
      {active==='Pengaturan'&&isAdmin&&<section className="panel"><div className="panel-head"><div><h3>Pengaturan sistem</h3><p>Informasi aplikasi dan keamanan</p></div></div><div className="settings-row"><div><b>Nama LMS</b><p>Fun Learning Adventure</p></div><span className="pill success">Aktif</span></div><div className="settings-row"><div><b>Akun aktif</b><p>{session.user.email}</p></div><span className="pill">{profile.role}</span></div><div className="settings-row"><div><b>Database</b><p>Supabase PostgreSQL dengan Row Level Security</p></div><ShieldCheck size={20}/></div><p className="hint">Jangan memasukkan service-role key ke frontend. Kelola rahasia dari dashboard Supabase dan environment variables hosting.</p></section>}
      </div>
    </main>
    {profileDialog && <div className="modal-backdrop" onClick={()=>!profileBusy&&setProfileDialog(null)}><div className="modal" role="dialog" aria-modal="true" aria-label={profileDialog==='edit'?'Edit Profil':'Ubah Password'} onClick={e=>e.stopPropagation()}><div className="modal-head"><h2>{profileDialog==='edit'?'Edit Profil':'Ubah Password'}</h2><button type="button" className="icon-button" disabled={profileBusy} onClick={()=>setProfileDialog(null)} aria-label="Tutup"><X/></button></div>
      {profileDialog==='edit' ? <form onSubmit={saveMyProfile}><label>Nama lengkap<input key={profile.full_name} name="full_name" defaultValue={profile.full_name||''} maxLength={120} required autoComplete="name"/></label><label>Email akun<input value={session.user.email||''} disabled readOnly/></label><p className="hint">Email dan peran akun tidak dapat diubah melalui menu ini.</p>{profileFeedback&&<div className="notice">{profileFeedback}</div>}<button className="primary full" disabled={profileBusy}>{profileBusy?'Menyimpan…':'Simpan Perubahan'}</button></form>
      : <form onSubmit={saveMyPassword}><label>Password baru<input name="password" type="password" autoComplete="new-password" minLength={8} required placeholder="Minimal 8 karakter"/></label><label>Konfirmasi password baru<input name="confirm_password" type="password" autoComplete="new-password" minLength={8} required placeholder="Ulangi password baru"/></label><p className="hint">Supabase dapat meminta verifikasi ulang melalui email demi keamanan akun.</p>{profileFeedback&&<div className="notice">{profileFeedback}</div>}<button className="primary full" disabled={profileBusy}>{profileBusy?'Menyimpan…':'Ubah Password'}</button></form>}
    </div></div>}
    {showCreate&&<div className="modal-backdrop" onClick={()=>setShowCreate(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><h2>{createKind==='class'?'Tambah kelas':createKind==='material'?'Tambah materi':active==='Tugas & Kuis'?'Buat tugas':'Buat diskusi'}</h2><button className="icon-button" onClick={()=>setShowCreate(false)}><X/></button></div><form onSubmit={createKind==='class'?createClass:createKind==='material'?createCourse:active==='Tugas & Kuis'?createAssignment:createPost}><label>{createKind==='class'?'Nama kelas':'Judul'}<input name="title" required maxLength="160" placeholder={createKind==='class'?'Ketik nama kelas, contoh: Matematika':'Masukkan judul'}/></label>{createKind==='class'&&<label>Nama guru yang mengajar<input name="teacher_name" required maxLength="120" placeholder="Ketik nama guru yang mengajar" defaultValue={isTeacher?(profile.full_name||''):''}/></label>}
{isAdmin && createKind!=='class' && <label>Mata Pelajaran (opsional)<select name="subject_id" defaultValue=""><option value="">Umum / belum ditentukan</option>{subjects.map(subject=><option key={subject.id} value={subject.id}>{subject.name}</option>)}</select></label>}{isTeacher && createKind==='assignment' && <label>Mata Pelajaran yang Diampu<input value={subjects.find(subject=>subject.id===profile.subject_id)?.name||'Belum ditetapkan Admin'} readOnly disabled/><small style={{display:'block',marginTop:5,color:'#64748b'}}>Tugas ini otomatis disimpan pada mata pelajaran yang ditetapkan Admin.</small></label>}{createKind==='material'&&<input type="hidden" name="class_id" value={openedClassId||''}/>}{createKind==='assignment'&&active==='Tugas & Kuis'&&(isAdmin||isTeacher)&&<label>Kelas tujuan<select name="class_name" defaultValue="" required><option value="">Pilih kelas 1–6</option>{[1,2,3,4,5,6].map(n=><option key={n} value={'Kelas '+n}>{'Kelas '+n}</option>)}</select><small style={{display:'block',marginTop:5,color:'#64748b'}}>Pilih kelas murid yang akan menerima tugas atau kuis ini.</small></label>}{createKind!=='class'&&createKind!=='material'&&active==='Forum Diskusi'&&<label>Kelas (opsional)<select name="class_id" defaultValue={openedClassId||''}><option value="">Umum / tanpa kelas</option>{classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}
{createKind==='material' && (
  <label>
    Lampiran materi (opsional, maks. 20 MB)
    <input
      name="attachment"
      type="file"
      accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar,.jpg,.jpeg,.png"
    />
  </label>
)}
{active==='Tugas & Kuis'&&<><label>Tenggat waktu<input name="due_at" type="datetime-local"/></label><label>Lampiran tugas (opsional, maks. 20 MB)<input name="attachment" type="file"/></label></>}{createKind!=='class'&&<label>{active==='Forum Diskusi'?'Isi diskusi':'Deskripsi / instruksi'}<textarea name={active==='Forum Diskusi'?'body':'description'} rows={active==='Tugas & Kuis'?2:4} style={active==='Tugas & Kuis'?{height:72,minHeight:72,maxHeight:72,resize:'none'}:undefined} placeholder="Tulis keterangan…" /></label>}<button className="primary full" disabled={uploading}><Plus size={16}/>{uploading?'Mengunggah…':'Simpan'}</button></form></div></div>}
  </div>;
}

export default App;