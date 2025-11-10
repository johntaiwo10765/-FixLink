import React, { useEffect, useState } from 'react';
import { Shield, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { useAuthStore } from '../../store/authStore';
import { EscrowService } from '../../services/escrowService';
import { JobService } from '../../services/jobService';
import { Escrow as EscrowType, EscrowStatus, Job } from '../../types';

export const Escrow: React.FC = () => {
  const { user } = useAuthStore();
  const [escrows, setEscrows] = useState<EscrowType[]>([]);
  const [jobsMap, setJobsMap] = useState<Map<string, Job>>(new Map());
  const [selectedEscrow, setSelectedEscrow] = useState<EscrowType | null>(null);
  const [isDisputeModalOpen, setIsDisputeModalOpen] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');

  useEffect(() => {
    if (user) {
      loadEscrows();
    }
  }, [user]);

  const loadEscrows = () => {
    if (!user) return;

    const allEscrows = EscrowService.getAllEscrows();
    const userEscrows = allEscrows.filter((escrow) => escrow.clientId === user.id);
    setEscrows(userEscrows);

    const jobs = new Map<string, Job>();
    userEscrows.forEach((escrow) => {
      const job = JobService.getJobById(escrow.jobId);
      if (job) {
        jobs.set(escrow.jobId, job);
      }
    });
    setJobsMap(jobs);
  };

  const handleReportDispute = () => {
    if (!user || !selectedEscrow || !disputeReason.trim()) return;

    const result = JobService.reportDispute(selectedEscrow.jobId, user.id, disputeReason);

    if (result.success) {
      setIsDisputeModalOpen(false);
      setDisputeReason('');
      setSelectedEscrow(null);
      loadEscrows();
      alert('Dispute reported successfully. Our team will review and resolve this shortly.');
    } else {
      alert(result.error || 'Failed to report dispute');
    }
  };

  const getStatusBadge = (status: EscrowStatus) => {
    const config: Record<EscrowStatus, { variant: 'success' | 'warning' | 'error' | 'info'; label: string }> = {
      [EscrowStatus.LOCKED]: { variant: 'warning', label: 'Locked' },
      [EscrowStatus.RELEASED]: { variant: 'success', label: 'Released' },
      [EscrowStatus.DISPUTED]: { variant: 'error', label: 'Disputed' },
      [EscrowStatus.REFUNDED]: { variant: 'info', label: 'Refunded' },
    };

    return <Badge variant={config[status].variant}>{config[status].label}</Badge>;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-heading font-bold text-gray-800 mb-2">Escrow</h1>
        <p className="text-gray-600">Your payments are safely locked in escrow</p>
      </div>

      {escrows.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <Shield className="w-16 h-16 text-primary mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Secure Payments</h2>
            <p className="text-gray-600 max-w-md mx-auto">
              All your payments are protected by our escrow system. Funds are only released when
              you confirm job completion.
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {escrows.map((escrow) => {
            const job = jobsMap.get(escrow.jobId);
            return (
              <Card key={escrow.id}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">
                      {job?.title || 'Job Title'}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3">
                      Handyman: <span className="font-medium">{job?.handymanName || 'Unknown'}</span>
                    </p>
                    {getStatusBadge(escrow.status)}
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-warning">₦{escrow.amount.toLocaleString()}</p>
                    <p className="text-sm text-gray-500">Escrow Amount</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>Locked: {new Date(escrow.lockedAt).toLocaleDateString()}</span>
                  </div>
                  {escrow.releasedAt && (
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4" />
                      <span>Released: {new Date(escrow.releasedAt).toLocaleDateString()}</span>
                    </div>
                  )}
                  {escrow.status === EscrowStatus.DISPUTED && (
                    <div className="flex items-center space-x-2 text-sm text-error">
                      <AlertTriangle className="w-4 h-4" />
                      <span>Under Review</span>
                    </div>
                  )}
                </div>

                {escrow.status === EscrowStatus.LOCKED && (
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-600">
                      <Shield className="w-4 h-4 inline mr-1" />
                      Payment secured until job completion
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedEscrow(escrow);
                        setIsDisputeModalOpen(true);
                      }}
                    >
                      <AlertTriangle className="w-4 h-4 mr-2" />
                      Report Issue
                    </Button>
                  </div>
                )}

                {escrow.status === EscrowStatus.DISPUTED && escrow.disputeReason && (
                  <div className="mt-4 p-3 bg-error bg-opacity-10 border border-error rounded-lg">
                    <p className="text-sm font-medium text-error mb-1">Dispute Reason:</p>
                    <p className="text-sm text-gray-700">{escrow.disputeReason}</p>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Dispute Modal */}
      <Modal
        isOpen={isDisputeModalOpen}
        onClose={() => {
          setIsDisputeModalOpen(false);
          setDisputeReason('');
          setSelectedEscrow(null);
        }}
        title="Report Issue"
      >
        <div className="space-y-6">
          <div className="p-4 bg-warning bg-opacity-10 border border-warning rounded-xl">
            <p className="text-sm text-gray-700">
              <AlertTriangle className="w-4 h-4 inline mr-1 text-warning" />
              Reporting an issue will hold the escrow funds until our team reviews and resolves the dispute.
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Describe the issue
            </label>
            <textarea
              value={disputeReason}
              onChange={(e) => setDisputeReason(e.target.value)}
              placeholder="Please provide details about the issue..."
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
              rows={5}
            />
          </div>

          <div className="flex gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsDisputeModalOpen(false);
                setDisputeReason('');
                setSelectedEscrow(null);
              }}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleReportDispute}
              className="flex-1"
              disabled={!disputeReason.trim()}
            >
              Submit Report
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
