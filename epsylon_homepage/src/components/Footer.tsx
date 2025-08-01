import React from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../context/LanguageContext';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { t } = useTranslation();
  const { currentLanguage, changeLanguage } = useLanguage();

  return (
    <footer className="bg-slate-900 text-white pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div>
            <h3 className="text-xl font-bold mb-4 text-teal-400">e-psylon</h3>
            {/* <p className="text-slate-300 mb-4">
              {t('footer.description')}
            </p> */}
            <div className="flex space-x-4">
              {/* Social media links */}
            </div>
          </div>

          <div>
            <h3 className="text-xl font-bold mb-4 text-teal-400">{t('footer.quickLinks')}</h3>
            <ul className="space-y-2">
              {/* <li>
                <a href="#" className="text-slate-300 hover:text-white transition-colors">
                  {t('nav.home')}
                </a>
              </li>
              <li>
                <a href="#features" className="text-slate-300 hover:text-white transition-colors">
                  {t('nav.features')}
                </a>
              </li>
              <li>
                <a href="#download" className="text-slate-300 hover:text-white transition-colors">
                  {t('nav.download')}
                </a>
              </li>
              <li>
                <a href="#testimonials" className="text-slate-300 hover:text-white transition-colors">
                  {t('nav.testimonials')}
                </a>
              </li>
              <li>
                <a href="#faq" className="text-slate-300 hover:text-white transition-colors">
                  {t('nav.faq')}
                </a>
              </li> */}
            </ul>
          </div>

          <div>
            <h3 className="text-xl font-bold mb-4 text-teal-400">{t('footer.legal')}</h3>
            <ul className="space-y-2">
              {/* <li>
                <a href="#" className="text-slate-300 hover:text-white transition-colors">
                  {t('footer.terms')}
                </a>
              </li>
              <li>
                <a href="#" className="text-slate-300 hover:text-white transition-colors">
                  {t('footer.privacy')}
                </a>
              </li>
              <li>
                <a href="#" className="text-slate-300 hover:text-white transition-colors">
                  {t('footer.legalNotice')}
                </a>
              </li>
              <li>
                <a href="#" className="text-slate-300 hover:text-white transition-colors">
                  {t('footer.cookies')}
                </a>
              </li> */}
            </ul>
          </div>

          <div id="contact">
            <h3 className="text-xl font-bold mb-4 text-teal-400">{t('footer.contact')}</h3>
            <ul className="space-y-3">
              <li className="flex items-start">
                <MapPin className="text-teal-500 mr-2 mt-1 flex-shrink-0" size={18} />
                {/* <span className="text-slate-300">12 rue de la Paix, 75002 Paris, France</span> */}
              </li>
              <li className="flex items-center">
                <Phone className="text-teal-500 mr-2 flex-shrink-0" size={18} />
                {/* <a href="tel:+33123456789" className="text-slate-300 hover:text-white transition-colors">
                  +33 1 23 45 67 89
                </a> */}
              </li>
              <li className="flex items-center">
                <Mail className="text-teal-500 mr-2 flex-shrink-0" size={18} />
                {/* <a href="mailto:contact@e-psylon.com" className="text-slate-300 hover:text-white transition-colors">
                  contact@e-psylon.com
                </a> */}
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-slate-400 text-sm mb-4 md:mb-0">
              © {currentYear} e-psylon. {t('footer.rights')}
            </p>
            <div className="flex space-x-4">
              <button
                onClick={() => changeLanguage('fr')}
                className={`text-sm transition-colors ${
                  currentLanguage === 'fr' ? 'text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                FR
              </button>
              <button
                onClick={() => changeLanguage('en')}
                className={`text-sm transition-colors ${
                  currentLanguage === 'en' ? 'text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => changeLanguage('es')}
                className={`text-sm transition-colors ${
                  currentLanguage === 'es' ? 'text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                ES
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;