
# e-psylon - Application Mobile (React Native)

Ce projet correspond à l'application mobile de la plateforme e-psylon, destinée aux patients et praticiens.

## 📦 Prérequis

- Node.js >= 18
- npm >= 9
- Android Studio ou Xcode (pour test sur simulateur ou appareil)
- Un environnement configuré avec React Native CLI

## 📁 Structure du projet

- `src/api/api.ts` : Configuration Axios vers l’API Symfony
- `src/contexts/AuthContext.tsx` : Gestion globale de l’authentification avec token JWT
- `src/navigation/` : Stack navigators (AppStack, AuthStack, PublicStack, etc.)
- `src/screens/` :
  - `LoginScreen.tsx`, `RegisterScreen.tsx` : Authentification
  - `DashboardScreen.tsx` : Vue après connexion
  - `PublicPractitionerList.tsx`, `PublicPractitionerDetail.tsx` : Liste et profil des praticiens
  - `HomeScreen.tsx`, `ProfileScreen.tsx` : Interfaces utilisateurs
- `src/styles/` : Fichiers de style centralisés
- `app.json`, `babel.config.js`, etc. : fichiers de configuration standard React Native

## 🚀 Installation

1. Copier ou extraire le dossier `EpsylonMobile`

2. Installer les dépendances :
   npm install

3. Lancer l’application :
   - Android : npm run android
   - iOS : npm run ios (nécessite macOS + Xcode)

> Remarque : assurez-vous que le backend Symfony soit lancé et accessible à l’adresse définie dans `api.ts`.

## 🔐 Authentification

- Utilisation de JWT
- Le token est stocké localement et injecté automatiquement dans les requêtes API via le `AuthContext`.

## 🛠️ Fonctionnalités disponibles

- Connexion / Inscription
- Navigation selon le rôle (`PATIENT` ou `PRACTITIONER`)
- Affichage liste des praticiens
- Détail d’un praticien
- Gestion des créneaux (en partie implémentée)

## 🧪 Tests

- Structure `__tests__` en place mais tests non implémentés à ce stade.

## 📎 Remarques

- L’application utilise `react-navigation` pour la navigation.
