import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { useAuthStore } from '../../store/authStore';
import { useJobStore } from '../../store/jobStore';
import { SuccessAnimation } from '../animations/SuccessAnimation';

interface PostJobModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PostJobModal: React.FC<PostJobModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuthStore();
  const { createJob, isLoading, error } = useJobStore();
  const [showSuccess, setShowSuccess] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    address: '',
    budget: '',
    deadline: '',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFormErrors({ ...formErrors, [e.target.name]: '' });
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.title) errors.title = 'Job title is required';
    if (!formData.description) errors.description = 'Description is required';
    if (formData.description.length < 20) errors.description = 'Description must be at least 20 characters';
    if (!formData.address) errors.address = 'Location is required';
    if (!formData.budget) errors.budget = 'Budget is required';
    if (Number(formData.budget) < 1000) errors.budget = 'Budget must be at least ₦1,000';
    if (!formData.deadline) errors.deadline = 'Deadline is required';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate() || !user) return;

    const success = await createJob(user.id, user.name, {
      title: formData.title,
      description: formData.description,
      location: {
        lat: 6.5244,
        lng: 3.3792,
        address: formData.address,
      },
      budget: Number(formData.budget),
      deadline: new Date(formData.deadline),
    });

    if (success) {
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        onClose();
        setFormData({
          title: '',
          description: '',
          address: '',
          budget: '',
          deadline: '',
        });
      }, 2000);
    }
  };

  if (showSuccess) {
    return (
      <Modal isOpen={isOpen} onClose={onClose}>
        <SuccessAnimation message="Job posted successfully!" />
      </Modal>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Post a New Job" size="lg">
      <form onSubmit={handleSubmit} className="space-y-6">
        <Input
          label="Job Title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          error={formErrors.title}
          placeholder="e.g., Fix Leaking Pipe"
        />

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            className={`w-full px-4 py-3 rounded-xl border-2 font-body transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${
              formErrors.description
                ? 'border-error focus:ring-error'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            placeholder="Describe the job in detail..."
          />
          {formErrors.description && (
            <p className="mt-1 text-sm text-error font-medium">{formErrors.description}</p>
          )}
        </div>

        <Input
          label="Location"
          name="address"
          value={formData.address}
          onChange={handleChange}
          error={formErrors.address}
          placeholder="Enter job location"
        />

        <Input
          label="Budget (₦)"
          name="budget"
          type="number"
          value={formData.budget}
          onChange={handleChange}
          error={formErrors.budget}
          placeholder="Enter your budget"
        />

        <Input
          label="Deadline"
          name="deadline"
          type="date"
          value={formData.deadline}
          onChange={handleChange}
          error={formErrors.deadline}
          min={new Date().toISOString().split('T')[0]}
        />

        {error && (
          <div className="p-4 bg-error bg-opacity-10 border border-error rounded-xl">
            <p className="text-error text-sm font-medium">{error}</p>
          </div>
        )}

        <div className="flex gap-4">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading} className="flex-1">
            Post Job
          </Button>
        </div>
      </form>
    </Modal>
  );
};
