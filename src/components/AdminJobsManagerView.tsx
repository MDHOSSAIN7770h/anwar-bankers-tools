import React, { useState } from 'react';
import { Briefcase, Plus, Trash2, CheckCircle2, Edit3, Save, X, ExternalLink } from 'lucide-react';
import { OnlineSkillJob } from '../types/banking';

interface Props {
  jobs: OnlineSkillJob[];
  onChangeJobs: (next: OnlineSkillJob[]) => void;
  officerName: string;
  onNotify: (msg: string) => void;
}

export function AdminJobsManagerView({ jobs, onChangeJobs, officerName, onNotify }: Props) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Finance & Excel');
  const [clientOrPlatform, setClientOrPlatform] = useState('');
  const [budgetOrRate, setBudgetOrRate] = useState('');
  const [skillsRaw, setSkillsRaw] = useState('');
  const [deadline, setDeadline] = useState(
    new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)
  );
  const [applyUrl, setApplyUrl] = useState('');
  const [status, setStatus] = useState<OnlineSkillJob['status']>('Open');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const resetForm = () => {
    setTitle('');
    setCategory('Finance & Excel');
    setClientOrPlatform('');
    setBudgetOrRate('');
    setSkillsRaw('');
    setDeadline(new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
    setApplyUrl('');
    setStatus('Open');
    setDescription('');
    setEditingId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const skills = skillsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const normalizedUrl = applyUrl.trim()
      ? /^https?:\/\//i.test(applyUrl.trim())
        ? applyUrl.trim()
        : `https://${applyUrl.trim()}`
      : 'https://www.upwork.com/';

    if (editingId) {
      onChangeJobs(
        jobs.map((j) =>
          j.id === editingId
            ? {
                ...j,
                title: title.trim(),
                category: category.trim() || 'Online Skills',
                clientOrPlatform: clientOrPlatform.trim() || 'Remote Client',
                budgetOrRate: budgetOrRate.trim() || 'Negotiable',
                skills: skills.length > 0 ? skills : ['Remote Skill'],
                deadline,
                applyUrl: normalizedUrl,
                status,
                description: description.trim() || 'Updated by Admin.',
                postedAt: new Date().toISOString().slice(0, 10),
                updatedBy: officerName || 'Admin',
              }
            : j
        )
      );
      onNotify(`✅ Updated job "${title.trim()}" on Online Skills Selling & saved to Drive E:\\!`);
      resetForm();
      return;
    }

    const newJob: OnlineSkillJob = {
      id: `JOB-${Date.now().toString().slice(-4)}`,
      title: title.trim(),
      category: category.trim() || 'Online Skills',
      clientOrPlatform: clientOrPlatform.trim() || 'Remote Client',
      budgetOrRate: budgetOrRate.trim() || 'Negotiable',
      skills: skills.length > 0 ? skills : ['Remote Skill'],
      deadline,
      applyUrl: normalizedUrl,
      description: description.trim() || 'Posted by Admin for Online Skills Selling.',
      status,
      postedAt: new Date().toISOString().slice(0, 10),
      updatedBy: officerName || 'Admin',
    };
    onChangeJobs([newJob, ...jobs]);
    onNotify(`✅ Published new job "${newJob.title}" to Dashboard → Online Skills Selling & saved to Drive E:\\!`);
    resetForm();
  };

  const startEdit = (job: OnlineSkillJob) => {
    setEditingId(job.id);
    setTitle(job.title);
    setCategory(job.category);
    setClientOrPlatform(job.clientOrPlatform);
    setBudgetOrRate(job.budgetOrRate);
    setSkillsRaw(job.skills.join(', '));
    setDeadline(job.deadline);
    setApplyUrl(job.applyUrl);
    setStatus(job.status);
    setDescription(job.description);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cycleStatus = (job: OnlineSkillJob) => {
    const next: OnlineSkillJob['status'] =
      job.status === 'Open' ? 'Urgent' : job.status === 'Urgent' ? 'Closed' : 'Open';
    onChangeJobs(jobs.map((j) => (j.id === job.id ? { ...j, status: next } : j)));
    onNotify(`Set "${job.title}" status to ${next}.`);
  };

  const handleDelete = (id: string) => {
    onChangeJobs(jobs.filter((j) => j.id !== id));
    onNotify('Removed job from Online Skills Selling.');
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="rounded-3xl border border-[#E5E2D9] bg-white shadow-sm p-5 sm:p-6">
        <div className="text-xs font-bold uppercase tracking-wider text-orange-700 flex items-center gap-1.5">
          <Briefcase className="w-4 h-4" />
          Admin Panel • Online Skills Selling Job Manager
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
          Manage Online Skills Selling Job List ({jobs.length})
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Every job you publish, edit, or close here updates immediately in <strong>Dashboard → 3. Online Skills Selling</strong> and persists to Drive E:\.
        </p>
      </div>

      {/* Add / Edit Job Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border-2 border-orange-200 bg-white shadow-sm p-5 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            {editingId ? <Edit3 className="w-4 h-4 text-orange-600" /> : <Plus className="w-4 h-4 text-orange-600" />}
            {editingId ? 'Edit Existing Job Listing' : 'Publish New Online Skills Selling Job'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-[#F4F2EC] text-slate-700"
            >
              <X className="w-3.5 h-3.5" />
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Job Title *"
            className="rounded-xl bg-[#FAF9F5] border border-[#D8D4C8] px-3.5 py-2 text-sm text-slate-900"
          />
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category (e.g. Finance & Excel, AI)"
            className="rounded-xl bg-[#FAF9F5] border border-[#D8D4C8] px-3.5 py-2 text-sm text-slate-900"
          />
          <input
            type="text"
            value={clientOrPlatform}
            onChange={(e) => setClientOrPlatform(e.target.value)}
            placeholder="Client / Platform (e.g. Upwork, Direct)"
            className="rounded-xl bg-[#FAF9F5] border border-[#D8D4C8] px-3.5 py-2 text-sm text-slate-900"
          />
          <input
            type="text"
            value={budgetOrRate}
            onChange={(e) => setBudgetOrRate(e.target.value)}
            placeholder="Budget / Rate (e.g. $400 / Project)"
            className="rounded-xl bg-[#FAF9F5] border border-[#D8D4C8] px-3.5 py-2 text-sm text-slate-900"
          />
          <input
            type="text"
            value={skillsRaw}
            onChange={(e) => setSkillsRaw(e.target.value)}
            placeholder="Skills (comma-separated: Excel, UCP 600, AI)"
            className="rounded-xl bg-[#FAF9F5] border border-[#D8D4C8] px-3.5 py-2 text-sm text-slate-900"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as OnlineSkillJob['status'])}
              className="rounded-xl bg-[#FAF9F5] border border-[#D8D4C8] px-3 py-2 text-sm font-semibold text-slate-900"
            >
              <option value="Open">Open</option>
              <option value="Urgent">Urgent</option>
              <option value="Closed">Closed</option>
            </select>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="rounded-xl bg-[#FAF9F5] border border-[#D8D4C8] px-2.5 py-2 text-sm text-slate-900"
            />
          </div>
        </div>

        <input
          type="text"
          value={applyUrl}
          onChange={(e) => setApplyUrl(e.target.value)}
          placeholder="Apply / Job Link (https://...)"
          className="w-full rounded-xl bg-[#FAF9F5] border border-[#D8D4C8] px-3.5 py-2 text-sm text-slate-900"
        />

        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Job scope, deliverables, and instructions..."
          className="w-full rounded-xl bg-[#FAF9F5] border border-[#D8D4C8] px-3.5 py-2 text-sm text-slate-900"
        />

        <div className="flex justify-end">
          <button
            type="submit"
            style={{ backgroundColor: '#ea580c', color: '#ffffff' }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-orange-600 text-white btn-dark-contrast hover:bg-orange-700 shadow-xs"
          >
            {editingId ? <Save className="w-4 h-4" style={{ color: '#ffffff' }} /> : <Plus className="w-4 h-4" style={{ color: '#ffffff' }} />}
            <span style={{ color: '#ffffff' }}>
              {editingId ? 'Save Job Changes' : 'Publish Job to Dashboard'}
            </span>
          </button>
        </div>
      </form>

      {/* Current Jobs Table / List */}
      <div className="rounded-2xl border border-[#E5E2D9] bg-white shadow-sm p-5 space-y-3">
        <div className="text-sm font-bold text-slate-900">Published Jobs ({jobs.length})</div>
        {jobs.map((job) => (
          <div
            key={job.id}
            className="rounded-2xl border border-[#E2DED3] bg-[#FAF9F5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-500">{job.id}</span>
                <button
                  type="button"
                  onClick={() => cycleStatus(job)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold cursor-pointer ${
                    job.status === 'Urgent'
                      ? 'bg-rose-600 text-white'
                      : job.status === 'Closed'
                        ? 'bg-slate-300 text-slate-800'
                        : 'bg-emerald-600 text-white'
                  }`}
                  title="Click to cycle status (Open -> Urgent -> Closed)"
                >
                  {job.status} ↻
                </button>
                <span className="text-xs font-bold text-emerald-800">{job.budgetOrRate}</span>
                <span className="text-xs text-slate-600">{job.clientOrPlatform}</span>
              </div>
              <div className="font-bold text-slate-900">{job.title}</div>
              <div className="text-xs text-slate-600 line-clamp-1">{job.description}</div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {job.applyUrl && (
                <a
                  href={job.applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl bg-white border border-[#D8D4C8] text-sky-700 hover:bg-sky-50"
                  title="Open Apply URL"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              <button
                type="button"
                onClick={() => startEdit(job)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-[#D8D4C8] text-slate-800 hover:border-orange-400"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(job.id)}
                className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200"
                title="Delete job"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {jobs.length === 0 && (
          <div className="text-center py-6 text-xs text-slate-500 flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            No jobs published yet — use the form above to add your first Online Skills Selling job.
          </div>
        )}
      </div>
    </div>
  );
}
