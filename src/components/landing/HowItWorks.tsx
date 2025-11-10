import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Shield, CheckCircle } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      icon: <Briefcase className="w-12 h-12" />,
      title: 'Post Job',
      description: 'Describe your task, set your budget, and post it to our network of verified professionals.',
      color: 'text-primary',
    },
    {
      icon: <Shield className="w-12 h-12" />,
      title: 'Secure Escrow',
      description: 'Your payment is safely locked in escrow until the job is completed to your satisfaction.',
      color: 'text-warning',
    },
    {
      icon: <CheckCircle className="w-12 h-12" />,
      title: 'Get It Done',
      description: 'Handyman completes the work, you confirm, and payment is released automatically.',
      color: 'text-accent',
    },
  ];

  return (
    <section className="py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-heading font-bold text-white mb-4">
            How It Works
          </h2>
          <p className="text-xl text-white text-opacity-90">
            Three simple steps to get your job done safely and efficiently
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
              className="glass-card p-8 text-center relative"
            >
              {/* Step Number */}
              <div className="absolute -top-4 -left-4 w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center font-bold text-xl shadow-lg">
                {index + 1}
              </div>

              {/* Icon */}
              <div className={`${step.color} mb-6 flex justify-center`}>
                {step.icon}
              </div>

              {/* Content */}
              <h3 className="text-2xl font-heading font-bold text-gray-800 mb-4">
                {step.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {step.description}
              </p>

              {/* Arrow (except last item) */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                  <div className="text-primary text-4xl">→</div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
