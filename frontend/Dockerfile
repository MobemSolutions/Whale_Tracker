# frontend/Dockerfile
# Dev image: docker-compose mounts ./frontend over /app and runs Vite with hot reload.
FROM node:20-alpine

WORKDIR /app

# Copier package files
COPY package*.json ./

# Installer les dépendances
RUN npm install

# Copier le code source
COPY . .

# Exposer le port
EXPOSE 5173

# Commande de démarrage avec --host pour être accessible depuis l'extérieur
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
