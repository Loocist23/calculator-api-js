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

# Commande : lint + tests + démarrage (comme api-java)
CMD ["sh", "-c", "npm run lint && npm test && npm start"]
