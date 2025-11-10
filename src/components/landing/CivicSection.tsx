import React from 'react';
import { motion } from 'framer-motion';
import { Users, TrendingUp, Heart, Award } from 'lucide-react';

export const CivicSection: React.FC = () => {
  const impacts = [
    {
      icon: <Users className="w-10 h-10" />,
      value: '5,000+',
      label: 'Jobs Created',
    },
    {
      icon: <TrendingUp className="w-10 h-10" />,
      value: '₦100M+',
      label: 'Earned by Workers',
    },
    {
      icon: <Heart className="w-10 h-10" />,
      value: '98%',
      label: 'Satisfaction Rate',
    },
    {
      icon: <Award className="w-10 h-10" />,
      value: '1,200+',
      label: 'Verified Professionals',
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
          <h2 className="text-4xl md:text-5xl font-heading font-bold text-white mb-6">
            Empowering Local Workers and
            <br />
            Building Trust in Communities
          </h2>
          <p className="text-xl text-white text-opacity-90 max-w-3xl mx-auto">
            SkillMate is more than a platform—it's a movement to create opportunities,
            promote fair wages, and build lasting trust between service providers and clients.
          </p>
        </motion.div>

        {/* Impact Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {impacts.map((impact, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="glass-card p-6 text-center"
            >
              <div className="text-accent mb-3 flex justify-center">
                {impact.icon}
              </div>
              <h3 className="text-3xl font-heading font-bold text-primary mb-2">
                {impact.value}
              </h3>
              <p className="text-gray-700 font-medium">{impact.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Mission Statement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card p-12 text-center"
        >
          <h3 className="text-2xl md:text-3xl font-heading font-bold text-gray-800 mb-6">
            Our Mission
          </h3>
          <p className="text-lg text-gray-700 leading-relaxed max-w-3xl mx-auto">
            We believe in creating economic opportunities for skilled workers while providing
            clients with reliable, trustworthy service. Through transparent ratings, secure
            payments, and verified professionals, we're building a community where everyone wins.
          </p>
        </motion.div>
      </div>
    </section>
  );
};
