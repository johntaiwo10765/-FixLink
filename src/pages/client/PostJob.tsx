import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { PostJobModal } from '../../components/client/PostJobModal';

export const PostJob: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-heading font-bold text-gray-800 mb-2">Post a Job</h1>
        <p className="text-gray-600">Find the perfect handyman for your task</p>
      </div>

      <div className="text-center py-20">
        <Plus className="w-24 h-24 text-gray-300 mx-auto mb-6" />
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Ready to get started?</h2>
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          Post your job and connect with verified handymen in your area. Your payment will be
          secured in escrow until the job is complete.
        </p>
        <Button size="lg" onClick={() => setIsModalOpen(true)}>
          <Plus className="w-5 h-5 mr-2" />
          Post a New Job
        </Button>
      </div>

      <PostJobModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
};
