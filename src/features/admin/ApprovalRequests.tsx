import React, { useState, useEffect } from 'react';
import { 
  CheckSquare, 
  CheckCircle, 
  XCircle, 
  Clock, 
  User, 
  BookOpen, 
  FileText,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { approvalService } from '../../services/approval.service';
import { useUIStore } from '../../store/uiStore';
import { useAuthStore } from '../../store/authStore';
import Loader from '../../components/shared/Loader';
import { cn } from '../../lib/utils';
import { formatDate } from '../../utils/formatDate';

/**
 * @purpose Admin approval requests management
 * @author EduMaster Architect
 */
export const ApprovalRequests = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [adminNote, setAdminNote] = useState('');
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  
  const { user } = useAuthStore();
  const { addToast } = useUIStore();

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const data = await approvalService.getPendingRequests();
      setRequests(data);
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to fetch requests' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleApprove = async (requestId: string) => {
    try {
      await approvalService.approveRequest(requestId, user.uid, adminNote);
      addToast({ type: 'success', message: 'Request approved successfully' });
      setAdminNote('');
      setSelectedRequestId(null);
      fetchRequests();
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to approve request' });
    }
  };

  const handleReject = async (requestId: string) => {
    if (!adminNote) {
      addToast({ type: 'error', message: 'Please provide a reason for rejection' });
      return;
    }
    
    try {
      await approvalService.rejectRequest(requestId, user.uid, adminNote);
      addToast({ type: 'success', message: 'Request rejected' });
      setAdminNote('');
      setSelectedRequestId(null);
      fetchRequests();
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to reject request' });
    }
  };

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
            Approval <span className="text-accent">Requests</span>
          </h1>
          <p className="text-slate-500 font-medium">Review and approve content submitted by teachers.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Requests List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="panel overflow-hidden">
            <div className="panel-header">
              <h2 className="panel-title">Pending Queue</h2>
              <div className="badge bg-warning/10 text-warning border-warning/20">{requests.length} Pending</div>
            </div>
            <div className="divide-y divide-slate-50">
              {requests.map((request) => (
                <div 
                  key={request.id} 
                  className={cn(
                    "p-6 transition-all cursor-pointer hover:bg-slate-50/50",
                    selectedRequestId === request.id ? "bg-slate-50 border-l-4 border-accent" : ""
                  )}
                  onClick={() => setSelectedRequestId(request.id)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className={cn(
                        "h-12 w-12 rounded-xl flex items-center justify-center shrink-0 border shadow-sm",
                        request.type === 'lesson' ? "bg-blue-50 text-accent border-blue-100" :
                        request.type === 'quiz' ? "bg-purple-50 text-purple-600 border-purple-100" :
                        "bg-emerald-50 text-success border-emerald-100"
                      )}>
                        {request.type === 'lesson' ? <BookOpen className="h-6 w-6" /> :
                         request.type === 'quiz' ? <CheckSquare className="h-6 w-6" /> :
                         <FileText className="h-6 w-6" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                            {request.type} Request
                          </span>
                          <span className="h-1 w-1 rounded-full bg-slate-300"></span>
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                            {formatDate(request.createdAt)}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 leading-tight">
                          {request.data?.title || 'Untitled Request'}
                        </h3>
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex items-center gap-1.5">
                            <div className="h-5 w-5 rounded-full bg-slate-200 overflow-hidden border border-slate-300">
                              <img src={`https://picsum.photos/seed/${request.teacherId}/50/50`} alt="Teacher" referrerPolicy="no-referrer" />
                            </div>
                            <span className="text-xs font-bold text-slate-600">Teacher ID: {request.teacherId.substring(0, 8)}...</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-warning" />
                    </div>
                  </div>
                </div>
              ))}
              {requests.length === 0 && (
                <div className="p-20 text-center">
                  <div className="inline-flex p-4 rounded-2xl bg-slate-50 text-slate-400 mb-4">
                    <CheckCircle className="h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">All caught up!</h3>
                  <p className="text-slate-500">There are no pending approval requests at the moment.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Review Panel */}
        <div className="space-y-6">
          <div className="panel sticky top-24">
            <div className="panel-header">
              <h2 className="panel-title">Review Action</h2>
            </div>
            {selectedRequestId ? (
              <div className="p-6 space-y-6">
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Request Details</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Type:</span>
                      <span className="font-bold text-slate-900 capitalize">{requests.find(r => r.id === selectedRequestId)?.type}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Course ID:</span>
                      <span className="font-bold text-slate-900">{requests.find(r => r.id === selectedRequestId)?.courseId.substring(0, 12)}...</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Admin Note / Feedback</label>
                  <textarea 
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                    placeholder="Provide feedback or notes for the teacher..."
                    className="w-full p-4 bg-white border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-medium text-sm min-h-[120px]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => handleReject(selectedRequestId)}
                    className="flex items-center justify-center gap-2 py-3 bg-white border-2 border-danger/10 text-danger font-black rounded-xl hover:bg-danger/5 transition-all text-[10px] uppercase tracking-widest"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                  <button 
                    onClick={() => handleApprove(selectedRequestId)}
                    className="flex items-center justify-center gap-2 py-3 bg-accent text-white font-black rounded-xl hover:bg-blue-600 transition-all text-[10px] uppercase tracking-widest shadow-lg shadow-blue-100"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Approve
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center">
                <div className="inline-flex p-3 rounded-xl bg-slate-50 text-slate-300 mb-3">
                  <AlertCircle className="h-6 w-6" />
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select a request to review</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApprovalRequests;
