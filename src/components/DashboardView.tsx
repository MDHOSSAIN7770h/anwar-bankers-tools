import React, { useState } from 'react';
import {
  GraduationCap,
  Award,
  Briefcase,
  TrendingUp,
  Plus,
  CheckCircle2,
  Calendar,
  ExternalLink,
  Copy,
  Printer,
  Search,
  Lock,
  Sparkles,
  Trash2,
  Clock,
  BookOpen,
} from 'lucide-react';
import {
  DashboardSubPage,
  OnlineSkillJob,
  SocialMediaButtonEntry,
  TrainingRecordItem,
} from '../types/banking';
import { UiLanguage } from '../data/bilingualText';
import { SocialMediaGeneratorCard } from './SocialMediaBar';

interface Props {
  activeSubPage: DashboardSubPage;
  onSelectSubPage: (sub: DashboardSubPage) => void;
  uiLang: UiLanguage;
  trainingRecords: TrainingRecordItem[];
  onChangeTrainingRecords: (next: TrainingRecordItem[]) => void;
  onlineSkillJobs: OnlineSkillJob[];
  socialMediaButtons: SocialMediaButtonEntry[];
  onChangeSocialMediaButtons: (next: SocialMediaButtonEntry[]) => void;
  adminUnlocked: boolean;
  onOpenAdminJobsManager: () => void;
  onNotify: (msg: string) => void;
}

