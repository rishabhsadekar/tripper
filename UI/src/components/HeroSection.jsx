import React from 'react';
import { motion } from 'framer-motion';
import { motionVariants } from '../design-tokens';

export default function HeroSection() {
  return (
    <section className="hero-editorial">
      <motion.div 
        className="hero-container"
        variants={motionVariants.staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={motionVariants.fadeUp} className="hero-meta-row">
          <span className="mono-index">TRIPPER // 01</span>
          <span className="mono-coords">37.7749° N, 122.4194° W</span>
        </motion.div>

        <motion.div variants={motionVariants.editorialReveal} className="hero-title-wrap">
          <h1 className="hero-headline">
            WEATHER-AWARE
            <span className="hero-headline-sub">ROAD TRIPS.</span>
          </h1>
        </motion.div>
      </motion.div>
    </section>
  );
}
