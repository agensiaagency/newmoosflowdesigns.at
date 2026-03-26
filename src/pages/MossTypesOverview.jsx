import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { mossData } from '../data/mossData';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const MossTypesOverview = () => {
  return (
    <>
      <Helmet>
        <title>Moosarten | Moos Flow Designs - Entdecken Sie unsere Vielfalt</title>
        <meta 
          name="description" 
          content="Entdecken Sie die vielfältigen Moosarten von Moos Flow Designs: Kugelmoos, Islandmoos, Flachmoos, Waldmoos und mehr. Alle Eigenschaften und Details im Überblick." 
        />
      </Helmet>

      <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col">
        <Header />
        
        <main className="flex-grow pt-28 pb-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            
            {/* Breadcrumbs */}
            <nav className="flex mb-8 text-sm font-sans text-[var(--text-muted)]" aria-label="Breadcrumb">
              <ol className="flex items-center space-x-2">
                <li>
                  <Link to="/" className="hover:text-[hsl(var(--accent-green))] transition-colors">Home</Link>
                </li>
                <li><ChevronRight className="w-4 h-4" /></li>
                <li>
                  <span className="text-[var(--text-primary)] font-medium" aria-current="page">Moosarten</span>
                </li>
              </ol>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-16"
            >
              <h1 className="text-4xl md:text-6xl font-bold text-[var(--text-primary)] mb-6 font-serif">
                Unsere Moosarten
              </h1>
              <div className="w-24 h-1 bg-[hsl(var(--accent-green))] mb-6"></div>
              <p className="text-lg text-[var(--text-secondary)] max-w-3xl font-sans leading-relaxed">
                Jede Moosart besitzt einen eigenen, unverwechselbaren Charakter. Entdecken Sie unser handverlesenes 
                Sortiment an konservierten Moosen, Flechten und Naturmaterialien, die die Basis für unsere einzigartigen 
                Kunstwerke bilden.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {mossData.map((moss, index) => (
                <motion.div
                  key={moss.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Link 
                    to={`/moosarten/${moss.id}`}
                    className="flex flex-col h-full bg-[var(--bg-secondary)] rounded-2xl overflow-hidden shadow-sm dark:shadow-none dark:border dark:border-[var(--input-border)] hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 group"
                  >
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={moss.heroImage}
                        alt={`${moss.name} - texture preview from Moos Flow Designs`}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-300"></div>
                      <div className="absolute bottom-4 right-4 bg-white/90 dark:bg-black/80 backdrop-blur-sm p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-x-4 group-hover:translate-x-0 text-[hsl(var(--accent-green))]">
                        <ChevronRight className="w-5 h-5" />
                      </div>
                    </div>
                    
                    <div className="p-8 flex-grow flex flex-col">
                      <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-3 font-serif group-hover:text-[hsl(var(--accent-green))] transition-colors">
                        {moss.name}
                      </h2>
                      <p className="text-[var(--text-secondary)] font-sans leading-relaxed mb-4 flex-grow">
                        {moss.shortDescription}
                      </p>
                      <div className="pt-4 border-t border-[var(--input-border)]/50 text-sm font-medium text-[hsl(var(--accent-green))] flex items-center">
                        Details ansehen
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

          </div>
        </main>
        
        <Footer />
      </div>
    </>
  );
};

export default MossTypesOverview;