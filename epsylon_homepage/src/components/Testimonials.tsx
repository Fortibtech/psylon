import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';

interface Testimonial {
  name: string;
  role: string;
  quote: string;
  image: string;
}

const Testimonials = () => {
  const testimonials: Testimonial[] = [
    {
      name: 'Marie L.',
      role: 'Patiente',
      quote:
        "J'avais des difficultés à trouver un psychologue disponible dans ma région. Grâce à e-psylon, j'ai pu consulter en visioconférence un professionnel qui m'a beaucoup aidée pendant une période difficile.",
      image: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150',
    },
    {
      name: 'Dr. Thomas B.',
      role: 'Psychologue clinicien',
      quote:
        "L'application e-psylon m'a permis d'organiser efficacement mon agenda et d'élargir ma patientèle. L'interface est intuitive et les outils proposés facilitent vraiment le suivi des patients.",
      image: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150',
    },
    {
      name: 'Sophie R.',
      role: 'Patiente',
      quote:
        "La possibilité de choisir mon psychologue selon ses spécialités et de lire les avis a été déterminante pour moi. J'apprécie également la simplicité pour prendre et gérer mes rendez-vous.",
      image: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=150',
    },
    {
      name: 'Dr. Isabelle M.',
      role: 'Psychothérapeute',
      quote:
        "La plateforme est très bien conçue, tant pour les patients que pour les professionnels. Les notifications et rappels de rendez-vous ont considérablement réduit les oublis de mes patients.",
      image: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150',
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  const nextTestimonial = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <section id="testimonials" className="py-16 md:py-24 bg-white dark:bg-slate-900">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 dark:text-white mb-4">
            Ce qu'ils disent de <span className="text-teal-600">nous</span>
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Découvrez les témoignages de nos utilisateurs, patients et professionnels de la santé mentale.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="relative bg-slate-50 dark:bg-slate-800 rounded-2xl p-8 md:p-10 shadow-lg">
            <div className="absolute top-6 left-6 text-teal-500 dark:text-teal-400">
              <Quote size={48} />
            </div>
            
            <div className="relative z-10">
              <p className="text-lg md:text-xl text-slate-700 dark:text-slate-200 italic mb-8 pt-8 pl-8">
                {testimonials[currentIndex].quote}
              </p>
              
              <div className="flex items-center">
                <div className="w-14 h-14 rounded-full overflow-hidden mr-4">
                  <img
                    src={testimonials[currentIndex].image}
                    alt={testimonials[currentIndex].name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="text-xl font-semibold text-slate-800 dark:text-white">
                    {testimonials[currentIndex].name}
                  </h4>
                  <p className="text-slate-600 dark:text-slate-400">
                    {testimonials[currentIndex].role}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center mt-8 space-x-4">
            <button
              onClick={prevTestimonial}
              className="p-2 rounded-full bg-white dark:bg-slate-800 shadow-md hover:shadow-lg transition-all text-teal-600 dark:text-teal-400 border border-slate-200 dark:border-slate-700"
              aria-label="Previous testimonial"
            >
              <ChevronLeft size={24} />
            </button>
            <div className="flex space-x-2 items-center">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-3 h-3 rounded-full transition-all ${
                    index === currentIndex
                      ? 'bg-teal-600 dark:bg-teal-400 w-6'
                      : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>
            <button
              onClick={nextTestimonial}
              className="p-2 rounded-full bg-white dark:bg-slate-800 shadow-md hover:shadow-lg transition-all text-teal-600 dark:text-teal-400 border border-slate-200 dark:border-slate-700"
              aria-label="Next testimonial"
            >
              <ChevronRight size={24} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;