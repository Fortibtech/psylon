
# e-psylon - Application Web (React + ViteJS)

Ce projet correspond à l’**application principale** de la plateforme e-psylon accessible depuis un navigateur web (desktop ou mobile).


## 📦 Prérequis

- Node.js >= 18
- npm >= 9

## 🚀 Installation locale

1. Copier ou extraire le dossier `web-client`

2. Installer les dépendances :
   npm install

3. Lancer le serveur local :
   npm run dev

4. Accès local :
   http://localhost:5173/

## 📁 Structure du projet

- `src/api/` : appels vers l'API Symfony (patients, praticiens, créneaux…)
- `src/context/AuthContext.tsx` : gestion globale de l’authentification
- `src/pages/` :
  - `Login.tsx`, `Register.tsx`, `Dashboard.tsx`
  - `PublicPractitionerList.tsx`, `PublicPractitionerDetail.tsx`
  - `TakeAppointmentPage.tsx` : sélection de créneaux
- `src/pages/practitioner/` : espace praticien
- `App.tsx`, `main.jsx` : configuration principale

## 🔐 Authentification

- Basée sur JWT (connexion à l’API Symfony)
- Redirection selon le rôle
- Stockage du token côté navigateur

## 🛠️ Fonctionnalités disponibles

- Connexion et inscription
- Consultation de praticiens
- Accès aux créneaux disponibles
- Système de redirection post-login
- Interface adaptative (mobile/desktop)

## 📎 Remarques

- Le code est prêt à être repris ou étendu.
- Certaines interfaces (prise de RDV, dashboard patient) sont à finaliser.
