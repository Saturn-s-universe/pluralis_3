import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const app = express();
const PORT = process.env.PORT || 24343;
const __dirname = dirname(fileURLToPath(import.meta.url));

// Servir les fichiers statiques depuis le dossier public/
app.use(express.static(join(__dirname, 'public')));

// Pour toutes les autres requêtes, renvoyer index.html (application monopage)
app.use((req, res) => {
  res.sendFile(join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Serveur frontend démarré sur le port ${PORT}`);
});
