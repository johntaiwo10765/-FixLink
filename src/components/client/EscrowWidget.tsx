import React, { useEffect, useState } from 'react';
import { Shield, Clock, CheckCircle } from 'lucide-react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { Escrow, EscrowStatus, Job } from '../../types';
import { EscrowService } from '../../services/escrowService';
import { JobService } from '../../services/jobService';
import { useAuthStore } from '../../store/authStore';

export const EscrowWidget: React.FC = () => {
  const { user } = useAuthStore();
  const [escrows, setEscrows] = useState<Escrow[]>([]);
  const [jobsMap, setJobsMap] = useState<Map<string, Job>>(new Map());

  useEffect(() => {
    if (user) {
      loadEscrows();
    }
  }, [user]);

  const loadEscrows = () => {
    if (!user) return;

    // Get all escrows for this client
    const allEscrows = EscrowService.getAllEscrows();
    const clientEscrows = allEscrows.filter(
      (escrow) => escrow.clientId === user.id && escrow.status === EscrowStatus.LOCKED
    );

    setEscrows(clientEscrows);

    // Load job details for each escrow
    const jobs = new Map<string, Job>();
    clientEscrows.forEach((escrow) => {
      const job = JobService.getJobById(escrow.jobId);
      if (job) {
        jobs.set(escrow.jobId, job);
      }
    });
    setJobsMap(jobs);
  };

  const totalEscrowBalance = escrows.reduce((sum, escrow) => sum + escrow.amount, 0);

  const getStatusBadge = (status: EscrowStatus) => {
    const variants: Record<EscrowStatus, { variant: 'success' | 'warning' | 'error' | 'info' | 'primary'; icon: React.ReactNode }> = {
      [EscrowStatus.LOCKED]: { variant: 'warning', icon: <Clock className="w-3 h-3 mr-1" /> },
      [EscrowStatus.RELEASED]: { variant: 'success', icon: <CheckCircle className="w-3 h-3 mr-1" /> },
      [EscrowStatus.DISPUTED]: { variant: 'error', icon: <Shield className="w-3 h-3 mr-1" /> },
      [EscrowStatus.REFUNDED]: { variant: 'info', icon: <CheckCircle className="w-3 h-3 mr-1" /> },
    };

    const config = variants[status];
    return (
      <Badge variant={config.variant} size="sm">
        <span className="flex items-center">
          {config.icon}
          {status.toUpperCase()}
        </span>
      </Badge>
    );
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Card>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-warning bg-opacity-10 rounded-xl">
            <Shield className="w-6 h-6 text-warning" />
          </div>
          <div>
            <h2 className="text-2xl font-heading font-bold text-gray-800">Escrow Balance</h2>
            <p className="text-sm text-gray-600">Funds secured for active jobs</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold text-warning">₦{totalEscrowBalance.toLocaleString()}</p>
          <p className="text-sm text-gray-600">{escrows.length} active escrow{escrows.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {escrows.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-xl">
          <Shield className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600">No active escrows</p>
          <p className="text-sm text-gray-500 mt-1">
            Funds will be held in escrow when you accept a bid
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {escrows.map((escrow) => {
            const job = jobsMap.get(escrow.jobId);
            return (
              <div
                key={escrow.id}
                className="p-4 border border-gray-200 rounded-xl hover:border-warning transition-colors bg-white"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800 mb-1">
                      {job?.title || 'Job Title'}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Handyman: <span className="font-medium">{job?.handymanName || 'Unknown'}</span>
                    </p>
                  </div>
                  {getStatusBadge(escrow.status)}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      <span>Locked: {formatDate(escrow.lockedAt)}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-warning">₦{escrow.amount.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">Secured in escrow</p>
                  </div>
                </div>

                <div className="mt-3 p-2 bg-warning bg-opacity-5 rounded-lg">
                  <p className="text-xs text-gray-600 flex items-center">
                    <Shield className="w-3 h-3 mr-1 text-warning" />
                    Payment secured until job completion is confirmed
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};
