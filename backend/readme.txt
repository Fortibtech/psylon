
# Projet e-psylon - Backend Symfony

Ce projet constitue l’API principale du projet e-psylon, développée avec Symfony 6 et API Platform.

## 📦 Prérequis

- PHP >= 8.2
- Composer
- MySQL 8.x ou compatible
- Symfony CLI (optionnel mais recommandé)

## ⚙️ Installation

1. Cloner le dépôt (ou copier depuis le dossier Google Drive) :
   git clone [non applicable si depuis Drive]

2. Se placer dans le dossier :
   backend

3. Installer les dépendances :
   composer install

4. Copier le fichier `.env` :
   cp .env .env.local

5. Configurer la base de données dans `.env.local` :
   Exemple :
   DATABASE_URL="mysql://root:root@127.0.0.1:3306/epsylon?serverVersion=8.0"

6. Créer et migrer la base :
   php bin/console doctrine:database:create
   php bin/console doctrine:migrations:migrate

7. Lancer le serveur de dev :
   symfony server:start

## 🔑 Authentification

L’API utilise JWT. Pour se connecter :

- Endpoint : POST `/api/login`
- Payload :
  {
    "email": "user@example.com",
    "password": "motdepasse"
  }

- La réponse contiendra un token à utiliser dans les headers Authorization :
  Authorization: Bearer <token>

## 🔗 Endpoints utiles

- POST `/api/users` : créer un compte
- GET `/api/practitioners` : liste des praticiens
- GET `/api/availability_slots` : liste des créneaux
- POST `/api/availability_slots` : création (praticien)

## 📎 Notes

- CORS est activé globalement.
- Le bundle JWT est configuré avec `lexik/jwt-authentication-bundle`.
- Certaines entités sont encore en cours de finalisation (photo utilisateur, etc.).
