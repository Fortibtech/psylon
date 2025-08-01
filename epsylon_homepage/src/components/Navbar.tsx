import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../context/LanguageContext';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { t } = useTranslation();
  const { currentLanguage, changeLanguage } = useLanguage();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(prev => !prev);
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white dark:bg-slate-900 shadow-md py-2'
          : 'bg-transparent py-4'
      }`}
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex justify-between items-center">
          {/* Logo / Brand */}
          <div className="flex items-center">
            <span className="text-teal-600 font-bold text-2xl">e-psylon</span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <a
              href="#features"
              className="text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
            >
              {t('nav.features')}
            </a>
            <a
              href="#download"
              className="text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
            >
              {t('nav.download')}
            </a>
            <a
              href="#faq"
              className="text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
            >
              {t('nav.faq')}
            </a>

            {/* Sélecteur de langue */}
            <div className="flex space-x-4">
              <button
                onClick={() => changeLanguage('fr')}
                className={`text-sm transition-colors ${
                  currentLanguage === 'fr'
                    ? 'text-teal-600 font-semibold'
                    : 'text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400'
                }`}
              >
                FR
              </button>
              <button
                onClick={() => changeLanguage('en')}
                className={`text-sm transition-colors ${
                  currentLanguage === 'en'
                    ? 'text-teal-600 font-semibold'
                    : 'text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => changeLanguage('es')}
                className={`text-sm transition-colors ${
                  currentLanguage === 'es'
                    ? 'text-teal-600 font-semibold'
                    : 'text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400'
                }`}
              >
                ES
              </button>
            </div>

            {/* Bouton de bascule Thème (facultatif) */}
            {/*
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            */}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            {/* Si vous voulez conserver le toggle thème sur mobile, décommentez ci-dessous */}
            {/*
            <button
              onClick={toggleTheme}
              className="p-2 mr-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            */}
            <button
              onClick={toggleMenu}
              className="p-2 rounded-md text-slate-700 dark:text-slate-200"
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden bg-white dark:bg-slate-900 mt-2 py-4 px-2 rounded-lg shadow-lg">
            <div className="flex flex-col space-y-4">
              <a
                href="#features"
                className="px-4 py-2 text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-slate-800 rounded-md"
                onClick={toggleMenu}
              >
                {t('nav.features')}
              </a>
              <a
                href="#download"
                className="px-4 py-2 text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-slate-800 rounded-md"
                onClick={toggleMenu}
              >
                {t('nav.download')}
              </a>
              <a
                href="#faq"
                className="px-4 py-2 text-slate-700 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-slate-800 rounded-md"
                onClick={toggleMenu}
              >
                {t('nav.faq')}
              </a>

              {/* Sélecteur de langue en mobile */}
              <div className="flex justify-center space-x-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <button
                  onClick={() => {
                    changeLanguage('fr');
                    toggleMenu();
                  }}
                  className={`text-sm transition-colors ${
                    currentLanguage === 'fr'
                      ? 'text-teal-600 font-semibold'
                      : 'text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400'
                  }`}
                >
                  FR
                </button>
                <button
                  onClick={() => {
                    changeLanguage('en');
                    toggleMenu();
                  }}
                  className={`text-sm transition-colors ${
                    currentLanguage === 'en'
                      ? 'text-teal-600 font-semibold'
                      : 'text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400'
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => {
                    changeLanguage('es');
                    toggleMenu();
                  }}
                  className={`text-sm transition-colors ${
                    currentLanguage === 'es'
                      ? 'text-teal-600 font-semibold'
                      : 'text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400'
                  }`}
                >
                  ES
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
