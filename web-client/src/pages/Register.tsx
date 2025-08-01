import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import axios from 'axios';

type FormData = {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: 'PATIENT' | 'PRACTITIONER';
  speciality?: string;
  bio?: string;
  timezone: string;
};

export default function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState<1|2>(1);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<FormData>({
    defaultValues: {
      role: 'PATIENT',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    }
  });

  const role = watch('role');

  const onSubmit = async (data: FormData) => {
    if (data.password !== data.confirmPassword) {
      alert('Les mots de passe ne correspondent pas');
      return;
    }

    if (data.role === 'PRACTITIONER') {
      if (!data.speciality?.trim()) {
        alert('La spécialité est requise pour un praticien');
        return;
      }
      if (!data.bio?.trim()) {
        alert('La bio est requise pour un praticien');
        return;
      }
    }

    try {
      await axios.post('/api/register', data);
      navigate('/login', {
        state: { successMessage: 'Inscription réussie ! Vous pouvez maintenant vous connecter.' }
      });
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.error || 'Erreur lors de l’inscription');
    }
  };

  if (step === 1) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-sea-green-lighter to-white p-6">
        <div className="w-full md:w-3/4 lg:w-2/3 xl:w-1/2 2xl:w-1/3 bg-white p-8 rounded-2xl shadow-xl border-2 border-sea-green-accent">
          <h1 className="text-3xl font-bold mb-8 text-sea-green-dark text-center">
            Je m’inscris en tant que…
          </h1>
          <div className="flex space-x-6 justify-center">
            <button
              onClick={() => { setValue('role','PATIENT'); setStep(2); }}
              className="px-8 py-6 bg-white text-sea-green-dark border-2 border-sea-green rounded-lg hover:bg-sea-green-lighter transition"
            >
              Patient
            </button>
            <button
              onClick={() => { setValue('role','PRACTITIONER'); setStep(2); }}
              className="px-8 py-6 bg-white text-sea-green-dark border-2 border-sea-green rounded-lg hover:bg-sea-green-lighter transition"
            >
              Praticien
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-sea-green-lighter to-white p-6">
      <div className="w-full md:w-3/4 lg:w-2/3 xl:w-1/2 2xl:w-1/3 bg-white p-8 rounded-2xl shadow-xl border-2 border-sea-green-accent overflow-y-auto max-h-[90vh]">
        <button
          onClick={() => setStep(1)}
          className="text-sm text-sea-green-dark mb-4 hover:text-sea-green-accent"
        >
          ← Changer de rôle
        </button>
        <h2 className="text-2xl font-semibold mb-6 text-sea-green-dark text-center">
          {role === 'PATIENT' ? 'Inscription Patient' : 'Inscription Praticien'}
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sea-green-dark mb-1">Nom</label>
            <input
              {...register('nom',{ required:'Requis' })}
              className="w-full p-2 border border-sea-green-dark/30 rounded focus:ring-2 focus:ring-sea-green-accent"
            />
            {errors.nom && <p className="text-red-600 text-sm mt-1">{errors.nom.message}</p>}
          </div>

          <div>
            <label className="block text-sea-green-dark mb-1">Prénom</label>
            <input
              {...register('prenom',{ required:'Requis' })}
              className="w-full p-2 border border-sea-green-dark/30 rounded focus:ring-2 focus:ring-sea-green-accent"
            />
            {errors.prenom && <p className="text-red-600 text-sm mt-1">{errors.prenom.message}</p>}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sea-green-dark mb-1">Email</label>
            <input
              type="email"
              autoComplete="email"
              {...register('email',{ required:'Requis' })}
              className="w-full p-2 border border-sea-green-dark/30 rounded focus:ring-2 focus:ring-sea-green-accent"
            />
            {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email.message}</p>}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sea-green-dark mb-1">Fuseau horaire</label>
            <select
              {...register('timezone',{ required: true })}
              className="w-full p-2 border border-sea-green-dark/30 rounded focus:ring-2 focus:ring-sea-green-accent"
            >
              {Intl.supportedValuesOf('timeZone').map(tz => (
                <option key={tz} value={tz}>{tz}</option>
              ))}
            </select>
            {errors.timezone && <p className="text-red-600 text-sm mt-1">Fuseau horaire requis</p>}
          </div>

          <div>
            <label className="block text-sea-green-dark mb-1">Mot de passe</label>
            <input
              type="password"
              autoComplete="new-password"
              {...register('password',{ required:'Requis', minLength:{ value:6, message:'Au moins 6 caractères' } })}
              className="w-full p-2 border border-sea-green-dark/30 rounded focus:ring-2 focus:ring-sea-green-accent"
            />
            {errors.password && <p className="text-red-600 text-sm mt-1">{errors.password.message}</p>}
          </div>

          <div>
            <label className="block text-sea-green-dark mb-1">Confirmer mot de passe</label>
            <input
              type="password"
              autoComplete="new-password"
              {...register('confirmPassword',{ required:'Requis' })}
              className="w-full p-2 border border-sea-green-dark/30 rounded focus:ring-2 focus:ring-sea-green-accent"
            />
            {errors.confirmPassword && <p className="text-red-600 text-sm mt-1">{errors.confirmPassword.message}</p>}
          </div>

          {role === 'PRACTITIONER' && (
            <>
              <div>
                <label className="block text-sea-green-dark mb-1">Spécialité</label>
                <input
                  {...register('speciality',{ required:'Requis', minLength:{value:3,message:'Au moins 3 caractères'} })}
                  className="w-full p-2 border border-sea-green-dark/30 rounded focus:ring-2 focus:ring-sea-green-accent"
                />
                {errors.speciality && <p className="text-red-600 text-sm mt-1">{errors.speciality.message}</p>}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sea-green-dark mb-1">Bio</label>
                <textarea
                  {...register('bio',{ required:'Requis', minLength:{value:10,message:'Au moins 10 caractères'} })}
                  rows={4}
                  className="w-full p-2 border border-sea-green-dark/30 rounded focus:ring-2 focus:ring-sea-green-accent"
                />
                {errors.bio && <p className="text-red-600 text-sm mt-1">{errors.bio.message}</p>}
              </div>
            </>
          )}

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2 bg-sea-green-accent hover:bg-sea-green-dark text-white font-semibold rounded-lg transition"
            >
              {isSubmitting ? 'Envoi…' : 'S’inscrire'}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-sea-green-dark">
          Déjà un compte ?{' '}
          <button
            onClick={() => navigate('/login')}
            className="font-medium underline hover:text-sea-green"
          >
            Se connecter
          </button>
        </p>
      </div>
    </div>
  );
}