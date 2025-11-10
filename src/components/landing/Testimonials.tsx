import React from 'react';
import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';

export const Testimonials: React.FC = () => {
  const testimonials = [
    {
      name: 'Adebayo Johnson',
      role: 'Homeowner',
      rating: 5,
      text: 'SkillMate made it so easy to find a reliable electrician. The escrow system gave me peace of mind knowing my money was safe until the job was done perfectly.',
      avatar: 'AJ',
    },
    {
      name: 'Chioma Okafor',
      role: 'Business Owner',
      rating: 5,
      text: 'As a handyman, SkillMate has transformed my business. I get paid on time, find quality jobs, and the platform protects both me and my clients.',
      avatar: 'CO',
    },
    {
      name: 'Ibrahim Musa',
      role: 'Property Manager',
      rating: 5,
      text: 'Managing multiple properties is easier with SkillMate. I can quickly find verified professionals for any job, and the transparent rating system helps me choose the best.',
      avatar: 'IM',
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
            What Our Users Say
          </h2>
          <p className="text-xl text-white text-opacity-90">
            Join thousands of satisfied clients and handymen
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15 }}
              className="glass-card p-8 relative"
            >
              {/* Quote Icon */}
              <Quote className="absolute top-4 right-4 w-8 h-8 text-primary opacity-20" />

              {/* Avatar */}
              <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center text-xl font-bold mb-4">
                {testimonial.avatar}
              </div>

              {/* Rating */}
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-warning text-warning" />
                ))}
              </div>

              {/* Testimonial Text */}
              <p className="text-gray-700 mb-6 leading-relaxed">
                "{testimonial.text}"
              </p>

              {/* Author */}
              <div>
                <p className="font-semibold text-gray-800">{testimonial.name}</p>
                <p className="text-sm text-gray-600">{testimonial.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