export function DashboardView({
  activeSubPage,
  onSelectSubPage,
  uiLang,
  trainingRecords,
  onChangeTrainingRecords,
  onlineSkillJobs,
  socialMediaButtons,
  onChangeSocialMediaButtons,
  adminUnlocked,
  onOpenAdminJobsManager,
  onNotify,
}: Props) {
  // Training Enrollment Form state
  const [showEnrollForm, setShowEnrollForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newProvider, setNewProvider] = useState('');
  const [newCategory, setNewCategory] = useState('Banking & Finance');
  const [newInstructor, setNewInstructor] = useState('');
  const [newMode, setNewMode] = useState<TrainingRecordItem['mode']>('Online');
  const [newTargetDate, setNewTargetDate] = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  );
  const [newNotes, setNewNotes] = useState('');

  // Jobs filter state
  const [jobSearch, setJobSearch] = useState('');
  const [jobStatusFilter, setJobStatusFilter] = useState<'All' | 'Open' | 'Urgent'>('All');

  const enrolledTrainings = trainingRecords.filter((t) => t.status !== 'Completed');
  const completedTrainings = trainingRecords.filter((t) => t.status === 'Completed');
  const openJobs = onlineSkillJobs.filter((j) => j.status !== 'Closed');

  const filteredJobs = onlineSkillJobs.filter((job) => {
    if (jobStatusFilter !== 'All' && job.status !== jobStatusFilter) return false;
    if (!jobSearch.trim()) return true;
    const q = jobSearch.toLowerCase();
    return (
      job.title.toLowerCase().includes(q) ||
      job.category.toLowerCase().includes(q) ||
      job.clientOrPlatform.toLowerCase().includes(q) ||
      job.description.toLowerCase().includes(q) ||
      job.skills.some((s) => s.toLowerCase().includes(q))
    );
  });

  const handleAddTraining = (e: React.FormEvent, asCompleted = false) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    const id = `TRN-${Date.now().toString().slice(-4)}`;
    const item: TrainingRecordItem = {
      id,
      title: newTitle.trim(),
      provider: newProvider.trim() || 'ANWAR AI Banking Academy',
      category: newCategory.trim() || 'Banking & Finance',
      enrolledDate: today,
      targetCompletionDate: newTargetDate || today,
      progressPct: asCompleted ? 100 : 15,
      instructor: newInstructor.trim() || 'Lead Faculty',
      mode: newMode,
      status: asCompleted ? 'Completed' : 'Enrolled',
      completedDate: asCompleted ? today : undefined,
      gradeOrScore: asCompleted ? 'Completed (Verified)' : undefined,
      certificateId: asCompleted ? `ANWAR-CERT-${Date.now().toString().slice(-6)}` : undefined,
      notes: newNotes.trim() || undefined,
    };
    onChangeTrainingRecords([item, ...trainingRecords]);
    setNewTitle('');
    setNewProvider('');
    setNewInstructor('');
    setNewNotes('');
    setShowEnrollForm(false);
    onNotify(
      asCompleted
        ? `✅ Recorded completed training "${item.title}" & saved to Drive E:\\!`
        : `✅ Enrolled in "${item.title}" & saved to Drive E:\\!`
    );
  };

  const handleUpdateProgress = (id: string, delta: number) => {
    const today = new Date().toISOString().slice(0, 10);
    onChangeTrainingRecords(
      trainingRecords.map((t) => {
        if (t.id !== id) return t;
        const nextPct = Math.min(100, Math.max(0, t.progressPct + delta));
        if (nextPct === 100) {
          return {
            ...t,
            progressPct: 100,
            status: 'Completed',
            completedDate: today,
            gradeOrScore: t.gradeOrScore || '95% (Verified)',
            certificateId: t.certificateId || `ANWAR-CERT-${Date.now().toString().slice(-6)}`,
          };
        }
        return { ...t, progressPct: nextPct, status: nextPct > 0 ? 'In Progress' : 'Enrolled' };
      })
    );
  };

  const handleMarkCompleted = (item: TrainingRecordItem) => {
    const today = new Date().toISOString().slice(0, 10);
    onChangeTrainingRecords(
      trainingRecords.map((t) =>
        t.id === item.id
          ? {
              ...t,
              progressPct: 100,
              status: 'Completed',
              completedDate: today,
              gradeOrScore: t.gradeOrScore || '95% (Distinction)',
              certificateId: t.certificateId || `ANWAR-CERT-${Date.now().toString().slice(-6)}`,
            }
          : t
      )
    );
    onNotify(`🎓 "${item.title}" moved to Training Completed & saved to Drive E:\\!`);
  };

  const handleDeleteTraining = (id: string) => {
    onChangeTrainingRecords(trainingRecords.filter((t) => t.id !== id));
    onNotify('Removed training entry.');
  };

  const handlePrintCertificate = (item: TrainingRecordItem) => {
    const win = window.open('', '_blank', 'width=900,height=650');
    if (!win) {
      onNotify('Allow popups to print/save PDF certificate.');
      return;
    }
    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Certificate — ${item.title}</title>
  <style>
    body { font-family: Georgia, serif; background: #f7f6f2; margin: 0; padding: 36px; display: flex; justify-content: center; }
    .cert { background: #fff; border: 10px double #ea580c; padding: 48px 56px; max-width: 780px; width: 100%; text-align: center; box-shadow: 0 12px 32px rgba(0,0,0,0.08); }
    .badge { display: inline-block; background: #fff7ed; color: #c2410c; border: 1px solid #fdba74; padding: 6px 16px; border-radius: 999px; font-family: Arial, sans-serif; font-size: 12px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; }
    h1 { font-size: 34px; color: #0f172a; margin: 18px 0 8px; }
    .sub { font-size: 16px; color: #475569; margin-bottom: 24px; }
    .course { font-size: 24px; color: #059669; font-weight: bold; margin: 16px 0; }
    .meta { font-family: Arial, sans-serif; font-size: 14px; color: #334155; margin-top: 24px; line-height: 1.8; }
    .footer { margin-top: 40px; display: flex; justify-content: space-between; font-family: Arial, sans-serif; font-size: 13px; color: #475569; border-top: 1px solid #e2e8f0; padding-top: 16px; }
  </style>
</head>
<body>
  <div class="cert">
    <div class="badge">ANWAR AI — BANK AI AGENT • VERIFIED TRAINING CERTIFICATE</div>
    <h1>Certificate of Completion</h1>
    <div class="sub">This certifies successful completion of the professional training program:</div>
    <div class="course">${item.title}</div>
    <div class="meta">
      <strong>Training Provider:</strong> ${item.provider}<br/>
      <strong>Category:</strong> ${item.category} • <strong>Instructor:</strong> ${item.instructor}<br/>
      <strong>Completed On:</strong> ${item.completedDate || item.targetCompletionDate} • <strong>Score / Grade:</strong> ${item.gradeOrScore || 'Passed'}<br/>
      <strong>Certificate ID:</strong> ${item.certificateId || item.id}
    </div>
    <div class="footer">
      <div><strong>MDHOSSAIN</strong><br/>DEVELOPER • ANWAR AI</div>
      <div>Verified &amp; Archived on Drive E:\\</div>
    </div>
  </div>
  <script>window.print();</script>
</body>
</html>`);
    win.document.close();
  };

  const tabs: { id: DashboardSubPage; num: string; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'training-record', num: '1', label: 'Training Record', icon: GraduationCap },
    { id: 'training-completed', num: '2', label: 'Training Completed', icon: Award },
    { id: 'online-skills-selling', num: '3', label: 'Online Skills Selling', icon: Briefcase },
    { id: 'online-business', num: '4', label: 'Online Business', icon: TrendingUp },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Executive Dashboard Header + Quick Navigation Tabs */}
      <div className="rounded-3xl border border-[#E5E2D9] bg-white shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-orange-700 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              ANWAR AI — Personal Growth, Training, Skills &amp; Business Dashboard
            </div>
            <h1 className={`text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 ${uiLang === 'bn' ? 'font-bangla' : ''}`}>
              {activeSubPage === 'training-record'
                ? '1. Training Record (Enrolled List)'
                : activeSubPage === 'training-completed'
                  ? '2. Training Completed List'
                  : activeSubPage === 'online-skills-selling'
                    ? '3. Online Skills Selling — Live Job Board'
                    : '4. Online Business & Trading Hub'}
            </h1>
          </div>

          {/* 4 Quick Metric Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="rounded-xl bg-orange-50 border border-orange-200 px-3 py-2 text-center">
              <div className="font-mono font-extrabold text-lg text-orange-700">{enrolledTrainings.length}</div>
              <div className="text-[11px] font-semibold text-orange-900">Enrolled</div>
            </div>
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-center">
              <div className="font-mono font-extrabold text-lg text-emerald-700">{completedTrainings.length}</div>
              <div className="text-[11px] font-semibold text-emerald-900">Completed</div>
            </div>
            <div className="rounded-xl bg-sky-50 border border-sky-200 px-3 py-2 text-center">
              <div className="font-mono font-extrabold text-lg text-sky-700">{openJobs.length}</div>
              <div className="text-[11px] font-semibold text-sky-900">Active Jobs</div>
            </div>
            <div className="rounded-xl bg-violet-50 border border-violet-200 px-3 py-2 text-center">
              <div className="font-mono font-extrabold text-lg text-violet-700">{socialMediaButtons.length}</div>
              <div className="text-[11px] font-semibold text-violet-900">Social Links</div>
            </div>
          </div>
        </div>

        {/* 4 Dashboard Sub-Page Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeSubPage === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectSubPage(tab.id)}
                style={active ? { backgroundColor: '#ea580c', color: '#ffffff' } : undefined}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold border transition ${
                  active
                    ? 'bg-orange-600 text-white border-orange-700 shadow-sm btn-dark-contrast'
                    : 'bg-[#F4F2EC] text-slate-800 border-[#E2DED3] hover:border-orange-400 hover:bg-orange-50/50'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>
                  {tab.num}. {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          SUB-PAGE 1: TRAINING RECORD (ENROLLED TRAININGS)
         ===================================================================== */}
      {activeSubPage === 'training-record' && (
        <section className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-orange-600" />
                Enrolled Training Programs ({enrolledTrainings.length})
              </h2>
              <p className="text-xs text-slate-600">
                Track every training you have enrolled in, update progress, or mark completed to issue your certificate.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowEnrollForm((v) => !v)}
              style={{ backgroundColor: '#ea580c', color: '#ffffff' }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-orange-600 text-white btn-dark-contrast hover:bg-orange-700 shadow-xs"
            >
              <Plus className="w-4 h-4" style={{ color: '#ffffff' }} />
              <span style={{ color: '#ffffff' }}>Enroll New Training</span>
            </button>
          </div>

          {showEnrollForm && (
            <form
              onSubmit={(e) => handleAddTraining(e, false)}
              className="rounded-2xl bg-[#FAF9F5] border border-orange-200 p-4 space-y-3"
            >
              <div className="text-sm font-bold text-orange-900">Enroll in a New Training Program</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Training Course Title *"
                  className="rounded-xl bg-white border border-[#D8D4C8] px-3 py-2 text-sm text-slate-900"
                />
                <input
                  type="text"
                  value={newProvider}
                  onChange={(e) => setNewProvider(e.target.value)}
                  placeholder="Institute / Provider (e.g. BIBM, BBTA)"
                  className="rounded-xl bg-white border border-[#D8D4C8] px-3 py-2 text-sm text-slate-900"
                />
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="Category (e.g. Trade Finance, AI)"
                  className="rounded-xl bg-white border border-[#D8D4C8] px-3 py-2 text-sm text-slate-900"
                />
                <input
                  type="text"
                  value={newInstructor}
                  onChange={(e) => setNewInstructor(e.target.value)}
                  placeholder="Instructor / Faculty Name"
                  className="rounded-xl bg-white border border-[#D8D4C8] px-3 py-2 text-sm text-slate-900"
                />
                <select
                  value={newMode}
                  onChange={(e) => setNewMode(e.target.value as TrainingRecordItem['mode'])}
                  className="rounded-xl bg-white border border-[#D8D4C8] px-3 py-2 text-sm text-slate-900"
                >
                  <option value="Online">Online</option>
                  <option value="Classroom">Classroom</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
                <input
                  type="date"
                  value={newTargetDate}
                  onChange={(e) => setNewTargetDate(e.target.value)}
                  className="rounded-xl bg-white border border-[#D8D4C8] px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <input
                type="text"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Notes or key syllabus topics (optional)"
                className="w-full rounded-xl bg-white border border-[#D8D4C8] px-3 py-2 text-sm text-slate-900"
              />
              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowEnrollForm(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-[#D8D4C8] text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: '#059669', color: '#ffffff' }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white btn-dark-contrast"
                >
                  Save Enrollment to Drive E:\
                </button>
              </div>
            </form>
          )}

          {enrolledTrainings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8D4C8] bg-[#FAF9F5] p-8 text-center space-y-2">
              <GraduationCap className="w-8 h-8 text-orange-600 mx-auto" />
              <div className="font-bold text-slate-800">All enrolled trainings are completed!</div>
              <p className="text-xs text-slate-600">
                Click &quot;Enroll New Training&quot; above to add a new course or view your finished courses in Training Completed.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {enrolledTrainings.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#E2DED3] bg-[#FAF9F5] p-4 sm:p-5 space-y-3 hover:border-orange-300 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <span className="px-2 py-0.5 rounded-md font-mono text-[11px] font-bold bg-orange-100 text-orange-800">
                          {item.id}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900">
                          {item.status}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white border border-[#E2DED3] text-slate-700">
                          {item.mode}
                        </span>
                      </div>
                      <h3 className="font-bold text-slate-900 leading-snug">{item.title}</h3>
                      <div className="text-xs text-slate-600 mt-0.5">
                        {item.provider} • <strong>{item.category}</strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteTraining(item.id)}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                      title="Delete training record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 bg-white rounded-xl border border-[#EAE7DF] p-2.5">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                      <span>Enrolled: {item.enrolledDate}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Target: {item.targetCompletionDate}</span>
                    </div>
                  </div>

                  {item.notes && (
                    <p className="text-xs text-slate-700 leading-relaxed">{item.notes}</p>
                  )}

                  {/* Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-700">Progress</span>
                      <span className="font-mono text-orange-700">{item.progressPct}%</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-[#E6E2D8] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-orange-500 to-emerald-500 transition-all"
                        style={{ width: `${item.progressPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleUpdateProgress(item.id, 15)}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-[#D8D4C8] text-slate-800 hover:border-orange-400"
                    >
                      +15% Progress
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMarkCompleted(item)}
                      style={{ backgroundColor: '#059669', color: '#ffffff' }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 text-white btn-dark-contrast hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
                      <span style={{ color: '#ffffff' }}>Mark Completed</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          SUB-PAGE 2: TRAINING COMPLETED LIST
         ===================================================================== */}
      {activeSubPage === 'training-completed' && (
        <section className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-600" />
                Training Completed List ({completedTrainings.length})
              </h2>
              <p className="text-xs text-slate-600">
                All verified completed courses, scores, and printable certificates archived permanently on Drive E:\.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowEnrollForm((v) => !v)}
              style={{ backgroundColor: '#059669', color: '#ffffff' }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 text-white btn-dark-contrast hover:bg-emerald-700"
            >
              <Plus className="w-4 h-4" style={{ color: '#ffffff' }} />
              <span style={{ color: '#ffffff' }}>Add Completed Training</span>
            </button>
          </div>

          {showEnrollForm && (
            <form
              onSubmit={(e) => handleAddTraining(e, true)}
              className="rounded-2xl bg-emerald-50/60 border border-emerald-200 p-4 space-y-3"
            >
              <div className="text-sm font-bold text-emerald-900">Record a Completed Training</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Completed Course Title *"
                  className="rounded-xl bg-white border border-[#D8D4C8] px-3 py-2 text-sm text-slate-900"
                />
                <input
                  type="text"
                  value={newProvider}
                  onChange={(e) => setNewProvider(e.target.value)}
                  placeholder="Certifying Institute / Provider"
                  className="rounded-xl bg-white border border-[#D8D4C8] px-3 py-2 text-sm text-slate-900"
                />
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="Category"
                  className="rounded-xl bg-white border border-[#D8D4C8] px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowEnrollForm(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-[#D8D4C8] text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: '#059669', color: '#ffffff' }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white btn-dark-contrast"
                >
                  Save Completed Training
                </button>
              </div>
            </form>
          )}

          {completedTrainings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8D4C8] bg-[#FAF9F5] p-8 text-center">
              <Award className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
              <div className="font-bold text-slate-800">No completed trainings recorded yet.</div>
            </div>
          ) : (
            <div className="space-y-3">
              {completedTrainings.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-emerald-200 bg-[#FAF9F5] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-600 text-white">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Completed
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-600">
                        Cert: {item.certificateId || item.id}
                      </span>
                      {item.gradeOrScore && (
                        <span className="px-2 py-0.5 rounded-lg text-xs font-bold bg-orange-50 text-orange-800 border border-orange-200">
                          {item.gradeOrScore}
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-slate-900">{item.title}</h3>
                    <div className="text-xs text-slate-600">
                      {item.provider} • {item.category} • Completed on{' '}
                      <strong>{item.completedDate || item.targetCompletionDate}</strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handlePrintCertificate(item)}
                      style={{ backgroundColor: '#0f172a', color: '#ffffff' }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white btn-dark-contrast hover:bg-slate-800"
                    >
                      <Printer className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
                      <span style={{ color: '#ffffff' }}>Certificate</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTraining(item.id)}
                      className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200"
                      title="Delete record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          SUB-PAGE 3: ONLINE SKILLS SELLING (ADMIN-MANAGED JOB LISTS)
         ===================================================================== */}
      {activeSubPage === 'online-skills-selling' && (
        <section className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-orange-600" />
                Online Skills Selling — Job Board ({filteredJobs.length})
              </h2>
              <p className="text-xs text-slate-600">
                Live remote &amp; freelance skill-selling job list updated directly by Admin from the Admin Panel.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAdminJobsManager}
              style={{ backgroundColor: '#0f172a', color: '#ffffff' }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-900 text-white btn-dark-contrast hover:bg-slate-800 shadow-xs"
            >
              <Lock className="w-4 h-4 text-amber-400" />
              <span style={{ color: '#ffffff' }}>
                {adminUnlocked ? 'Admin: Update Job List' : 'Admin Login to Update Jobs'}
              </span>
            </button>
          </div>

          {/* Search & Status Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={jobSearch}
                onChange={(e) => setJobSearch(e.target.value)}
                placeholder="Search jobs by skill, title, category, or platform..."
                className="w-full rounded-xl bg-[#F4F2EC] border border-[#E2DED3] pl-10 pr-4 py-2 text-sm text-slate-900 focus:outline-none focus:border-orange-500"
              />
            </div>
            <div className="flex items-center gap-1.5">
              {(['All', 'Open', 'Urgent'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setJobStatusFilter(st)}
                  style={jobStatusFilter === st ? { backgroundColor: '#ea580c', color: '#ffffff' } : undefined}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                    jobStatusFilter === st
                      ? 'bg-orange-600 text-white border-orange-700 btn-dark-contrast'
                      : 'bg-[#F4F2EC] text-slate-700 border-[#E2DED3] hover:border-orange-400'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {filteredJobs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8D4C8] bg-[#FAF9F5] p-8 text-center">
              <Briefcase className="w-8 h-8 text-orange-600 mx-auto mb-2" />
              <div className="font-bold text-slate-800">No matching online skill jobs right now.</div>
              <p className="text-xs text-slate-600 mt-1">
                Admin can publish new remote jobs anytime from Admin Panel → Online Skills Jobs Manager.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredJobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-2xl border border-[#E2DED3] bg-[#FAF9F5] p-5 space-y-3 hover:border-orange-300 transition flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            job.status === 'Urgent'
                              ? 'bg-rose-600 text-white'
                              : job.status === 'Closed'
                                ? 'bg-slate-200 text-slate-700'
                                : 'bg-emerald-600 text-white'
                          }`}
                        >
                          {job.status}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-orange-50 text-orange-800 border border-orange-200">
                          {job.category}
                        </span>
                      </div>
                      <span className="font-mono text-xs font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                        {job.budgetOrRate}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 leading-snug">{job.title}</h3>
                    <div className="text-xs text-slate-600">
                      <strong>Client / Platform:</strong> {job.clientOrPlatform} • <strong>Deadline:</strong> {job.deadline}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{job.description}</p>

                    <div className="flex flex-wrap gap-1.5">
                      {job.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-white border border-[#E2DED3] text-slate-800"
                        >
                          #{skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E8E4DA]">
                    <span className="text-[11px] text-slate-500">
                      Updated {job.postedAt} by {job.updatedBy}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(
                            `${job.title}\nBudget: ${job.budgetOrRate}\nSkills: ${job.skills.join(', ')}\nLink: ${job.applyUrl}\n${job.description}`
                          );
                          onNotify('Copied job details to clipboard!');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-[#D8D4C8] text-slate-800 hover:bg-[#EFECE4]"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </button>
                      {job.status !== 'Closed' && (
                        <a
                          href={job.applyUrl || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ backgroundColor: '#ea580c', color: '#ffffff' }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-orange-600 text-white btn-dark-contrast hover:bg-orange-700"
                        >
                          <span style={{ color: '#ffffff' }}>Apply / Open</span>
                          <ExternalLink className="w-3.5 h-3.5" style={{ color: '#ffffff' }} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
          SUB-PAGE 4: ONLINE BUSINESS — "You can start your Trading"
         ===================================================================== */}
      {activeSubPage === 'online-business' && (
        <section className="rounded-3xl border-2 border-orange-300 bg-gradient-to-br from-[#FFF7ED] via-white to-[#ECFDF5] shadow-md p-6 sm:p-10 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-600 to-amber-500 text-white flex items-center justify-center mx-auto shadow-md">
              <TrendingUp className="w-8 h-8" />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-900 border border-emerald-200">
              Online Business Status • Ready
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              You can start your Trading
            </h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              Your Online Business desk is active inside ANWAR AI. Manage your social media links below, keep your trading discipline &amp; risk controls clear, and record every completed business note automatically to Drive E:\.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="rounded-2xl bg-white border border-[#E5E2D9] p-4 space-y-1.5 shadow-2xs">
              <div className="text-xs font-bold uppercase tracking-wider text-orange-700 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" />
                1. Capital &amp; Risk Discipline
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                Define fixed position sizing, daily loss limits, and stop-loss rules before entering any trade.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#E5E2D9] p-4 space-y-1.5 shadow-2xs">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                2. Compliance &amp; FX Awareness
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                Ensure all local securities, brokerage, and foreign exchange guidelines are strictly observed.
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#E5E2D9] p-4 space-y-1.5 shadow-2xs">
              <div className="text-xs font-bold uppercase tracking-wider text-sky-700 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" />
                3. Daily Trade Journal
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                Use ANWAR AI Excel Tools (04 &amp; 09) and Study Content to log entries, exits, and monthly P&amp;L to Drive E:\.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
          SOCIAL MEDIA LINK GENERATOR (Facebook, YouTube, Twitter, WhatsApp, Telegram)
         ===================================================================== */}
      <SocialMediaGeneratorCard
        buttons={socialMediaButtons}
        onChangeButtons={onChangeSocialMediaButtons}
        onNotify={onNotify}
      />
    </div>
  );
}
