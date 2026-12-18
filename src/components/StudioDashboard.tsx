import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Check,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FolderPlus,
  Inbox,
  Pencil,
  Plus,
  Settings,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  SERVICE_ITEMS,
  slugifyProjectTitle,
  type LangCode,
  type ProgressStatItem,
  type StudioContactConfig,
  type StudioProject,
  type StudioState,
} from '../data/studioStore';

interface StudioDashboardProps {
  lang: LangCode;
  state: StudioState;
  onUpdateState: (updater: (prev: StudioState) => StudioState) => void;
  onBackHome: () => void;
  onOpenProject: (id: string) => void;
  onNotify: (msg: string) => void;
}

type TabKey = 'projects' | 'stats' | 'inbox' | 'settings';

const EMPTY_PROJECT: Omit<StudioProject, 'id'> = {
  title: '',
  titleAr: '',
  type: 'Web Platform',
  typeAr: 'منصة ويب',
  shortDesc: '',
  shortDescAr: '',
  fullDesc: '',
  fullDescAr: '',
  coverImage: '',
  galleryImages: [],
  servicesUsed: ['Web Development'],
  techStack: [],
  highlights: [],
  highlightsAr: [],
  liveUrl: '',
  repoUrl: '',
  year: String(new Date().getFullYear()),
  featured: true,
  accentColor: '#3b82f6',
};

/**
 * Compresses an uploaded image client-side into WebP/JPEG data URL
 * so real screenshots stay lightweight and fast.
 */
