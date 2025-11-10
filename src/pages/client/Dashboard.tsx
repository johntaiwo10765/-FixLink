import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Briefcase, Shield, Clock } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { EscrowWidget } from '../../components/client/EscrowWidget';
import { SemanticSearch } from '../../components/client/SemanticSearch';
import { useAuthStore } from '../../store/authStore';
import { useJobStore } from '../../store/jobStore';
import { useWalletStore } from '../../store/walletStore';
import { JobStatus } from '../../types';

export const ClientDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { jobs, fetchJobsByClient } = useJobStore();
  const { wallet, fetchWallet } = useWalletStore();

  useEffect(() => {
    if (user) {
      fetchJobsByClient(user.id);
      fetchWallet(user.id);
    }
  }, [user, fetchJobsByClient, fetchWallet]);

  const activeJobs = jobs.filter(
    (job) => job.status === JobStatus.IN_PROGRESS || job.status === JobStatus.PENDING
  );
  const completedJobs = jobs.filter((job) => job.status === JobStatus.COMPLETED);

  const getStatusBadge = (status: JobStatus) => {
    const variants: Record<JobStatus, 'success' | 'warning' | 'error' | 'info' | 'primary' | 'secondary'> = {
      [JobStatus.OPEN]: 'info',
      [JobStatus.PENDING]: 'warning',
      [JobStatus.IN_PROGRESS]: 'primary',
      [JobStatus.COMPLETED]: 'success',
      [JobStatus.DISPUTED]: 'error',
      [JobStatus.CANCELLED]: 'secondary',
    };
    return <Badge variant={variants[status]}>{status.replace('_', ' ')}</Badge>;
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-4xl font-heading font-bold text-gray-800 mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600">Manage your jobs and track your projects</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="flex items-center space-x-4">
          <div className="p-4 bg-primary bg-opacity-10 rounded-xl">
            <Briefcase className="w-8 h-8 text-primary" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Active Jobs</p>
            <p className="text-3xl font-bold text-gray-800">{activeJobs.length}</p>
          </div>
        </Card>

        <Card className="flex items-center space-x-4">
          <div className="p-4 bg-warning bg-opacity-10 rounded-xl">
            <Shield className="w-8 h-8 text-warning" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Escrow Balance</p>
            <p className="text-3xl font-bold text-gray-800">
              ₦{wallet?.escrowBalance.toLocaleString() || 0}
            </p>
          </div>
        </Card>

        <Card className="flex items-center space-x-4">
          <div className="p-4 bg-accent bg-opacity-10 rounded-xl">
            <Clock className="w-8 h-8 text-accent" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Completed</p>
            <p className="text-3xl font-bold text-gray-800">{completedJobs.length}</p>
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-heading font-bold text-gray-800">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link to="/client/post-job">
            <Button className="w-full group">
              <Plus className="w-5 h-5 mr-2" />
              Post a New Job
            </Button>
          </Link>
          <Link to="/client/wallet">
            <Button variant="outline" className="w-full">
              View Wallet
            </Button>
          </Link>
        </div>
      </Card>

      {/* Semantic Search */}
      <SemanticSearch />

      {/* Escrow Widget */}
      <EscrowWidget />

      {/* Active Jobs */}
      <Card>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-heading font-bold text-gray-800">Active Jobs</h2>
          <Link to="/client/post-job" className="text-primary hover:underline">
            View All
          </Link>
        </div>

        {activeJobs.length === 0 ? (
          <div className="text-center py-12">
            <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No active jobs yet</p>
            <Link to="/client/post-job">
              <Button>
                <Plus className="w-5 h-5 mr-2" />
                Post Your First Job
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {activeJobs.slice(0, 3).map((job) => (
              <div
                key={job.id}
                className="p-4 border border-gray-200 rounded-xl hover:border-primary transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-800">{job.title}</h3>
                    <p className="text-sm text-gray-600">{job.description.substring(0, 100)}...</p>
                  </div>
                  {getStatusBadge(job.status)}
                </div>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-sm text-gray-600">
                    Budget: <span className="font-semibold">₦{job.budget.toLocaleString()}</span>
                  </span>
                  {job.handymanName && (
                    <span className="text-sm text-gray-600">
                      Handyman: <span className="font-semibold">{job.handymanName}</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Job History */}
      <Card>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-heading font-bold text-gray-800">Recent Completions</h2>
        </div>

        {completedJobs.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-600">No completed jobs yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {completedJobs.slice(0, 3).map((job) => (
              <div
                key={job.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-800">{job.title}</p>
                  <p className="text-sm text-gray-600">{job.handymanName}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-800">₦{job.budget.toLocaleString()}</p>
                  {getStatusBadge(job.status)}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
