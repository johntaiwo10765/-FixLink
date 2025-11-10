import React, { useEffect, useState } from 'react';
import { Briefcase, CheckCircle, AlertTriangle } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { useAuthStore } from '../../store/authStore';
import { useJobStore } from '../../store/jobStore';
import { JobService } from '../../services/jobService';
import { JobStatus, Job } from '../../types';

export const MyJobs: React.FC = () => {
  const { user } = useAuthStore();
  const { jobs, fetchJobsByHandyman, markComplete } = useJobStore();
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isDisputeModalOpen, setIsDisputeModalOpen] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');

  useEffect(() => {
    if (user) {
      fetchJobsByHandyman(user.id);
    }
  }, [user, fetchJobsByHandyman]);

  const handleMarkComplete = async (jobId: string) => {
    if (user) {
      await markComplete(jobId, user.id);
    }
  };

  const handleReportDispute = () => {
    if (!user || !selectedJob || !disputeReason.trim()) return;

    const result = JobService.reportDispute(selectedJob.id, user.id, disputeReason);

    if (result.success) {
      setIsDisputeModalOpen(false);
      setDisputeReason('');
      setSelectedJob(null);
      fetchJobsByHandyman(user.id);
      alert('Dispute reported successfully. Our team will review and resolve this shortly.');
    } else {
      alert(result.error || 'Failed to report dispute');
    }
  };

  const inProgressJobs = jobs.filter((job) => job.status === JobStatus.IN_PROGRESS);
  const completedJobs = jobs.filter((job) => job.status === JobStatus.COMPLETED);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-heading font-bold text-gray-800 mb-2">My Jobs</h1>
        <p className="text-gray-600">Manage your active and completed jobs</p>
      </div>

      {/* In Progress Jobs */}
      <Card>
        <h2 className="text-2xl font-heading font-bold text-gray-800 mb-6">In Progress</h2>

        {inProgressJobs.length === 0 ? (
          <div className="text-center py-12">
            <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No jobs in progress</p>
          </div>
        ) : (
          <div className="space-y-4">
            {inProgressJobs.map((job) => (
              <div key={job.id} className="p-6 border border-gray-200 rounded-xl">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800">{job.title}</h3>
                    <p className="text-gray-600 mt-2">{job.description}</p>
                  </div>
                  <Badge variant="primary">In Progress</Badge>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Client</p>
                    <p className="font-semibold text-gray-800">{job.clientName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Payment</p>
                    <p className="font-semibold text-accent">₦{job.budget.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Location</p>
                    <p className="font-semibold text-gray-800">{job.location.address}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Deadline</p>
                    <p className="font-semibold text-gray-800">
                      {new Date(job.deadline).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-accent bg-opacity-10 rounded-lg mb-4">
                  <p className="text-sm text-accent font-medium">
                    💰 Payment secured in escrow - ₦{job.budget.toLocaleString()}
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button onClick={() => handleMarkComplete(job.id)} className="flex-1">
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Mark as Completed
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedJob(job);
                      setIsDisputeModalOpen(true);
                    }}
                  >
                    <AlertTriangle className="w-5 h-5 mr-2" />
                    Report Issue
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Completed Jobs */}
      <Card>
        <h2 className="text-2xl font-heading font-bold text-gray-800 mb-6">Completed</h2>

        {completedJobs.length === 0 ? (
          <div className="text-center py-12">
            <CheckCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No completed jobs yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {completedJobs.map((job) => (
              <div
                key={job.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-800">{job.title}</p>
                  <p className="text-sm text-gray-600">{job.clientName}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-800">₦{job.budget.toLocaleString()}</p>
                  <Badge variant="success" size="sm">
                    Completed
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Dispute Modal */}
      <Modal
        isOpen={isDisputeModalOpen}
        onClose={() => {
          setIsDisputeModalOpen(false);
          setDisputeReason('');
          setSelectedJob(null);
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
                setSelectedJob(null);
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
