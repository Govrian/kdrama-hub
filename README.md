# KDrama Hub

Bienvenue sur le projet **KDrama Hub** !
Ceci est une application web pour explorer des K-dramas, construite avec React et Vite.

![Enregistrement2026-03-01203814-ezgif com-video-to-gif-converter](https://github.com/user-attachments/assets/941259c8-255f-45f9-9e2d-78e320fa1309)


## Prérequis

Avant de pouvoir lancer ce projet, vous devez avoir d'installé sur votre machine :
- [Node.js](https://nodejs.org/fr/) (qui inclut `npm`)

## Installation & Lancement

Voici les commandes à exécuter pas à pas dans votre terminal pour récupérer et lancer le projet :

**1. Cloner le projet depuis GitHub (si ce n'est pas déjà fait)**
```bash
git clone https://github.com/Govrian/kdrama-hub.git
cd kdrama-hub
```

**2. Installer les dépendances du projet**
```bash
npm install
```

**3. Configurer les variables d'environnement**
Le projet nécessite une clé API pour accèder à TMDB (The Movie Database).
- Copiez le fichier `.env.example` et renommez-le en `.env.local`
- Ouvrez le fichier `.env.local` et insérez votre propre clé API TMDB à la place de `VOTRE_CLE_API_ICI`.

**4. Lancer le serveur de développement**
```bash
npm run dev
```

**5. Accéder au site**
Une fois le serveur lancé, ouvrez votre navigateur et allez à l'adresse indiquée dans le terminal (généralement `http://localhost:5173`).
