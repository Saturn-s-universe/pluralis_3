// ============================================================
// api.js — Communication avec le serveur
// ============================================================
// Ce fichier gère toutes les requêtes vers l'API.
// Il ajoute automatiquement le token de connexion à chaque requête.
// ============================================================

const URL_API = '/api';

// Récupère le token de connexion stocké dans le navigateur
function getToken() {
  return localStorage.getItem('plural_token');
}

// Fonction centrale qui envoie une requête HTTP
async function requete(methode, chemin, corps) {
  const options = {
    method: methode,
    headers: { 'Content-Type': 'application/json' },
  };

  // Ajouter le token si l'utilisateur est connecté
  const token = getToken();
  if (token) {
    options.headers['Authorization'] = 'Bearer ' + token;
  }

  // Ajouter le corps de la requête si fourni
  if (corps !== undefined) {
    options.body = JSON.stringify(corps);
  }

  const reponse = await fetch(URL_API + chemin, options);

  if (!reponse.ok) {
    const erreur = await reponse.json().catch(() => ({}));
    throw new Error(erreur.error || 'Erreur serveur (' + reponse.status + ')');
  }

  // Certaines réponses (ex: DELETE) n'ont pas de corps JSON
  const texte = await reponse.text();
  return texte ? JSON.parse(texte) : null;
}

// ============================================================
// Objet api — toutes les fonctions disponibles
// ============================================================
const api = {

  // --- AUTHENTIFICATION ---

  // Se connecter avec email + mot de passe
  connexion: (email, motDePasse) =>
    requete('POST', '/auth/login', { email, password: motDePasse }),

  // Créer un nouveau compte
  inscription: (nomUtilisateur, email, motDePasse, nomSysteme) =>
    requete('POST', '/auth/register', {
      username: nomUtilisateur,
      email: email,
      password: motDePasse,
      systemName: nomSysteme || undefined,
    }),

  // Se déconnecter
  deconnexion: () =>
    requete('POST', '/auth/logout'),

  // Récupérer les infos de l'utilisateur connecté
  moi: () =>
    requete('GET', '/auth/me'),

  // --- MEMBRES (ALTERS) ---

  // Récupérer tous les membres du système
  listeMembres: () =>
    requete('GET', '/alters'),

  // Récupérer un membre par son identifiant
  getMembre: (id) =>
    requete('GET', '/alters/' + id),

  // Créer un nouveau membre
  creerMembre: (donnees) =>
    requete('POST', '/alters', donnees),

  // Modifier un membre existant
  modifierMembre: (id, donnees) =>
    requete('PUT', '/alters/' + id, donnees),

  // Supprimer un membre
  supprimerMembre: (id) =>
    requete('DELETE', '/alters/' + id),

  // --- JOURNAL ---

  // Lister les entrées d'un mois (format: "2026-06")
  listeJournal: (mois) =>
    requete('GET', '/journal?month=' + mois),

  // Récupérer l'entrée d'un jour (format: "2026-06-18")
  getJour: (date) =>
    requete('GET', '/journal/' + date),

  // Créer ou modifier une entrée de journal
  sauvegarderJour: (date, sentiments, rendezvous, taches) =>
    requete('PUT', '/journal/' + date, {
      date: date,
      feelings: sentiments,
      appointments: rendezvous,
      todos: taches,
    }),

  // --- AMIS ---

  listeAmis:     ()           => requete('GET',    '/friends'),
  creerAmi:      (donnees)    => requete('POST',   '/friends',      donnees),
  modifierAmi:   (id, donnees)=> requete('PUT',    '/friends/' + id, donnees),
  supprimerAmi:  (id)         => requete('DELETE', '/friends/' + id),

  // --- DOSSIERS ---

  listeDossiers:    ()            => requete('GET',    '/folders'),
  creerDossier:     (donnees)     => requete('POST',   '/folders',       donnees),
  modifierDossier:  (id, donnees) => requete('PUT',    '/folders/' + id,  donnees),
  supprimerDossier: (id)          => requete('DELETE', '/folders/' + id),

  // --- CHAMPS PERSONNALISÉS ---

  listeChamps:    ()            => requete('GET',    '/custom-fields'),
  creerChamp:     (donnees)     => requete('POST',   '/custom-fields',       donnees),
  modifierChamp:  (id, donnees) => requete('PUT',    '/custom-fields/' + id,  donnees),
  supprimerChamp: (id)          => requete('DELETE', '/custom-fields/' + id),

  // --- TABLEAU DE BORD ---

  statistiques: () =>
    requete('GET', '/dashboard/stats'),
};
