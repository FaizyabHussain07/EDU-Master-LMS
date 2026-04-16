import React, { useState, useEffect } from 'react';
import { 
  Award, 
  Search, 
  Download, 
  Trash2, 
  Eye,
  User,
  BookOpen,
  Calendar
} from 'lucide-react';
import { useUIStore } from '../../store/uiStore';
import Loader from '../../components/shared/Loader';
import { cn } from '../../lib/utils';
import { formatDate } from '../../utils/formatDate';

import { certificateService } from '../../services/certificate.service';

/**
 * @purpose Admin certificate management page
 * @author EduMaster Architect
 */
export const ManageCertificates = () => {
  const [certificates, setCertificates] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { addToast } = useUIStore();

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      const data = await certificateService.getAllCertificates();
      setCertificates(data);
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to fetch certificates' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevoke = async (id: string) => {
    if (!window.confirm('Are you sure you want to revoke this certificate?')) return;
    try {
      await certificateService.revokeCertificate(id);
      addToast({ type: 'success', message: 'Certificate revoked' });
      fetchCertificates();
    } catch (error) {
      addToast({ type: 'error', message: 'Failed to revoke certificate' });
    }
  };

  const filteredCertificates = certificates.filter(cert => 
    cert.studentName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cert.courseTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cert.serialNumber?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">
          Manage <span className="text-accent">Certificates</span>
        </h1>
        <p className="text-slate-500 font-medium">View and verify all certificates issued by the platform.</p>
      </div>

      {/* Search */}
      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-accent transition-colors" />
        <input 
          type="text"
          placeholder="Search by student, course, or serial number..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-8 focus:ring-accent/5 focus:border-accent outline-none transition-all font-medium shadow-sm"
        />
      </div>

      {/* Certificates Table */}
      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Student</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Course</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Serial Number</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Issued Date</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredCertificates.map((cert) => (
                <tr key={cert.id} className="hover:bg-slate-50/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center shrink-0 border border-slate-200">
                        <User className="h-4 w-4" />
                      </div>
                      <span className="text-sm font-bold text-slate-900">{cert.studentName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-accent" />
                      <span className="text-xs font-bold text-slate-600">{cert.courseTitle}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
                      {cert.serialNumber}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(cert.issuedAt)}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 text-slate-400 hover:text-accent transition-colors" title="View">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button className="p-2 text-slate-400 hover:text-success transition-colors" title="Download">
                        <Download className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleRevoke(cert.id)}
                        className="p-2 text-slate-400 hover:text-danger transition-colors" 
                        title="Revoke"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageCertificates;