async function compressImageFile(file: File, maxWidth = 1280): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/webp', 0.82);
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function StudioDashboard({
  lang,
  state,
  onUpdateState,
  onBackHome,
  onOpenProject,
  onNotify,
}: StudioDashboardProps) {
  const [tab, setTab] = useState<TabKey>('projects');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<StudioProject, 'id'>>(EMPTY_PROJECT);
  const [techInput, setTechInput] = useState('');
  const [highlightsInput, setHighlightsInput] = useState('');
  const [highlightsArInput, setHighlightsArInput] = useState('');
  const [galleryUrlInput, setGalleryUrlInput] = useState('');

  const [newStatLabelEn, setNewStatLabelEn] = useState('');
  const [newStatLabelAr, setNewStatLabelAr] = useState('');
  const [newStatValue, setNewStatValue] = useState(0);

  const [contactDraft, setContactDraft] = useState<StudioContactConfig>(state.contact);

  const startEditProject = (proj: StudioProject) => {
    setEditingId(proj.id);
    setForm({ ...proj });
    setTechInput(proj.techStack.join(', '));
    setHighlightsInput(proj.highlights.join('\n'));
    setHighlightsArInput(proj.highlightsAr.join('\n'));
    setTab('projects');
  };

  const resetProjectForm = () => {
    setEditingId(null);
    setForm(EMPTY_PROJECT);
    setTechInput('');
    setHighlightsInput('');
    setHighlightsArInput('');
    setGalleryUrlInput('');
  };

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setForm((prev) => ({ ...prev, coverImage: compressed }));
      onNotify(lang === 'ar' ? 'تم ضغط ورفع الصورة بنجاح' : 'Image compressed & attached');
    } catch {
      onNotify(lang === 'ar' ? 'تعذر قراءة الصورة' : 'Could not process image');
    }
  };

  const handleGalleryUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    try {
      const results = await Promise.all(Array.from(files).map((f) => compressImageFile(f)));
      setForm((prev) => ({
        ...prev,
        galleryImages: [...prev.galleryImages, ...results],
      }));
      onNotify(lang === 'ar' ? 'تمت إضافة صور المعرض' : 'Gallery images added');
    } catch {
      onNotify(lang === 'ar' ? 'تعذر معالجة الصور' : 'Could not process gallery images');
    }
  };

  const handleSaveProject = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() && !form.titleAr.trim()) return;

    const projectId = editingId || slugifyProjectTitle(form.title || form.titleAr);
    const parsedTech = techInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedHighlights = highlightsInput
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedHighlightsAr = highlightsArInput
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const nextProj: StudioProject = {
      ...form,
      id: projectId,
      title: form.title.trim() || form.titleAr.trim(),
      titleAr: form.titleAr.trim() || form.title.trim(),
      techStack: parsedTech,
      highlights: parsedHighlights,
      highlightsAr: parsedHighlightsAr,
    };

    onUpdateState((prev) => {
      const exists = prev.projects.some((p) => p.id === projectId);
      const updatedProjects = exists
        ? prev.projects.map((p) => (p.id === projectId ? nextProj : p))
        : [nextProj, ...prev.projects];
      return { ...prev, projects: updatedProjects };
    });

    onNotify(
      editingId
        ? lang === 'ar'
          ? 'تم تحديث المشروع'
          : 'Project updated'
        : lang === 'ar'
          ? 'تم نشر المشروع الحقيقي'
          : 'Real project published',
    );
    resetProjectForm();
  };

  const handleDeleteProject = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
    if (editingId === id) resetProjectForm();
    onNotify(lang === 'ar' ? 'تم حذف المشروع' : 'Project removed');
  };

  const toggleServiceOnProject = (serviceTitle: string) => {
    setForm((prev) => {
      const has = prev.servicesUsed.includes(serviceTitle);
      return {
        ...prev,
        servicesUsed: has
          ? prev.servicesUsed.filter((s) => s !== serviceTitle)
          : [...prev.servicesUsed, serviceTitle],
      };
    });
  };

  const updateStat = (id: string, patch: Partial<ProgressStatItem>) => {
    onUpdateState((prev) => ({
      ...prev,
      progressStats: prev.progressStats.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const addCustomStat = (e: FormEvent) => {
    e.preventDefault();
    if (!newStatLabelEn.trim() && !newStatLabelAr.trim()) return;
    const item: ProgressStatItem = {
      id: `stat-${Date.now().toString(36)}`,
      enabled: true,
      mode: 'number',
      numericValue: Number(newStatValue) || 0,
      textEn: String(newStatValue),
      textAr: String(newStatValue),
      labelEn: newStatLabelEn.trim() || newStatLabelAr.trim(),
      labelAr: newStatLabelAr.trim() || newStatLabelEn.trim(),
      accent: '#22d3ee',
    };
    onUpdateState((prev) => ({
      ...prev,
      progressStats: [...prev.progressStats, item],
    }));
    setNewStatLabelEn('');
    setNewStatLabelAr('');
    setNewStatValue(0);
    onNotify(lang === 'ar' ? 'تمت إضافة الإحصائية' : 'Metric added');
  };

  const handleSaveContact = (e: FormEvent) => {
    e.preventDefault();
    onUpdateState((prev) => ({
      ...prev,
      contact: contactDraft,
    }));
    onNotify(lang === 'ar' ? 'تم حفظ إعدادات التواصل' : 'Studio contact settings saved');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ramez-pro-studio-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as StudioState;
        if (parsed && Array.isArray(parsed.projects)) {
          onUpdateState(() => parsed);
          if (parsed.contact) setContactDraft(parsed.contact);
          onNotify(lang === 'ar' ? 'تم استيراد بيانات الاستوديو' : 'Studio backup imported');
        }
      } catch {
        onNotify(lang === 'ar' ? 'ملف JSON غير صالح' : 'Invalid JSON backup file');
      }
    };
    reader.readAsText(file);
  };

  const unreadCount = state.inquiries.filter((i) => i.status === 'new').length;

  return (
    <main className="relative z-10 mx-auto min-h-screen max-w-6xl px-5 pt-28 pb-24 sm:px-8">
      {/* Header Bar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="glass-surface mb-4 inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold hover:border-cyan-400/50"
            style={{ color: 'var(--text-primary)' }}
          >
            <ArrowLeft className="h-4 w-4 text-cyan-400 rtl:rotate-180" />
            <span>{lang === 'ar' ? 'العودة للموقع الرئيسي' : 'Back to Studio Site'}</span>
          </button>

          <h1
            className={`font-display text-2xl font-extrabold sm:text-4xl ${
              lang === 'ar' ? 'font-arabic' : ''
            }`}
            style={{ color: 'var(--text-heading)' }}
          >
            {lang === 'ar' ? 'لوحة تحكم Ramez Pro' : 'Ramez Pro — Studio Control Panel'}
          </h1>
          <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
            {lang === 'ar'
              ? 'أضف مشاريعك الحقيقية، عدّل الإحصائيات والشفافية، وتابع طلبات العملاء.'
              : 'Manage verified projects, live progress counters, client requests, and contact channels.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="glass-surface inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold hover:border-cyan-400/50"
            style={{ color: 'var(--text-primary)' }}
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" />
            <span>{lang === 'ar' ? 'تصدير نسخة' : 'Export JSON'}</span>
          </button>
          <label
            className="glass-surface inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold hover:border-violet-400/50"
            style={{ color: 'var(--text-primary)' }}
          >
            <Upload className="h-3.5 w-3.5 text-violet-400" />
            <span>{lang === 'ar' ? 'استيراد نسخة' : 'Import JSON'}</span>
            <input type="file" accept=".json,application/json" onChange={handleImportJson} className="hidden" />
          </label>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-8 flex flex-wrap gap-2">
        {[
          {
            key: 'projects' as TabKey,
            icon: FolderPlus,
            label: lang === 'ar' ? `المشاريع (${state.projects.length})` : `Projects (${state.projects.length})`,
          },
          {
            key: 'stats' as TabKey,
            icon: BarChart3,
            label: lang === 'ar' ? 'الإحصائيات' : 'Progress Stats',
          },
          {
            key: 'inbox' as TabKey,
            icon: Inbox,
            label: lang === 'ar' ? `طلبات المشاريع (${unreadCount})` : `Inquiries (${unreadCount})`,
          },
          {
            key: 'settings' as TabKey,
            icon: Settings,
            label: lang === 'ar' ? 'إعدادات التواصل' : 'Contact & Links',
          },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition ${
                active
                  ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-lg'
                  : 'glass-surface hover:border-cyan-400/40'
              }`}
              style={{ color: active ? undefined : 'var(--text-primary)' }}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PROJECTS CRUD */}
      {tab === 'projects' && (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Add / Edit Form */}
          <form
            onSubmit={handleSaveProject}
            className="glass-surface space-y-4 rounded-3xl p-6 lg:col-span-7"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text-heading)' }}>
                {editingId
                  ? lang === 'ar'
                    ? 'تعديل مشروع'
                    : 'Edit Project'
                  : lang === 'ar'
                    ? 'إضافة مشروع حقيقي جديد'
                    : 'Add Real Studio Project'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetProjectForm}
                  className="cursor-pointer text-xs text-cyan-400 hover:underline"
                >
                  {lang === 'ar' ? 'إلغاء التعديل' : 'Cancel Edit'}
                </button>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder={lang === 'ar' ? 'اسم المشروع (EN)' : 'Project Name (EN)'}
                className="glass-input rounded-xl px-3.5 py-2.5 text-sm"
              />
              <input
                value={form.titleAr}
                onChange={(e) => setForm({ ...form, titleAr: e.target.value })}
                placeholder={lang === 'ar' ? 'اسم المشروع (AR)' : 'Project Name (AR)'}
                className="glass-input rounded-xl px-3.5 py-2.5 text-sm"
              />
              <input
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                placeholder={lang === 'ar' ? 'نوع المشروع (EN)' : 'Project Type (e.g. SaaS / Web App)'}
                className="glass-input rounded-xl px-3.5 py-2.5 text-sm"
              />
              <input
                value={form.typeAr}
                onChange={(e) => setForm({ ...form, typeAr: e.target.value })}
                placeholder={lang === 'ar' ? 'نوع المشروع (AR)' : 'Project Type (AR)'}
                className="glass-input rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <textarea
                rows={2}
                value={form.shortDesc}
                onChange={(e) => setForm({ ...form, shortDesc: e.target.value })}
                placeholder={lang === 'ar' ? 'وصف مختصر (EN)' : 'Short Description (EN)'}
                className="glass-input rounded-xl px-3.5 py-2.5 text-sm"
              />
              <textarea
                rows={2}
                value={form.shortDescAr}
                onChange={(e) => setForm({ ...form, shortDescAr: e.target.value })}
                placeholder={lang === 'ar' ? 'وصف مختصر (AR)' : 'Short Description (AR)'}
                className="glass-input rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <textarea
                rows={3}
                value={form.fullDesc}
                onChange={(e) => setForm({ ...form, fullDesc: e.target.value })}
                placeholder={lang === 'ar' ? 'الشرح الكامل (EN)' : 'Detailed Case Overview (EN)'}
                className="glass-input rounded-xl px-3.5 py-2.5 text-sm"
              />
              <textarea
                rows={3}
                value={form.fullDescAr}
                onChange={(e) => setForm({ ...form, fullDescAr: e.target.value })}
                placeholder={lang === 'ar' ? 'الشرح الكامل (AR)' : 'Detailed Case Overview (AR)'}
                className="glass-input rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>

            {/* Cover Image URL or Compressed Upload */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar' ? 'صورة المشروع الرئيسية (رابط أو رفع مضغوط)' : 'Cover Image (URL or Compressed Upload)'}
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  value={form.coverImage}
                  onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                  placeholder="https://... or upload image"
                  className="glass-input min-w-[200px] flex-1 rounded-xl px-3.5 py-2 text-xs"
                />
                <label className="glass-surface inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-cyan-400">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{lang === 'ar' ? 'رفع صورة' : 'Upload'}</span>
                  <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                </label>
              </div>
              {form.coverImage && (
                <img
                  src={form.coverImage}
                  alt="Cover preview"
                  className="h-28 w-full rounded-xl border border-slate-500/20 object-cover"
                />
              )}
            </div>

            {/* Gallery Images */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar' ? 'صور إضافية لصفحة التفاصيل' : 'Additional Gallery Images'}
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  value={galleryUrlInput}
                  onChange={(e) => setGalleryUrlInput(e.target.value)}
                  placeholder="https://..."
                  className="glass-input min-w-[180px] flex-1 rounded-xl px-3.5 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!galleryUrlInput.trim()) return;
                    setForm((prev) => ({
                      ...prev,
                      galleryImages: [...prev.galleryImages, galleryUrlInput.trim()],
                    }));
                    setGalleryUrlInput('');
                  }}
                  className="glass-surface cursor-pointer rounded-xl px-3 py-2 text-xs font-semibold"
                >
                  + URL
                </button>
                <label className="glass-surface inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-violet-400">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{lang === 'ar' ? 'رفع صور' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleGalleryUpload}
                    className="hidden"
                  />
                </label>
              </div>
              {form.galleryImages.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {form.galleryImages.map((img, i) => (
                    <div key={img + i} className="relative">
                      <img src={img} alt="" className="h-14 w-20 rounded-lg object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            galleryImages: prev.galleryImages.filter((_, idx) => idx !== i),
                          }))
                        }
                        className="absolute -right-1 -top-1 rounded-full bg-rose-500 p-0.5 text-white"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Services checkboxes */}
            <div>
              <div className="mb-1.5 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar' ? 'الخدمات المرتبطة' : 'Services Used'}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SERVICE_ITEMS.map((srv) => {
                  const selected = form.servicesUsed.includes(srv.titleEn);
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => toggleServiceOnProject(srv.titleEn)}
                      className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                        selected
                          ? 'bg-cyan-400/20 text-cyan-300 ring-1 ring-cyan-400/50'
                          : 'border border-slate-500/20 text-slate-400'
                      }`}
                    >
                      {srv.titleEn}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                placeholder={lang === 'ar' ? 'التقنيات (مفصولة بفاصلة)' : 'Tech stack (comma-separated)'}
                className="glass-input rounded-xl px-3.5 py-2.5 text-xs"
              />
              <div className="flex gap-2">
                <input
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  placeholder="2026"
                  className="glass-input w-24 rounded-xl px-3 py-2.5 text-xs"
                />
                <input
                  type="color"
                  value={form.accentColor}
                  onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
                  className="h-10 w-12 cursor-pointer rounded-xl border border-slate-500/20 bg-transparent p-1"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <textarea
                rows={2}
                value={highlightsInput}
                onChange={(e) => setHighlightsInput(e.target.value)}
                placeholder={lang === 'ar' ? 'أبرز الخصائص EN (سطر لكل ميزة)' : 'Key features EN (one per line)'}
                className="glass-input rounded-xl px-3.5 py-2 text-xs"
              />
              <textarea
                rows={2}
                value={highlightsArInput}
                onChange={(e) => setHighlightsArInput(e.target.value)}
                placeholder={lang === 'ar' ? 'أبرز الخصائص AR (سطر لكل ميزة)' : 'Key features AR (one per line)'}
                className="glass-input rounded-xl px-3.5 py-2 text-xs"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                value={form.liveUrl}
                onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                placeholder={lang === 'ar' ? 'رابط المشروع المباشر (اختياري)' : 'Live Project URL (optional)'}
                className="glass-input rounded-xl px-3.5 py-2.5 text-xs"
              />
              <input
                value={form.repoUrl || ''}
                onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
                placeholder={lang === 'ar' ? 'رابط المستودع (اختياري)' : 'Repository URL (optional)'}
                className="glass-input rounded-xl px-3.5 py-2.5 text-xs"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 px-5 py-3 text-xs font-bold text-slate-950"
            >
              <Plus className="h-4 w-4" />
              <span>
                {editingId
                  ? lang === 'ar'
                    ? 'حفظ التعديلات'
                    : 'Save Changes'
                  : lang === 'ar'
                    ? 'إضافة المشروع للمعرض'
                    : 'Publish Real Project'}
              </span>
            </button>
          </form>

          {/* Existing Projects List */}
          <div className="space-y-4 lg:col-span-5">
            <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text-heading)' }}>
              {lang === 'ar' ? 'المشاريع المنشورة' : 'Published Projects'}
            </h2>
            {state.projects.length === 0 ? (
              <div className="glass-surface rounded-3xl p-6 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {lang === 'ar'
                  ? 'لا توجد مشاريع مضافة حتى الآن. استخدم النموذج لإضافة مشاريعك الحقيقية.'
                  : 'No projects added yet. Use the form to add your real verified work.'}
              </div>
            ) : (
              state.projects.map((p) => (
                <div key={p.id} className="glass-surface rounded-2xl p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-display text-sm font-bold" style={{ color: 'var(--text-heading)' }}>
                        {lang === 'ar' ? p.titleAr || p.title : p.title}
                      </div>
                      <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {lang === 'ar' ? p.typeAr || p.type : p.type} · {p.year}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenProject(p.id)}
                        title="Open Project Page"
                        className="cursor-pointer rounded-lg border border-slate-500/20 p-1.5 text-cyan-400 hover:bg-slate-500/15"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditProject(p)}
                        title="Edit Project"
                        className="cursor-pointer rounded-lg border border-slate-500/20 p-1.5 text-blue-400 hover:bg-slate-500/15"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(p.id)}
                        title="Delete Project"
                        className="cursor-pointer rounded-lg border border-slate-500/20 p-1.5 text-rose-400 hover:bg-rose-500/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PROGRESS STATS */}
      {tab === 'stats' && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            {state.progressStats.map((stat) => (
              <div key={stat.id} className="glass-surface space-y-3 rounded-3xl p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono-tech text-xs font-bold text-cyan-400">{stat.id}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateStat(stat.id, {
                          mode: stat.mode === 'number' ? 'descriptor' : 'number',
                        })
                      }
                      className="cursor-pointer rounded-lg border border-slate-500/25 px-2.5 py-1 font-mono-tech text-[10px]"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {stat.mode === 'number' ? 'Counter' : 'Descriptor'}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStat(stat.id, { enabled: !stat.enabled })}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                        stat.enabled
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-500/20 text-slate-400'
                      }`}
                    >
                      {stat.enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      <span>{stat.enabled ? (lang === 'ar' ? 'ظاهر' : 'Visible') : lang === 'ar' ? 'مخفي' : 'Hidden'}</span>
                    </button>
                  </div>
                </div>

                {stat.mode === 'number' ? (
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      value={stat.prefix || ''}
                      onChange={(e) => updateStat(stat.id, { prefix: e.target.value })}
                      placeholder="Prefix (~)"
                      className="glass-input rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      value={stat.numericValue}
                      onChange={(e) => updateStat(stat.id, { numericValue: Number(e.target.value) })}
                      className="glass-input rounded-xl px-3 py-2 text-xs font-bold"
                    />
                    <input
                      value={stat.suffix || ''}
                      onChange={(e) => updateStat(stat.id, { suffix: e.target.value })}
                      placeholder="Suffix (%)"
                      className="glass-input rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={stat.textEn}
                      onChange={(e) => updateStat(stat.id, { textEn: e.target.value })}
                      placeholder="Descriptor EN"
                      className="glass-input rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      value={stat.textAr}
                      onChange={(e) => updateStat(stat.id, { textAr: e.target.value })}
                      placeholder="Descriptor AR"
                      className="glass-input rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={stat.labelEn}
                    onChange={(e) => updateStat(stat.id, { labelEn: e.target.value })}
                    placeholder="Label EN"
                    className="glass-input rounded-xl px-3 py-2 text-xs"
                  />
                  <input
                    value={stat.labelAr}
                    onChange={(e) => updateStat(stat.id, { labelAr: e.target.value })}
                    placeholder="Label AR"
                    className="glass-input rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={addCustomStat} className="glass-surface grid gap-3 rounded-3xl p-5 sm:grid-cols-4">
            <input
              type="number"
              value={newStatValue}
              onChange={(e) => setNewStatValue(Number(e.target.value))}
              placeholder="Value"
              className="glass-input rounded-xl px-3 py-2 text-xs"
            />
            <input
              value={newStatLabelEn}
              onChange={(e) => setNewStatLabelEn(e.target.value)}
              placeholder="Label (EN)"
              className="glass-input rounded-xl px-3 py-2 text-xs"
            />
            <input
              value={newStatLabelAr}
              onChange={(e) => setNewStatLabelAr(e.target.value)}
              placeholder="التسمية (AR)"
              className="glass-input rounded-xl px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2 text-xs font-bold text-slate-950"
            >
              + {lang === 'ar' ? 'إضافة إحصائية' : 'Add Metric'}
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: INQUIRIES INBOX */}
      {tab === 'inbox' && (
        <div className="space-y-4">
          {state.inquiries.length === 0 ? (
            <div className="glass-surface rounded-3xl p-8 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
              {lang === 'ar'
                ? 'لا توجد طلبات مشاريع مرسلة حتى الآن.'
                : 'No project requests received yet.'}
            </div>
          ) : (
            state.inquiries.map((inq) => (
              <div key={inq.id} className="glass-surface rounded-3xl p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-base font-bold" style={{ color: 'var(--text-heading)' }}>
                        {inq.name}
                      </span>
                      <span className="rounded-full bg-cyan-400/20 px-2.5 py-0.5 text-[10px] font-bold text-cyan-300">
                        {inq.serviceType}
                      </span>
                      {inq.budget && (
                        <span className="rounded-full bg-violet-400/20 px-2.5 py-0.5 font-mono-tech text-[10px] text-violet-300">
                          {inq.budget}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 font-mono-tech text-xs" style={{ color: 'var(--text-muted)' }}>
                      {inq.email} · {inq.phone} · {new Date(inq.createdAt).toLocaleString()}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateState((prev) => ({
                          ...prev,
                          inquiries: prev.inquiries.map((item) =>
                            item.id === inq.id
                              ? { ...item, status: item.status === 'new' ? 'reviewed' : 'new' }
                              : item,
                          ),
                        }))
                      }
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                        inq.status === 'reviewed'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-blue-500/20 text-blue-300'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>{inq.status === 'reviewed' ? 'Reviewed' : 'Mark Reviewed'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateState((prev) => ({
                          ...prev,
                          inquiries: prev.inquiries.filter((item) => item.id !== inq.id),
                        }))
                      }
                      className="cursor-pointer rounded-xl border border-rose-400/30 p-1.5 text-rose-400 hover:bg-rose-500/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                  {inq.description}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: CONTACT & LINKS SETTINGS */}
      {tab === 'settings' && (
        <form onSubmit={handleSaveContact} className="glass-surface max-w-2xl space-y-4 rounded-3xl p-6 sm:p-8">
          <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text-heading)' }}>
            {lang === 'ar' ? 'روابط التواصل والإرسال المباشر' : 'Contact & Social Links Configuration'}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Email
              </label>
              <input
                type="email"
                value={contactDraft.email}
                onChange={(e) => setContactDraft({ ...contactDraft, email: e.target.value })}
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                WhatsApp Number (digits with country code)
              </label>
              <input
                value={contactDraft.whatsappNumber}
                onChange={(e) => setContactDraft({ ...contactDraft, whatsappNumber: e.target.value })}
                placeholder="e.g. 970590000000"
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                GitHub URL
              </label>
              <input
                value={contactDraft.githubUrl}
                onChange={(e) => setContactDraft({ ...contactDraft, githubUrl: e.target.value })}
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                LinkedIn URL
              </label>
              <input
                value={contactDraft.linkedinUrl}
                onChange={(e) => setContactDraft({ ...contactDraft, linkedinUrl: e.target.value })}
                placeholder="https://linkedin.com/in/..."
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                X / Twitter URL
              </label>
              <input
                value={contactDraft.xUrl}
                onChange={(e) => setContactDraft({ ...contactDraft, xUrl: e.target.value })}
                placeholder="https://x.com/..."
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Instagram URL
              </label>
              <input
                value={contactDraft.instagramUrl}
                onChange={(e) => setContactDraft({ ...contactDraft, instagramUrl: e.target.value })}
                placeholder="https://instagram.com/..."
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Optional Form Webhook URL (e.g. Formspree endpoint for automatic email delivery)
            </label>
            <input
              value={contactDraft.webhookUrl}
              onChange={(e) => setContactDraft({ ...contactDraft, webhookUrl: e.target.value })}
              placeholder="https://formspree.io/f/..."
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 px-6 py-3 text-xs font-bold text-slate-950"
          >
            {lang === 'ar' ? 'حفظ الإعدادات' : 'Save Studio Settings'}
          </button>
        </form>
      )}
    </main>
  );
}
