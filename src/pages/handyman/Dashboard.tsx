import React, { useEffect } from 'react';
import { Briefcase, Wallet as WalletIcon, MapPin, Star } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { useAuthStore } from '../../store/authStore';
import { useJobStore } from '../../store/jobStore';
import { useWalletStore } from '../../store/walletStore';
import { JobStatus } from '../../types';
import { GeoService } from '../../services/geoService';

export const HandymanDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { jobs, fetchOpenJobs, fetchJobsByHandyman } = useJobStore();
  const { wallet, fetchWallet } = useWalletStore();

  useEffect(() => {
    if (user) {
      fetchOpenJobs();
      fetchJobsByHandyman(user.id);
      fetchWallet(user.id);
    }
  }, [user, fetchOpenJobs, fetchJobsByHandyman, fetchWallet]);

  const myJobs = jobs.filter((job) => job.handymanId === user?.id);
  const ongoingJobs = myJobs.filter((job) => job.status === JobStatus.IN_PROGRESS);
  const openJobs = jobs.filter((job) => job.status === JobStatus.OPEN);

  // Get nearby jobs
  const nearbyJobs = user
    ? GeoService.findNearbyJobs(user.location, openJobs, 50).slice(0, 5)
    : [];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-4xl font-heading font-bold text-gray-800 mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600">Find new opportunities and manage your jobs</p>
        {user?.isPremium && (
          <Badge variant="success" className="mt-2">
            Premium Member
          </Badge>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="flex items-center space-x-4">
          <div className="p-4 bg-primary bg-opacity-10 rounded-xl">
            <Briefcase className="w-8 h-8 text-primary" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Ongoing Jobs</p>
            <p className="text-3xl font-bold text-gray-800">{ongoingJobs.length}</p>
          </div>
        </Card>

        <Card className="flex items-center space-x-4">
          <div className="p-4 bg-accent bg-opacity-10 rounded-xl">
            <WalletIcon className="w-8 h-8 text-accent" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Wallet Balance</p>
            <p className="text-3xl font-bold text-gray-800">
              ₦{wallet?.balance.toLocaleString() || 0}
            </p>
          </div>
        </Card>

        <Card className="flex items-center space-x-4">
          <div className="p-4 bg-warning bg-opacity-10 rounded-xl">
            <Star className="w-8 h-8 text-warning" />
          </div>
          <div>
            <p className="text-sm text-gray-600">Rating</p>
            <p className="text-3xl font-bold text-gray-800">{user?.rating?.toFixed(1) || '0.0'}</p>
          </div>
        </Card>
      </div>

      {/* Ongoing Jobs */}
      <Card>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-heading font-bold text-gray-800">Ongoing Jobs</h2>
        </div>

        {ongoingJobs.length === 0 ? (
          <div className="text-center py-12">
            <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No ongoing jobs</p>
            <p className="text-sm text-gray-500">Browse available jobs below to get started</p>
          </div>
        ) : (
          <div className="space-y-4">
            {ongoingJobs.map((job) => (
              <div
                key={job.id}
                className="p-4 border border-gray-200 rounded-xl hover:border-primary transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-800">{job.title}</h3>
                    <p className="text-sm text-gray-600">{job.description.substring(0, 100)}...</p>
                  </div>
                  <Badge variant="primary">In Progress</Badge>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-sm text-gray-600">
                    Payment: <span className="font-semibold text-accent">₦{job.budget.toLocaleString()}</span>
                  </span>
                  <span className="text-sm text-gray-600">
                    Client: <span className="font-semibold">{job.clientName}</span>
                  </span>
                </div>
                <div className="mt-3 p-3 bg-accent bg-opacity-10 rounded-lg">
                  <p className="text-sm text-accent font-medium">
                    💰 Payment secured in escrow
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Available Jobs Near You */}
      <Card>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-heading font-bold text-gray-800">
            Available Jobs Near You
          </h2>
        </div>

        {nearbyJobs.length === 0 ? (
          <div className="text-center py-12">
            <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No jobs available in your area right now</p>
          </div>
        ) : (
          <div className="space-y-4">
            {nearbyJobs.map((job) => (
              <div
                key={job.id}
                className="p-4 border border-gray-200 rounded-xl hover:border-primary transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{job.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{job.description.substring(0, 120)}...</p>
                  </div>
                  <Badge variant="info">Open</Badge>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-600">
                      Budget: <span className="font-semibold text-primary">₦{job.budget.toLocaleString()}</span>
                    </span>
                    <span className="flex items-center text-sm text-gray-600">
                      <MapPin className="w-4 h-4 mr-1" />
                      {GeoService.formatDistance(job.distance)}
                    </span>
                  </div>
                  <span className="text-sm text-gray-600">
                    by <span className="font-semibold">{job.clientName}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
