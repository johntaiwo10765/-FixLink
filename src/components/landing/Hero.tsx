import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Logo } from '../common/Logo';
import { Button } from '../common/Button';

export const Hero: React.FC = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 py-20">
      <div className="max-w-6xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Logo size="xl" className="justify-center mb-8" />
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-heading font-bold text-white mb-6">
            Hire Trusted Hands
            <br />
            <span className="text-accent">Near You</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white text-opacity-90 mb-12 max-w-3xl mx-auto">
            Connect with verified professionals for all your home service needs.
            Secure payments, transparent ratings, and trusted service delivery.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/signup">
              <Button size="lg" className="group">
                Get Started
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline" className="bg-white bg-opacity-20 backdrop-blur-sm border-white text-white hover:bg-white hover:text-primary">
                Login
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Floating Cards */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: '1000+', subtitle: 'Verified Professionals' },
            { title: '₦50M+', subtitle: 'Secured in Escrow' },
            { title: '4.8★', subtitle: 'Average Rating' },
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + index * 0.1 }}
              className="glass-card p-6"
            >
              <h3 className="text-3xl font-heading font-bold text-primary mb-2">
                {stat.title}
              </h3>
              <p className="text-gray-700">{stat.subtitle}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
