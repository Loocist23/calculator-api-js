# Dockerfile pour Calculator API
# Utilise Node.js 22 (LTS)
FROM node:22-alpine

# Répertoire de travail
WORKDIR /app

# Copie des fichiers de configuration
COPY package*.json ./

# Installation des dépendances
RUN npm ci --only=production

# Copie du code source
COPY . .

# Installation des dépendances de développement (pour lint et test)
RUN npm install

# Port exposé
EXPOSE 3000

# Commande par défaut (peut être écrasée dans docker-compose)
CMD ["npm", "start"]
