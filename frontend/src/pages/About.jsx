import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Hammer, Layers, ShieldAlert } from 'lucide-react';
import Button from '../components/ui/Button';
import SEOHead from '../components/common/SEOHead';

const PILLARS = [
  {
    icon: Hammer,
    title: 'Solid 316L Billet Core',
    body: 'Every link, shank, and pendant begins as surgical-grade 316L stainless steel — never cheap zinc alloy or hollow plated brass that corrodes within weeks.',
  },
  {
    icon: Layers,
    title: '5x Vacuum PVD Armor',
    body: 'Our gold and tactical matte-black pieces undergo high-temperature Physical Vapor Deposition bonding, fusing pigment directly into the metal surface.',
  },
  {
    icon: ShieldAlert,
    title: 'Zero Compromise Weight',
    body: 'True presence can be felt before it is seen. We calibrate every gauge and clasp tolerance for an unmistakable cold-steel heft out of the box.',
  },
];

export default function About() {
  return (
    <>
      <SEOHead
        fullTitle="About Us — 316L Steel Craft | Tap Out Accessories"
        description="Learn how Tap Out Accessories crafts solid 316L stainless steel chains, rings, bracelets, and lockets built with vacuum PVD coatings."
        canonicalPath="/about"
      />

      <section className="relative border-b border-steel/20 bg-charcoal py-20 sm:py-28">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="text-xs uppercase tracking-[0.3em] text-steel">The Origin</p>
          <h1 className="mt-3 font-heading text-4xl uppercase tracking-wider text-bone sm:text-6xl">
            Forged Against Fragile Luxury
          </h1>
          <p className="mt-3 font-script text-3xl text-steel">Elevate Your Style</p>
          <p className="mx-auto mt-6 max-w-2xl text-sm sm:text-base leading-relaxed text-steel/90">
            TAP OUT ACCESSORIES started with one simple observation: men in India were
            forced to choose between overpriced precious-karat jewelry locked away in safes
            and cheap street trinkets that turned necks green after a single summer commute.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="border border-steel/30 bg-charcoal p-2 shadow-silver-glow">
              <img
                src="/images/brand/workshop-bench.webp"
                alt="Tap Out Accessories 316L stainless steel jewelry workbench with calipers and steel hardware"
                width="1000"
                height="750"
                loading="lazy"
                decoding="async"
                className="w-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs uppercase tracking-[0.25em] text-steel">
              Streetwear Meets Industrial Metallurgy
            </span>
            <h2 className="font-heading text-3xl uppercase tracking-wider text-bone sm:text-4xl">
              Hardware You Never Have To Take Off
            </h2>
            <p className="text-sm leading-relaxed text-steel">
              Whether you are training under iron, riding through monsoon downpours, or
              stepping out at midnight in an oversized monochrome fit, your jewelry should
              never ask to be babied.
            </p>
            <p className="text-sm leading-relaxed text-steel">
              We machine our clasps with double figure-eight locks, bevel the inside bore of
              every signet ring for knuckle comfort, and test every PVD batch against sweat,
              chlorine, and friction. The name{' '}
              <strong className="text-bone">TAP OUT ACCESSORIES</strong> stands as a bold
              reminder: own your presence, never tap out.
            </p>
            <div className="pt-2">
              <Button to="/shop" variant="chrome" size="lg">
                Inspect The Collection <ArrowRight size={15} />
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-steel/20 bg-charcoal/50 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <p className="text-xs uppercase tracking-[0.25em] text-steel">
              Material Standard
            </p>
            <h2 className="mt-2 font-heading text-3xl uppercase tracking-wider text-bone sm:text-4xl">
              How Every Piece Is Built
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: idx * 0.08 }}
                  className="border border-steel/20 bg-charcoal p-7 space-y-4"
                >
                  <div className="flex h-12 w-12 items-center justify-center border border-steel/40 bg-ink text-bone">
                    <Icon size={22} />
                  </div>
                  <h3 className="font-heading text-2xl uppercase tracking-wider text-bone">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-steel">{item.body}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
