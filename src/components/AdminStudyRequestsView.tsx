import React from 'react';
import { BookOpen, CheckCircle2, Clock, Eye, Trash2 } from 'lucide-react';
import { StudyBookRequestItem } from '../types/banking';

interface Props {
  requests: StudyBookRequestItem[];
  onChangeRequests: (next: StudyBookRequestItem[]) => void;
  onNotify: (msg: string) => void;
}

export function AdminStudyRequestsView({ requests, onChangeRequests, onNotify }: Props) {
  const pendingCount = requests.filter((r) => r.status === 'Pending').length;
  const fulfilledCount = requests.filter((r) => r.status === 'Fulfilled').length;

  const setStatus = (id: string, status: StudyBookRequestItem['status']) => {
    onChangeRequests(requests.map((r) => (r.id === id ? { ...r, status } : r)));
    onNotify(`Marked request as ${status}`);
  };

  const removeRequest = (id: string) => {
    onChangeRequests(requests.filter((r) => r.id !== id));
    onNotify('Removed book/content request from Admin Panel');
  };

  return (
    <div className="space-y-5 pb-20">
      <div className="rounded-3xl border border-[#DFDBD0] bg-gradient-to-r from-[#FFF7ED] via-white to-[#ECFDF5] p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 mb-1.5">
            <BookOpen className="w-3.5 h-3.5" />
            Admin Panel • Study Content Deposit Box
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Submitted Book &amp; Content Requests
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            All user submissions from the &quot;Write your book name or content&quot; form under Study Content appear here.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 text-xs font-bold">
          <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-amber-600" />
            <span>Pending: {pendingCount}</span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Fulfilled: {fulfilledCount}</span>
          </div>
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8D4C8] bg-white p-10 text-center space-y-2">
          <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No book or content requests submitted yet.</p>
          <p className="text-xs text-slate-500">
            When users type a book name or content under Study Content and click Submit, it is deposited directly here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <div
              key={req.id}
              className="rounded-2xl border border-[#E2DED3] bg-white p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      req.status === 'Fulfilled'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : req.status === 'Reviewed'
                          ? 'bg-sky-50 text-sky-800 border-sky-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {req.status}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    {req.id} • {req.submittedAt}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 break-words font-bangla">
                  {req.bookOrContentName}
                </h3>
                {req.details && (
                  <p className="text-xs text-slate-700 whitespace-pre-wrap font-bangla">
                    {req.details}
                  </p>
                )}
                <p className="text-[11px] text-slate-500">
                  Requested By: <strong className="text-slate-800">{req.requestedBy}</strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setStatus(req.id, 'Reviewed')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-sky-50 text-sky-800 border border-sky-200 hover:bg-sky-100"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Reviewed
                </button>
                <button
                  type="button"
                  onClick={() => setStatus(req.id, 'Fulfilled')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Fulfilled
                </button>
                <button
                  type="button"
                  onClick={() => removeRequest(req.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                  title="Delete Request"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
