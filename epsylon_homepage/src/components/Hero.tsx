import React from 'react';
import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const Hero = () => {
  const { t } = useTranslation();

  const scrollToFeatures = () => {
    const featuresSection = document.getElementById('features');
    if (featuresSection) {
      featuresSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="pt-32 pb-16 md:pt-40 md:pb-24">
      <div className="container mx-auto px-4 md:px-6">
        {/* On ajoute md:space-x-12 pour créer un espacement horizontal sur Desktop */}
        <div className="flex flex-col md:flex-row items-center md:space-x-12">
          <div className="md:w-1/2 mb-10 md:mb-0">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-800 dark:text-white leading-tight mb-4">
              {t('hero.title')
                .split(' ')
                .map((word, i) => {
                  if (
                    word.toLowerCase().includes('consultations') ||
                    word.toLowerCase().includes('consultas') // au besoin pour d’autres langues
                  ) {
                    return (
                      <span key={i} className="text-teal-600">
                        {word}{' '}
                      </span>
                    );
                  }
                  return word + ' ';
                })}
            </h1>
            <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
              {t('hero.subtitle')}
            </p>
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              <a
                href="#download"
                className="px-8 py-3 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 text-center"
              >
                {t('hero.downloadApp')}
              </a>
              <a
                href="#features"
                className="px-8 py-3 bg-white dark:bg-slate-800 text-teal-600 dark:text-teal-400 font-medium rounded-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 border border-teal-200 dark:border-slate-700 text-center"
              >
                {t('hero.learnMore')}
              </a>
            </div>
          </div>

          <div className="md:w-1/2 flex justify-center">
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-teal-400 to-purple-500 rounded-2xl blur opacity-30"></div>
              <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                {/* On limite la largeur max de l’image pour qu’elle ne déborde pas */}
                <img
                  src="./public/hero.png"
                  alt={t('hero.title')}
                  className="w-full max-w-md h-auto"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-16">
          <button
            onClick={scrollToFeatures}
            className="p-2 rounded-full bg-white dark:bg-slate-800 shadow-md hover:shadow-lg transition-all animate-bounce"
            aria-label="Scroll down"
          >
            <ChevronDown className="text-teal-600 dark:text-teal-400" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
