import React from 'react';
import { motion } from 'framer-motion';
import { Hero } from '../components/landing/Hero';
import { HowItWorks } from '../components/landing/HowItWorks';
import { Testimonials } from '../components/landing/Testimonials';
import { CivicSection } from '../components/landing/CivicSection';

export const Landing: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen"
    >
      <Hero />
      <HowItWorks />
      <Testimonials />
      <CivicSection />
      
      {/* Footer */}
      <footer className="py-12 px-4 border-t border-white border-opacity-20">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-white text-opacity-80">
            © 2024 SkillMate. Building trust in communities, one job at a time.
          </p>
        </div>
      </footer>
    </motion.div>
  );
};
