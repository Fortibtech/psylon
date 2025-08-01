import React from 'react';
import { Calendar, Search, Clock, Star, Shield, MessageSquare } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const FeatureCard = ({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) => (
  <div className="p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-slate-100 dark:border-slate-700">
    <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900/30 rounded-full flex items-center justify-center mb-4">
      <div className="text-teal-600 dark:text-teal-400">{icon}</div>
    </div>
    <h3 className="text-xl font-semibold text-slate-800 dark:text-white mb-2">{title}</h3>
    <p className="text-slate-600 dark:text-slate-300">{description}</p>
  </div>
);

const Features = () => {
  const { t } = useTranslation();

  // On construit un tableau d’objets dont les titres/desc. sont traduits via react-i18next
  const features = [
    {
      icon: <Calendar size={24} />,
      title: t('features.items.booking.title'),
      description: t('features.items.booking.description'),
    },
    {
      icon: <Search size={24} />,
      title: t('features.items.search.title'),
      description: t('features.items.search.description'),
    },
    {
      icon: <Clock size={24} />,
      title: t('features.items.consultations.title'),
      // Attention : dans votre JSON, "consultations" a pour description "Choisissez entre ..." mais ici vous indiquiez juste "Consultations en visioconférence."
      // Pour coller au JSON fourni, on fait :
      description: t('features.items.consultations.description'),
    },
    {
      icon: <Shield size={24} />,
      title: t('features.items.privacy.title'),
      description: t('features.items.privacy.description'),
    },
    {
      icon: <MessageSquare size={24} />,
      title: t('features.items.messaging.title'),
      description: t('features.items.messaging.description'),
    },
    {
      icon: <Star size={24} />,
      title: t('features.items.certified.title'),
      description: t('features.items.certified.description'),
    },
  ];

  return (
    <section
      id="features"
      className="py-16 md:py-24 bg-gradient-to-b from-teal-50 to-white dark:from-slate-900 dark:to-slate-800"
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-16">
          {/* On récupère le titre complet, puis on met en évidence "e-psylon" comme avant */}
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 dark:text-white mb-4">
            {t('features.title')
              .split(' ')
              .map((word, i) => {
                // On repère "e-psylon" dans le titre pour le colorer
                if (word.toLowerCase().includes('e-psylon')) {
                  return (
                    <span key={i} className="text-teal-600">
                      {word}{' '}
                    </span>
                  );
                }
                return word + ' ';
              })}
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            {t('features.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <FeatureCard
              key={index}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
