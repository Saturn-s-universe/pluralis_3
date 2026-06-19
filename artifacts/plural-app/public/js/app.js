// ============================================================
// app.js — Application principale
// ============================================================
// Sections :
//   1. Utilitaires
//   2. Layout (sidebar + contenu)
//   3. Routeur (navigation)
//   4. Page : Connexion
//   5. Page : Inscription
//   6. Page : Dashboard
//   7. Page : Membres (liste)
//   8. Page : Membre (détail)
//   9. Page : Journal
//  10. Page : Amis
//  11. Page : Dossiers
//  12. Page : Champs personnalisés
//  13. Page : Paramètres
// ============================================================


// ============================================================
// 1. UTILITAIRES
// ============================================================

// Raccourci pour document.getElementById
function $(id) { return document.getElementById(id); }

// Utilisateur actuellement connecté
let utilisateur = null;

// Échappe les caractères HTML pour éviter les problèmes d'affichage
function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Affiche une notification temporaire (en bas à droite)
function notif(message, type) {
  const el = $('notif');
  el.textContent = message;
  el.className = 'notif ' + (type || 'succes') + ' visible';
  clearTimeout(el._timer);
  el._timer = setTimeout(function() {
    el.className = 'notif';
  }, 3000);
}

// Ouvre la modal de confirmation de suppression
function confirmerSuppression(message, action) {
  const modal = $('modal');
  modal.innerHTML =
    '<div class="modal-boite">' +
      '<h3 class="modal-titre">Confirmer la suppression</h3>' +
      '<p style="color:var(--texte-mute);margin-bottom:16px">' + message + '</p>' +
      '<div class="flex gap-8" style="justify-content:flex-end">' +
        '<button class="btn btn-secondaire" id="btn-annuler-suppr">Annuler</button>' +
        '<button class="btn btn-danger" id="btn-confirmer-suppr">Oui, supprimer</button>' +
      '</div>' +
    '</div>';
  modal.className = 'modal-fond ouvert';

  $('btn-annuler-suppr').onclick = fermerModal;
  $('btn-confirmer-suppr').onclick = async function() {
    fermerModal();
    await action();
  };
}

// Ferme la modal
function fermerModal() {
  var modal = $('modal');
  modal.className = 'modal-fond';
  modal.innerHTML = '';
}

// Noms des mois en français
var MOIS = ['Janvier','Février','Mars','Avril','Mai','Juin',
            'Juillet','Août','Septembre','Octobre','Novembre','Décembre'];

// Noms courts des jours (semaine commence lundi)
var JOURS = ['Lu','Ma','Me','Je','Ve','Sa','Di'];

// Formate une date YYYY-MM-DD en texte lisible en français
function formatDate(dateStr) {
  var d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
}


// ============================================================
// 2. LAYOUT (Sidebar + Zone de contenu)
// ============================================================

// Affiche la sidebar + le contenu de la page
// pageCourante : identifiant de la page active (pour surligner le lien)
// html : contenu HTML à afficher dans la zone principale
function layout(pageCourante, html) {
  var liens = [
    { id: '',           label: 'Dashboard',          emoji: '📊' },
    { id: 'membres',    label: 'Membres',             emoji: '👥' },
    { id: 'journal',    label: 'Journal',             emoji: '📅' },
    { id: 'amis',       label: 'Amis',                emoji: '💜' },
    { id: 'dossiers',   label: 'Dossiers',            emoji: '📁' },
    { id: 'champs',     label: 'Champs perso',        emoji: '✏️' },
    { id: 'parametres', label: 'Paramètres',          emoji: '⚙️' },
  ].map(function(item) {
    var actif = pageCourante === item.id ? ' actif' : '';
    return '<a href="#' + item.id + '" class="nav-lien' + actif + '">' +
             item.emoji + ' ' + item.label +
           '</a>';
  }).join('');

  $('app').innerHTML =
    '<div class="layout">' +
      '<aside class="sidebar">' +
        '<div class="sidebar-entete">' +
          '<div class="sidebar-nom">' + esc(utilisateur && utilisateur.systemName || 'Notre Système') + '</div>' +
          '<div class="sidebar-user">@' + esc(utilisateur && utilisateur.username || '') + '</div>' +
        '</div>' +
        '<nav class="sidebar-nav">' + liens + '</nav>' +
        '<div class="sidebar-bas">' +
          '<button class="btn-deconnexion" id="btn-deco">🚪 Déconnexion</button>' +
        '</div>' +
      '</aside>' +
      '<main class="contenu">' + html + '</main>' +
    '</div>';

  // Bouton déconnexion
  $('btn-deco').addEventListener('click', async function() {
    await api.deconnexion().catch(function() {});
    localStorage.removeItem('plural_token');
    utilisateur = null;
    afficherConnexion();
  });
}


// ============================================================
// 3. ROUTEUR (navigation entre les pages)
// ============================================================

// Navigue vers une page en changeant le hash de l'URL
function aller(hash) {
  window.location.hash = '#' + hash;
}

// Routeur principal : appelé à chaque changement de hash
async function routeur() {
  var hash = location.hash.slice(1) || '';
  var parties = hash.split('/');
  var page = parties[0];
  var param = parties[1];

  // Page inscription : accessible sans être connecté
  if (page === 'inscription') {
    afficherInscription();
    return;
  }

  // Vérifier si on a un token de connexion
  if (!localStorage.getItem('plural_token')) {
    afficherConnexion();
    return;
  }

  // Récupérer les infos de l'utilisateur connecté
  try {
    utilisateur = await api.moi();
  } catch (e) {
    localStorage.removeItem('plural_token');
    afficherConnexion();
    return;
  }

  // Afficher la bonne page selon le hash
  if (page === '' || page === 'dashboard') {
    await afficherDashboard();
  } else if (page === 'membres') {
    if (param) await afficherMembreDetail(Number(param));
    else       await afficherMembres();
  } else if (page === 'journal') {
    await afficherJournal();
  } else if (page === 'amis') {
    await afficherAmis();
  } else if (page === 'dossiers') {
    await afficherDossiers();
  } else if (page === 'champs') {
    await afficherChamps();
  } else if (page === 'parametres') {
    await afficherParametres();
  } else {
    await afficherDashboard();
  }
}

// Écouter les changements de navigation
window.addEventListener('hashchange', function() { routeur(); });
window.addEventListener('load',       function() { routeur(); });


// ============================================================
// 4. PAGE : CONNEXION
// ============================================================

function afficherConnexion() {
  $('app').innerHTML =
    '<div class="auth-fond">' +
      '<div class="auth-carte">' +
        '<h1 class="auth-titre">Bon retour 👋</h1>' +
        '<p class="auth-sous-titre">Accédez à votre espace intérieur</p>' +
        '<form id="form-connexion">' +
          '<div class="champ">' +
            '<label for="cx-email">Email</label>' +
            '<input type="email" id="cx-email" placeholder="nom@exemple.com" required />' +
          '</div>' +
          '<div class="champ">' +
            '<label for="cx-mdp">Mot de passe</label>' +
            '<input type="password" id="cx-mdp" placeholder="••••••••" required />' +
          '</div>' +
          '<button type="submit" class="btn-principal" id="btn-cx">Se connecter</button>' +
        '</form>' +
        '<p class="auth-pied">Pas encore de compte ? <a href="#inscription">S\'inscrire</a></p>' +
      '</div>' +
    '</div>';

  $('form-connexion').addEventListener('submit', async function(e) {
    e.preventDefault();
    var btn = $('btn-cx');
    btn.disabled = true;
    btn.textContent = 'Connexion...';
    try {
      var res = await api.connexion($('cx-email').value, $('cx-mdp').value);
      localStorage.setItem('plural_token', res.token);
      aller('');
      routeur();
    } catch (err) {
      notif('Email ou mot de passe incorrect', 'erreur');
      btn.disabled = false;
      btn.textContent = 'Se connecter';
    }
  });
}


// ============================================================
// 5. PAGE : INSCRIPTION
// ============================================================

function afficherInscription() {
  $('app').innerHTML =
    '<div class="auth-fond">' +
      '<div class="auth-carte">' +
        '<h1 class="auth-titre">Créer un espace 🌸</h1>' +
        '<p class="auth-sous-titre">Bienvenue dans votre nouveau refuge</p>' +
        '<form id="form-inscription">' +
          '<div class="champ">' +
            '<label>Nom d\'utilisateur</label>' +
            '<input type="text" id="ins-nom" placeholder="Votre nom" required minlength="2" />' +
          '</div>' +
          '<div class="champ">' +
            '<label>Email</label>' +
            '<input type="email" id="ins-email" placeholder="nom@exemple.com" required />' +
          '</div>' +
          '<div class="champ">' +
            '<label>Mot de passe</label>' +
            '<input type="password" id="ins-mdp" placeholder="Au moins 6 caractères" required minlength="6" />' +
          '</div>' +
          '<div class="champ">' +
            '<label>Nom du système <small style="color:var(--texte-mute)">(optionnel)</small></label>' +
            '<input type="text" id="ins-systeme" placeholder="Le Collectif" />' +
          '</div>' +
          '<button type="submit" class="btn-principal" id="btn-ins">Créer mon espace</button>' +
        '</form>' +
        '<p class="auth-pied">Déjà un compte ? <a href="#" onclick="afficherConnexion();return false;">Se connecter</a></p>' +
      '</div>' +
    '</div>';

  $('form-inscription').addEventListener('submit', async function(e) {
    e.preventDefault();
    var btn = $('btn-ins');
    btn.disabled = true;
    btn.textContent = 'Création...';
    try {
      var res = await api.inscription(
        $('ins-nom').value,
        $('ins-email').value,
        $('ins-mdp').value,
        $('ins-systeme').value
      );
      localStorage.setItem('plural_token', res.token);
      aller('');
      routeur();
    } catch (err) {
      notif('Erreur lors de la création du compte', 'erreur');
      btn.disabled = false;
      btn.textContent = 'Créer mon espace';
    }
  });
}


// ============================================================
// 6. PAGE : DASHBOARD
// ============================================================

async function afficherDashboard() {
  layout('', '<div class="chargement">Chargement...</div>');
  try {
    var stats = await api.statistiques();

    // Section "membres récents" (si au moins un membre)
    var recents = '';
    if (stats.recentAlters && stats.recentAlters.length > 0) {
      var cartesRecents = stats.recentAlters.map(function(a) {
        var couleur = a.color || 'var(--primaire)';
        var bg = a.color ? a.color + '22' : 'var(--primaire-pale)';
        return '<a href="#membres/' + a.id + '" class="membre-carte">' +
          '<div class="avatar" style="background:' + bg + ';color:' + couleur + '">' +
            esc(a.name.charAt(0).toUpperCase()) +
          '</div>' +
          '<div class="membre-info">' +
            '<h3>' + esc(a.name) + '</h3>' +
            (a.role ? '<p>' + esc(a.role) + '</p>' : '') +
          '</div>' +
        '</a>';
      }).join('');

      recents =
        '<div class="mb-24">' +
          '<h2 style="font-size:18px;font-weight:600;margin-bottom:12px">Membres récents</h2>' +
          '<div class="grille grille-3">' + cartesRecents + '</div>' +
        '</div>';
    }

    layout('',
      '<div class="page-entete">' +
        '<div>' +
          '<h1 class="page-titre">Vue d\'ensemble</h1>' +
          '<p class="page-sous-titre">Un aperçu de votre espace intérieur.</p>' +
        '</div>' +
      '</div>' +
      '<div class="grille grille-4 mb-24">' +
        '<a href="#membres" class="stat-carte">' +
          '<span class="stat-nombre">' + (stats.alterCount || 0) + '</span>' +
          '<div class="stat-label">👥 Membres</div>' +
        '</a>' +
        '<a href="#journal" class="stat-carte">' +
          '<span class="stat-nombre">' + (stats.journalCount || 0) + '</span>' +
          '<div class="stat-label">📅 Entrées journal</div>' +
        '</a>' +
        '<a href="#amis" class="stat-carte">' +
          '<span class="stat-nombre">' + (stats.friendCount || 0) + '</span>' +
          '<div class="stat-label">💜 Amis</div>' +
        '</a>' +
        '<a href="#dossiers" class="stat-carte">' +
          '<span class="stat-nombre">' + (stats.folderCount || 0) + '</span>' +
          '<div class="stat-label">📁 Dossiers</div>' +
        '</a>' +
      '</div>' +
      recents
    );
  } catch (e) {
    layout('', '<p style="color:var(--erreur)">Erreur lors du chargement.</p>');
  }
}


// ============================================================
// 7. PAGE : MEMBRES (liste)
// ============================================================

var tousLesMembres = []; // sauvegarde locale pour la recherche

async function afficherMembres() {
  layout('membres', '<div class="chargement">Chargement...</div>');
  try {
    tousLesMembres = await api.listeMembres();
    renderListeMembres(tousLesMembres);
  } catch (e) {
    layout('membres', '<p style="color:var(--erreur)">Erreur de chargement.</p>');
  }
}

// Affiche les cartes des membres (appelé aussi lors de la recherche)
function renderListeMembres(membres) {
  var cartes = '';
  if (membres.length === 0) {
    cartes =
      '<div class="vide">' +
        '<div class="vide-icone">👥</div>' +
        '<h3>Aucun membre</h3>' +
        '<p>Commencez par ajouter le premier membre de votre système.</p>' +
      '</div>';
  } else {
    cartes = '<div class="grille grille-3">' +
      membres.map(function(m) {
        var couleur = m.color || 'var(--primaire)';
        var bg = m.color ? m.color + '22' : 'var(--primaire-pale)';
        return '<a href="#membres/' + m.id + '" class="membre-carte">' +
          '<div class="avatar" style="background:' + bg + ';color:' + couleur + '">' +
            esc(m.name.charAt(0).toUpperCase()) +
          '</div>' +
          '<div class="membre-info">' +
            '<h3>' + esc(m.name) + '</h3>' +
            (m.pronouns ? '<p>' + esc(m.pronouns) + '</p>' : '') +
            (m.role ? '<span class="badge">' + esc(m.role) + '</span>' : '') +
          '</div>' +
        '</a>';
      }).join('') +
    '</div>';
  }

  layout('membres',
    '<div class="page-entete">' +
      '<div>' +
        '<h1 class="page-titre">Membres</h1>' +
        '<p class="page-sous-titre">Gérez les membres de votre système.</p>' +
      '</div>' +
      '<button class="btn btn-secondaire" id="btn-ajouter-membre">+ Ajouter</button>' +
    '</div>' +
    '<input type="search" class="recherche" id="rech-membres" placeholder="🔍 Rechercher par nom ou rôle..." />' +
    cartes
  );

  // Recherche en direct
  $('rech-membres').addEventListener('input', function(e) {
    var q = e.target.value.toLowerCase();
    var filtres = tousLesMembres.filter(function(m) {
      return m.name.toLowerCase().includes(q) ||
             (m.role && m.role.toLowerCase().includes(q));
    });
    renderListeMembres(filtres);
  });

  // Bouton ajouter
  $('btn-ajouter-membre').addEventListener('click', function() {
    ouvrirModalAjoutMembre();
  });
}

// Ouvre la modal pour créer un nouveau membre
function ouvrirModalAjoutMembre() {
  var modal = $('modal');
  modal.innerHTML =
    '<div class="modal-boite">' +
      '<h3 class="modal-titre">Nouveau membre</h3>' +
      '<form id="form-nvmembre">' +
        '<div class="champ">' +
          '<label>Nom *</label>' +
          '<input type="text" id="nvm-nom" placeholder="Nom du membre" required />' +
        '</div>' +
        '<div class="champ">' +
          '<label>Pronoms</label>' +
          '<input type="text" id="nvm-pronoms" placeholder="ex: il/lui" />' +
        '</div>' +
        '<div class="champ">' +
          '<label>Rôle dans le système</label>' +
          '<input type="text" id="nvm-role" placeholder="ex: Protecteur" />' +
        '</div>' +
        '<div class="champ">' +
          '<label>Couleur</label>' +
          '<div class="champ-ligne">' +
            '<input type="color" class="champ-couleur" id="nvm-couleur" value="#9b87f5" />' +
            '<input type="text" id="nvm-couleur-txt" value="#9b87f5" style="flex:1" />' +
          '</div>' +
        '</div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn-secondaire" id="btn-annuler-nvm">Annuler</button>' +
          '<button type="submit" class="btn btn-violet" id="btn-creer-nvm">Créer</button>' +
        '</div>' +
      '</form>' +
    '</div>';
  modal.className = 'modal-fond ouvert';

  // Synchroniser le sélecteur de couleur et le champ texte
  $('nvm-couleur').addEventListener('input', function(e) {
    $('nvm-couleur-txt').value = e.target.value;
  });
  $('nvm-couleur-txt').addEventListener('input', function(e) {
    $('nvm-couleur').value = e.target.value;
  });

  $('btn-annuler-nvm').onclick = fermerModal;
  modal.addEventListener('click', function(e) { if (e.target === modal) fermerModal(); });

  $('form-nvmembre').addEventListener('submit', async function(e) {
    e.preventDefault();
    var btn = $('btn-creer-nvm');
    btn.disabled = true;
    btn.textContent = 'Création...';
    try {
      await api.creerMembre({
        name:     $('nvm-nom').value,
        pronouns: $('nvm-pronoms').value || null,
        role:     $('nvm-role').value || null,
        color:    $('nvm-couleur').value,
      });
      fermerModal();
      notif('Membre ajouté !');
      await afficherMembres();
    } catch (err) {
      notif('Erreur lors de la création', 'erreur');
      btn.disabled = false;
      btn.textContent = 'Créer';
    }
  });
}


// ============================================================
// 8. PAGE : MEMBRE (détail & édition)
// ============================================================

async function afficherMembreDetail(id) {
  layout('membres', '<div class="chargement">Chargement...</div>');
  try {
    var m = await api.getMembre(id);
    var couleurInit = m.color || '#9b87f5';

    layout('membres',
      '<div style="max-width:640px">' +
        '<a href="#membres" style="color:var(--texte-mute);font-size:14px">← Retour aux membres</a>' +

        // Aperçu en temps réel
        '<div class="flex-centre gap-12 mb-24" style="margin-top:20px;padding-bottom:20px;border-bottom:1px solid var(--bordure)">' +
          '<div class="avatar" id="apercu-avatar" style="width:72px;height:72px;font-size:28px;background:' + couleurInit + '22;color:' + couleurInit + '">' +
            esc(m.name.charAt(0).toUpperCase()) +
          '</div>' +
          '<div>' +
            '<div id="apercu-nom" style="font-size:22px;font-weight:700">' + esc(m.name) + '</div>' +
            '<div id="apercu-role" style="color:var(--texte-mute)">' + esc(m.role || '') + '</div>' +
          '</div>' +
        '</div>' +

        // Formulaire d'édition
        '<form id="form-detail" class="carte">' +
          '<div class="grille grille-2" style="gap:14px">' +
            '<div class="champ">' +
              '<label>Nom *</label>' +
              '<input type="text" id="dm-nom" value="' + esc(m.name) + '" required />' +
            '</div>' +
            '<div class="champ">' +
              '<label>Pronoms</label>' +
              '<input type="text" id="dm-pronoms" value="' + esc(m.pronouns || '') + '" placeholder="ex: il/lui" />' +
            '</div>' +
            '<div class="champ">' +
              '<label>Rôle</label>' +
              '<input type="text" id="dm-role" value="' + esc(m.role || '') + '" placeholder="ex: Protecteur" />' +
            '</div>' +
            '<div class="champ">' +
              '<label>Couleur</label>' +
              '<div class="champ-ligne">' +
                '<input type="color" class="champ-couleur" id="dm-couleur" value="' + esc(couleurInit) + '" />' +
                '<input type="text" id="dm-couleur-txt" value="' + esc(couleurInit) + '" style="flex:1" />' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="champ" style="margin-top:8px">' +
            '<label>Description / Notes</label>' +
            '<textarea id="dm-desc" placeholder="Notes personnelles, goûts, personnalité...">' + esc(m.description || '') + '</textarea>' +
          '</div>' +
          '<div class="flex space-between" style="margin-top:16px">' +
            '<button type="button" class="btn btn-danger" id="btn-suppr-membre">🗑️ Supprimer</button>' +
            '<button type="submit" class="btn btn-violet" id="btn-sauvegarder">💾 Enregistrer</button>' +
          '</div>' +
        '</form>' +
      '</div>'
    );

    // Aperçu live
    function majApercu() {
      var nom = $('dm-nom').value;
      var couleur = $('dm-couleur').value;
      $('apercu-avatar').style.background = couleur + '22';
      $('apercu-avatar').style.color = couleur;
      $('apercu-avatar').textContent = nom.charAt(0).toUpperCase() || '?';
      $('apercu-nom').textContent = nom;
      $('apercu-role').textContent = $('dm-role').value;
    }
    $('dm-nom').addEventListener('input', majApercu);
    $('dm-role').addEventListener('input', majApercu);
    $('dm-couleur').addEventListener('input', function(e) {
      $('dm-couleur-txt').value = e.target.value;
      majApercu();
    });
    $('dm-couleur-txt').addEventListener('input', function(e) {
      $('dm-couleur').value = e.target.value;
      majApercu();
    });

    // Enregistrer les modifications
    $('form-detail').addEventListener('submit', async function(e) {
      e.preventDefault();
      var btn = $('btn-sauvegarder');
      btn.disabled = true;
      btn.textContent = 'Enregistrement...';
      try {
        await api.modifierMembre(id, {
          name:        $('dm-nom').value,
          pronouns:    $('dm-pronoms').value || null,
          role:        $('dm-role').value || null,
          color:       $('dm-couleur').value || null,
          description: $('dm-desc').value || null,
        });
        notif('Modifications enregistrées !');
      } catch (err) {
        notif('Erreur lors de la sauvegarde', 'erreur');
      }
      btn.disabled = false;
      btn.innerHTML = '💾 Enregistrer';
    });

    // Supprimer le membre
    $('btn-suppr-membre').addEventListener('click', function() {
      confirmerSuppression(
        'Voulez-vous vraiment supprimer <strong>' + esc(m.name) + '</strong> ? Cette action est irréversible.',
        async function() {
          await api.supprimerMembre(id);
          notif('Membre supprimé');
          aller('membres');
          routeur();
        }
      );
    });

  } catch (e) {
    layout('membres', '<p style="color:var(--erreur)">Membre introuvable.</p>');
  }
}


// ============================================================
// 9. PAGE : JOURNAL
// ============================================================

// État du journal (mois affiché + jour sélectionné)
var jAnnee = new Date().getFullYear();
var jMois  = new Date().getMonth(); // 0 = janvier
var jJour  = new Date().toISOString().split('T')[0];
var jEntreesDuMois = []; // liste des entrées du mois (pour les indicateurs)

async function afficherJournal() {
  layout('journal', '<div class="chargement">Chargement...</div>');
  await chargerJournal();
}

// Charge les entrées du mois et redessine le calendrier + le jour
async function chargerJournal() {
  try {
    var moisStr = jAnnee + '-' + String(jMois + 1).padStart(2, '0');
    jEntreesDuMois = await api.listeJournal(moisStr);
    await renderJournal();
  } catch (e) {
    notif('Erreur de chargement du journal', 'erreur');
  }
}

// Dessine le calendrier + le panneau du jour sélectionné
async function renderJournal() {
  // --- Générer le calendrier ---
  var premierJour = new Date(jAnnee, jMois, 1);
  var dernierJour = new Date(jAnnee, jMois + 1, 0);
  var nbJours = dernierJour.getDate();

  // Décalage : lundi = 0, dimanche = 6
  var decalage = premierJour.getDay() - 1;
  if (decalage < 0) decalage = 6;

  // Dates qui ont une entrée
  var datesAvecEntree = jEntreesDuMois.map(function(e) { return e.date; });

  // En-têtes des jours
  var casesHTML = JOURS.map(function(j) {
    return '<div class="cal-jour-nom">' + j + '</div>';
  }).join('');

  // Cases vides au début du mois
  for (var i = 0; i < decalage; i++) {
    casesHTML += '<div></div>';
  }

  // Cases des jours
  for (var j = 1; j <= nbJours; j++) {
    var dateStr = jAnnee + '-' + String(jMois + 1).padStart(2, '0') + '-' + String(j).padStart(2, '0');
    var classes = 'cal-jour';
    if (dateStr === jJour)               classes += ' selectionne';
    if (datesAvecEntree.includes(dateStr)) classes += ' avec-entree';
    casesHTML += '<button class="' + classes + '" data-date="' + dateStr + '">' + j + '</button>';
  }

  // --- Charger l'entrée du jour sélectionné ---
  var entree = null;
  try { entree = await api.getJour(jJour); } catch (e) { entree = null; }

  var sentiments = (entree && entree.feelings)     || [];
  var rendezvous = (entree && entree.appointments) || [];
  var taches     = (entree && entree.todos)        || [];

  // --- HTML du panneau de jour ---
  var tagsHTML = sentiments.map(function(s, i) {
    return '<span class="tag">' + esc(s) +
      '<button data-action="suppr-sentiment" data-index="' + i + '">✕</button>' +
    '</span>';
  }).join('');

  var rdvsHTML = rendezvous.length === 0
    ? '<li style="color:var(--texte-mute);font-size:13px;font-style:italic">Aucun événement.</li>'
    : rendezvous.map(function(r, i) {
        return '<li class="todo-item">' +
          '<span class="todo-texte">' + esc(r) + '</span>' +
          '<button class="btn-icone" data-action="suppr-rdv" data-index="' + i + '">✕</button>' +
        '</li>';
      }).join('');

  var tachesHTML = taches.length === 0
    ? '<li style="color:var(--texte-mute);font-size:13px;font-style:italic">Aucune tâche.</li>'
    : taches.map(function(t, i) {
        return '<li class="todo-item">' +
          '<button class="todo-check' + (t.done ? ' fait' : '') + '" data-action="toggle-tache" data-index="' + i + '">' + (t.done ? '✓' : '') + '</button>' +
          '<span class="todo-texte' + (t.done ? ' fait' : '') + '">' + esc(t.text) + '</span>' +
          '<button class="btn-icone" data-action="suppr-tache" data-index="' + i + '">✕</button>' +
        '</li>';
      }).join('');

  // --- Rendu complet ---
  layout('journal',
    '<div class="page-entete">' +
      '<div>' +
        '<h1 class="page-titre">Journal</h1>' +
        '<p class="page-sous-titre">Suivez vos journées et votre ressenti.</p>' +
      '</div>' +
    '</div>' +

    '<div class="journal-layout">' +

      // Calendrier
      '<div class="carte">' +
        '<div class="calendrier-entete">' +
          '<button class="btn btn-secondaire" id="btn-prev" style="padding:5px 10px">‹</button>' +
          '<div class="calendrier-titre">' + MOIS[jMois] + ' ' + jAnnee + '</div>' +
          '<button class="btn btn-secondaire" id="btn-next" style="padding:5px 10px">›</button>' +
        '</div>' +
        '<div class="calendrier-grille" id="cal-grille">' + casesHTML + '</div>' +
      '</div>' +

      // Panneau du jour
      '<div class="carte">' +
        '<h3 style="font-weight:600;margin-bottom:12px;text-transform:capitalize">' +
          formatDate(jJour) +
        '</h3>' +
        '<div class="separateur"></div>' +

        // Sentiments
        '<div class="mb-16">' +
          '<div class="gras mb-8">😌 Ressenti du jour</div>' +
          '<div id="zone-sentiments" class="flex flex-wrap gap-8 mb-8">' + tagsHTML + '</div>' +
          '<div class="champ-ligne">' +
            '<input type="text" class="inp-inline" id="inp-sentiment" placeholder="Comment vous sentez-vous ?" />' +
            '<button class="btn btn-secondaire" id="btn-add-sentiment">+</button>' +
          '</div>' +
        '</div>' +

        // Rendez-vous
        '<div class="mb-16">' +
          '<div class="gras mb-8">📌 Rendez-vous / Événements</div>' +
          '<ul class="todo-liste" id="zone-rdvs">' + rdvsHTML + '</ul>' +
          '<div class="champ-ligne">' +
            '<input type="text" class="inp-inline" id="inp-rdv" placeholder="Ajouter un événement..." />' +
            '<button class="btn btn-secondaire" id="btn-add-rdv">+</button>' +
          '</div>' +
        '</div>' +

        // Tâches
        '<div>' +
          '<div class="gras mb-8">✅ Tâches</div>' +
          '<ul class="todo-liste" id="zone-taches">' + tachesHTML + '</ul>' +
          '<div class="champ-ligne">' +
            '<input type="text" class="inp-inline" id="inp-tache" placeholder="Ajouter une tâche..." />' +
            '<button class="btn btn-secondaire" id="btn-add-tache">+</button>' +
          '</div>' +
        '</div>' +

      '</div>' + // fin panneau jour
    '</div>'   // fin journal-layout
  );

  // Navigation mois précédent / suivant
  $('btn-prev').addEventListener('click', async function() {
    jMois--;
    if (jMois < 0) { jMois = 11; jAnnee--; }
    await chargerJournal();
  });
  $('btn-next').addEventListener('click', async function() {
    jMois++;
    if (jMois > 11) { jMois = 0; jAnnee++; }
    await chargerJournal();
  });

  // Clic sur un jour du calendrier
  $('cal-grille').addEventListener('click', async function(e) {
    var btn = e.target.closest('.cal-jour');
    if (!btn) return;
    jJour = btn.dataset.date;
    await renderJournal();
  });

  // --- Fonctions d'ajout ---

  // Helper : récupère l'entrée actuelle (ou un objet vide)
  async function getEntree() {
    try { return await api.getJour(jJour); } catch (e) { return {}; }
  }

  // Helper : sauvegarde l'entrée et redessine
  async function sauvegarder(s, r, t) {
    await api.sauvegarderJour(jJour, s, r, t);
    await renderJournal();
  }

  // Ajouter un sentiment
  async function ajouterSentiment() {
    var val = $('inp-sentiment').value.trim();
    if (!val) return;
    var e = await getEntree();
    await sauvegarder(
      (e.feelings || []).concat([val]),
      e.appointments || [],
      e.todos || []
    );
  }

  // Ajouter un rendez-vous
  async function ajouterRdv() {
    var val = $('inp-rdv').value.trim();
    if (!val) return;
    var e = await getEntree();
    await sauvegarder(
      e.feelings || [],
      (e.appointments || []).concat([val]),
      e.todos || []
    );
  }

  // Ajouter une tâche
  async function ajouterTache() {
    var val = $('inp-tache').value.trim();
    if (!val) return;
    var e = await getEntree();
    await sauvegarder(
      e.feelings || [],
      e.appointments || [],
      (e.todos || []).concat([{ text: val, done: false }])
    );
  }

  $('btn-add-sentiment').addEventListener('click', ajouterSentiment);
  $('btn-add-rdv').addEventListener('click', ajouterRdv);
  $('btn-add-tache').addEventListener('click', ajouterTache);

  $('inp-sentiment').addEventListener('keydown', function(e) { if (e.key === 'Enter') { e.preventDefault(); ajouterSentiment(); } });
  $('inp-rdv').addEventListener('keydown', function(e)       { if (e.key === 'Enter') { e.preventDefault(); ajouterRdv(); } });
  $('inp-tache').addEventListener('keydown', function(e)     { if (e.key === 'Enter') { e.preventDefault(); ajouterTache(); } });

  // Délégation des événements pour supprimer / cocher
  document.querySelector('.journal-layout').addEventListener('click', async function(ev) {
    var btn = ev.target.closest('[data-action]');
    if (!btn) return;
    var action = btn.dataset.action;
    var index  = Number(btn.dataset.index);
    var e = await getEntree();
    var s = e.feelings     ? e.feelings.slice()     : [];
    var r = e.appointments ? e.appointments.slice() : [];
    var t = e.todos        ? e.todos.slice()        : [];

    if (action === 'suppr-sentiment') {
      s.splice(index, 1);
      await sauvegarder(s, r, t);
    } else if (action === 'suppr-rdv') {
      r.splice(index, 1);
      await sauvegarder(s, r, t);
    } else if (action === 'suppr-tache') {
      t.splice(index, 1);
      await sauvegarder(s, r, t);
    } else if (action === 'toggle-tache') {
      t[index] = { text: t[index].text, done: !t[index].done };
      await sauvegarder(s, r, t);
    }
  });
}


// ============================================================
// 10. PAGE : AMIS
// ============================================================

var donneesAmis = []; // cache local

async function afficherAmis() {
  layout('amis', '<div class="chargement">Chargement...</div>');
  try {
    donneesAmis = await api.listeAmis();
    renderAmis();
  } catch (e) {
    layout('amis', '<p style="color:var(--erreur)">Erreur de chargement.</p>');
  }
}

function renderAmis() {
  var cartes = '';
  if (donneesAmis.length === 0) {
    cartes =
      '<div class="vide">' +
        '<div class="vide-icone">💜</div>' +
        '<h3>Aucun ami ajouté</h3>' +
        '<p>Gardez une trace des personnes extérieures qui comptent pour vous.</p>' +
      '</div>';
  } else {
    cartes = '<div class="grille grille-2">' +
      donneesAmis.map(function(a) {
        return '<div class="ami-carte" data-id="' + a.id + '">' +
          '<div class="flex space-between flex-centre" style="margin-bottom:8px">' +
            '<div style="font-size:17px;font-weight:600">' + esc(a.name) + '</div>' +
            '<div class="flex gap-8">' +
              '<button class="btn-icone" data-action="modifier-ami">✏️</button>' +
              '<button class="btn-icone" data-action="supprimer-ami">🗑️</button>' +
            '</div>' +
          '</div>' +
          (a.description
            ? '<p style="font-size:13px;color:var(--texte-mute)">' + esc(a.description) + '</p>'
            : '<p style="font-size:13px;color:var(--texte-mute);font-style:italic">Aucune description</p>'
          ) +
        '</div>';
      }).join('') +
    '</div>';
  }

  layout('amis',
    '<div class="page-entete">' +
      '<div>' +
        '<h1 class="page-titre">Amis</h1>' +
        '<p class="page-sous-titre">Personnes de confiance en dehors du système.</p>' +
      '</div>' +
      '<button class="btn btn-secondaire" id="btn-ajouter-ami">+ Ajouter</button>' +
    '</div>' +
    cartes
  );

  $('btn-ajouter-ami').addEventListener('click', function() { ouvrirFormAmi(null); });

  // Délégation : modifier ou supprimer
  var zone = document.querySelector('.contenu');
  zone.addEventListener('click', function(e) {
    var btn = e.target.closest('[data-action]');
    if (!btn) return;
    var carte = btn.closest('[data-id]');
    var id = Number(carte.dataset.id);
    var ami = donneesAmis.find(function(a) { return a.id === id; });
    if (!ami) return;

    if (btn.dataset.action === 'modifier-ami') {
      ouvrirFormAmi(ami);
    } else if (btn.dataset.action === 'supprimer-ami') {
      confirmerSuppression(
        'Supprimer <strong>' + esc(ami.name) + '</strong> de votre liste d\'amis ?',
        async function() {
          await api.supprimerAmi(id);
          notif('Ami supprimé');
          donneesAmis = await api.listeAmis();
          renderAmis();
        }
      );
    }
  });
}

// Ouvre le formulaire d'ajout ou de modification d'un ami
function ouvrirFormAmi(ami) {
  var estEdition = ami !== null;
  var modal = $('modal');
  modal.innerHTML =
    '<div class="modal-boite">' +
      '<h3 class="modal-titre">' + (estEdition ? 'Modifier l\'ami' : 'Nouvel ami') + '</h3>' +
      '<form id="form-ami">' +
        '<div class="champ">' +
          '<label>Nom / Surnom *</label>' +
          '<input type="text" id="ami-nom" value="' + esc(ami ? ami.name : '') + '" placeholder="Nom" required />' +
        '</div>' +
        '<div class="champ">' +
          '<label>Notes (optionnel)</label>' +
          '<textarea id="ami-desc" placeholder="Ce qu\'ils savent, relation...">' + esc(ami ? ami.description || '' : '') + '</textarea>' +
        '</div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn-secondaire" id="btn-annuler-ami">Annuler</button>' +
          '<button type="submit" class="btn btn-violet">' + (estEdition ? 'Enregistrer' : 'Ajouter') + '</button>' +
        '</div>' +
      '</form>' +
    '</div>';
  modal.className = 'modal-fond ouvert';

  $('btn-annuler-ami').onclick = fermerModal;
  modal.addEventListener('click', function(e) { if (e.target === modal) fermerModal(); });

  $('form-ami').addEventListener('submit', async function(e) {
    e.preventDefault();
    var donnees = { name: $('ami-nom').value, description: $('ami-desc').value || null };
    try {
      if (estEdition) await api.modifierAmi(ami.id, donnees);
      else            await api.creerAmi(donnees);
      fermerModal();
      notif(estEdition ? 'Ami modifié !' : 'Ami ajouté !');
      donneesAmis = await api.listeAmis();
      renderAmis();
    } catch (err) {
      notif('Erreur', 'erreur');
    }
  });
}


// ============================================================
// 11. PAGE : DOSSIERS
// ============================================================

var donneesDossiers = [];

async function afficherDossiers() {
  layout('dossiers', '<div class="chargement">Chargement...</div>');
  try {
    donneesDossiers = await api.listeDossiers();
    renderDossiers();
  } catch (e) {
    layout('dossiers', '<p style="color:var(--erreur)">Erreur de chargement.</p>');
  }
}

function renderDossiers() {
  var cartes = '';
  if (donneesDossiers.length === 0) {
    cartes =
      '<div class="vide">' +
        '<div class="vide-icone">📁</div>' +
        '<h3>Aucun dossier</h3>' +
        '<p>Créez des dossiers pour grouper vos membres par catégorie.</p>' +
      '</div>';
  } else {
    cartes = '<div class="grille grille-3">' +
      donneesDossiers.map(function(d) {
        var couleur = d.color || 'var(--primaire)';
        var bg = d.color ? d.color + '22' : 'var(--primaire-pale)';
        return '<div class="dossier-carte" data-id="' + d.id + '">' +
          '<div class="dossier-icone" style="background:' + bg + '">' +
            '<span style="color:' + couleur + '">📁</span>' +
          '</div>' +
          '<div style="flex:1;font-weight:600">' + esc(d.name) + '</div>' +
          '<div class="flex gap-8">' +
            '<button class="btn-icone" data-action="modifier-dossier">✏️</button>' +
            '<button class="btn-icone" data-action="supprimer-dossier">🗑️</button>' +
          '</div>' +
        '</div>';
      }).join('') +
    '</div>';
  }

  layout('dossiers',
    '<div class="page-entete">' +
      '<div>' +
        '<h1 class="page-titre">Dossiers</h1>' +
        '<p class="page-sous-titre">Organisez vos membres et vos notes.</p>' +
      '</div>' +
      '<button class="btn btn-secondaire" id="btn-ajouter-dossier">+ Nouveau</button>' +
    '</div>' +
    cartes
  );

  $('btn-ajouter-dossier').addEventListener('click', function() { ouvrirFormDossier(null); });

  document.querySelector('.contenu').addEventListener('click', function(e) {
    var btn = e.target.closest('[data-action]');
    if (!btn) return;
    var carte = btn.closest('[data-id]');
    var id = Number(carte.dataset.id);
    var dossier = donneesDossiers.find(function(d) { return d.id === id; });
    if (!dossier) return;

    if (btn.dataset.action === 'modifier-dossier') {
      ouvrirFormDossier(dossier);
    } else if (btn.dataset.action === 'supprimer-dossier') {
      confirmerSuppression(
        'Supprimer le dossier <strong>' + esc(dossier.name) + '</strong> ?',
        async function() {
          await api.supprimerDossier(id);
          notif('Dossier supprimé');
          donneesDossiers = await api.listeDossiers();
          renderDossiers();
        }
      );
    }
  });
}

function ouvrirFormDossier(dossier) {
  var estEdition = dossier !== null;
  var couleurInit = (dossier && dossier.color) || '#9b87f5';
  var modal = $('modal');
  modal.innerHTML =
    '<div class="modal-boite">' +
      '<h3 class="modal-titre">' + (estEdition ? 'Modifier le dossier' : 'Nouveau dossier') + '</h3>' +
      '<form id="form-dossier">' +
        '<div class="champ">' +
          '<label>Nom *</label>' +
          '<input type="text" id="dos-nom" value="' + esc(dossier ? dossier.name : '') + '" placeholder="Nom du dossier" required />' +
        '</div>' +
        '<div class="champ">' +
          '<label>Couleur</label>' +
          '<div class="champ-ligne">' +
            '<input type="color" class="champ-couleur" id="dos-couleur" value="' + esc(couleurInit) + '" />' +
            '<input type="text" id="dos-couleur-txt" value="' + esc(couleurInit) + '" style="flex:1" />' +
          '</div>' +
        '</div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn-secondaire" id="btn-annuler-dos">Annuler</button>' +
          '<button type="submit" class="btn btn-violet">' + (estEdition ? 'Enregistrer' : 'Créer') + '</button>' +
        '</div>' +
      '</form>' +
    '</div>';
  modal.className = 'modal-fond ouvert';

  $('dos-couleur').addEventListener('input', function(e) { $('dos-couleur-txt').value = e.target.value; });
  $('dos-couleur-txt').addEventListener('input', function(e) { $('dos-couleur').value = e.target.value; });
  $('btn-annuler-dos').onclick = fermerModal;
  modal.addEventListener('click', function(e) { if (e.target === modal) fermerModal(); });

  $('form-dossier').addEventListener('submit', async function(e) {
    e.preventDefault();
    var donnees = { name: $('dos-nom').value, color: $('dos-couleur').value };
    try {
      if (estEdition) await api.modifierDossier(dossier.id, donnees);
      else            await api.creerDossier(donnees);
      fermerModal();
      notif(estEdition ? 'Dossier modifié !' : 'Dossier créé !');
      donneesDossiers = await api.listeDossiers();
      renderDossiers();
    } catch (err) {
      notif('Erreur', 'erreur');
    }
  });
}


// ============================================================
// 12. PAGE : CHAMPS PERSONNALISÉS
// ============================================================

var donneesChamps = [];

async function afficherChamps() {
  layout('champs', '<div class="chargement">Chargement...</div>');
  try {
    donneesChamps = await api.listeChamps();
    renderChamps();
  } catch (e) {
    layout('champs', '<p style="color:var(--erreur)">Erreur de chargement.</p>');
  }
}

// Noms lisibles des types de champ
var NOMS_TYPES = { text: 'Texte libre', number: 'Nombre', boolean: 'Oui / Non', select: 'Liste de choix' };

function renderChamps() {
  var cartes = '';
  if (donneesChamps.length === 0) {
    cartes =
      '<div class="vide">' +
        '<div class="vide-icone">✏️</div>' +
        '<h3>Aucun champ personnalisé</h3>' +
        '<p>Créez des champs pour ajouter des informations aux fiches de membres.</p>' +
      '</div>';
  } else {
    cartes = '<div class="grille grille-3">' +
      donneesChamps.map(function(c) {
        var options = '';
        if (c.fieldType === 'select' && c.options) {
          try {
            options = '<div style="font-size:12px;color:var(--texte-mute);margin-top:6px">Options: ' +
                      esc(JSON.parse(c.options).join(', ')) + '</div>';
          } catch (e) {}
        }
        return '<div class="carte" data-id="' + c.id + '">' +
          '<div style="font-size:16px;font-weight:600;margin-bottom:4px">' + esc(c.name) + '</div>' +
          '<span class="type-badge">' + (NOMS_TYPES[c.fieldType] || c.fieldType) + '</span>' +
          options +
          '<div class="flex gap-8" style="margin-top:12px">' +
            '<button class="btn-icone" data-action="modifier-champ">✏️</button>' +
            '<button class="btn-icone" data-action="supprimer-champ">🗑️</button>' +
          '</div>' +
        '</div>';
      }).join('') +
    '</div>';
  }

  layout('champs',
    '<div class="page-entete">' +
      '<div>' +
        '<h1 class="page-titre">Champs personnalisés</h1>' +
        '<p class="page-sous-titre">Informations supplémentaires sur les fiches de membres.</p>' +
      '</div>' +
      '<button class="btn btn-secondaire" id="btn-ajouter-champ">+ Créer</button>' +
    '</div>' +
    cartes
  );

  $('btn-ajouter-champ').addEventListener('click', function() { ouvrirFormChamp(null); });

  document.querySelector('.contenu').addEventListener('click', function(e) {
    var btn = e.target.closest('[data-action]');
    if (!btn) return;
    var carte = btn.closest('[data-id]');
    var id = Number(carte.dataset.id);
    var champ = donneesChamps.find(function(c) { return c.id === id; });
    if (!champ) return;

    if (btn.dataset.action === 'modifier-champ') {
      ouvrirFormChamp(champ);
    } else if (btn.dataset.action === 'supprimer-champ') {
      confirmerSuppression(
        'Supprimer le champ <strong>' + esc(champ.name) + '</strong> ? Les données seront perdues.',
        async function() {
          await api.supprimerChamp(id);
          notif('Champ supprimé');
          donneesChamps = await api.listeChamps();
          renderChamps();
        }
      );
    }
  });
}

function ouvrirFormChamp(champ) {
  var estEdition = champ !== null;
  var typeInit = (champ && champ.fieldType) || 'text';
  var optionsInit = '';
  if (champ && champ.options) {
    try { optionsInit = JSON.parse(champ.options).join(', '); } catch (e) {}
  }

  var modal = $('modal');
  modal.innerHTML =
    '<div class="modal-boite">' +
      '<h3 class="modal-titre">' + (estEdition ? 'Modifier le champ' : 'Nouveau champ personnalisé') + '</h3>' +
      '<form id="form-champ">' +
        '<div class="champ">' +
          '<label>Nom du champ *</label>' +
          '<input type="text" id="ch-nom" value="' + esc(champ ? champ.name : '') + '" placeholder="ex: Âge, Origine, Trigger positif..." required />' +
        '</div>' +
        '<div class="champ">' +
          '<label>Type de donnée' + (estEdition ? ' <small style="color:var(--texte-mute)">(non modifiable)</small>' : '') + '</label>' +
          '<select id="ch-type"' + (estEdition ? ' disabled' : '') + '>' +
            '<option value="text"   ' + (typeInit === 'text'    ? 'selected' : '') + '>Texte libre</option>' +
            '<option value="number" ' + (typeInit === 'number'  ? 'selected' : '') + '>Nombre</option>' +
            '<option value="boolean"' + (typeInit === 'boolean' ? 'selected' : '') + '>Oui / Non</option>' +
            '<option value="select" ' + (typeInit === 'select'  ? 'selected' : '') + '>Liste de choix</option>' +
          '</select>' +
        '</div>' +
        '<div class="champ" id="zone-options" style="' + (typeInit === 'select' ? '' : 'display:none') + '">' +
          '<label>Options <small style="color:var(--texte-mute)">(séparées par des virgules)</small></label>' +
          '<input type="text" id="ch-options" value="' + esc(optionsInit) + '" placeholder="Option 1, Option 2, Option 3" />' +
        '</div>' +
        '<div class="modal-actions">' +
          '<button type="button" class="btn btn-secondaire" id="btn-annuler-ch">Annuler</button>' +
          '<button type="submit" class="btn btn-violet">' + (estEdition ? 'Enregistrer' : 'Créer') + '</button>' +
        '</div>' +
      '</form>' +
    '</div>';
  modal.className = 'modal-fond ouvert';

  $('btn-annuler-ch').onclick = fermerModal;
  modal.addEventListener('click', function(e) { if (e.target === modal) fermerModal(); });

  // Afficher/masquer le champ options selon le type sélectionné
  if (!estEdition) {
    $('ch-type').addEventListener('change', function(e) {
      $('zone-options').style.display = e.target.value === 'select' ? '' : 'none';
    });
  }

  $('form-champ').addEventListener('submit', async function(e) {
    e.preventDefault();
    var type = $('ch-type').value;
    var optionsJSON = null;
    if (type === 'select') {
      var opts = $('ch-options').value.split(',').map(function(s) { return s.trim(); }).filter(Boolean);
      optionsJSON = JSON.stringify(opts);
    }
    try {
      var donnees = { name: $('ch-nom').value, fieldType: type, options: optionsJSON };
      if (estEdition) await api.modifierChamp(champ.id, donnees);
      else            await api.creerChamp(donnees);
      fermerModal();
      notif(estEdition ? 'Champ modifié !' : 'Champ créé !');
      donneesChamps = await api.listeChamps();
      renderChamps();
    } catch (err) {
      notif('Erreur', 'erreur');
    }
  });
}


// ============================================================
// 13. PAGE : PARAMÈTRES
// ============================================================

async function afficherParametres() {
  layout('parametres',
    '<div style="max-width:580px">' +
      '<h1 class="page-titre" style="margin-bottom:24px">Paramètres ⚙️</h1>' +

      '<div class="carte">' +
        '<h2 class="carte-titre">Profil</h2>' +
        '<div class="separateur"></div>' +
        '<div class="champ">' +
          '<label>Nom du système</label>' +
          '<input type="text" value="' + esc(utilisateur && utilisateur.systemName || '') + '" disabled style="opacity:0.6" />' +
          '<small style="color:var(--texte-mute);font-size:12px;margin-top:4px;display:block">La modification sera disponible prochainement.</small>' +
        '</div>' +
        '<div class="champ">' +
          '<label>Nom d\'utilisateur</label>' +
          '<input type="text" value="' + esc(utilisateur && utilisateur.username || '') + '" disabled style="opacity:0.6" />' +
        '</div>' +
        '<div class="champ">' +
          '<label>Email</label>' +
          '<input type="email" value="' + esc(utilisateur && utilisateur.email || '') + '" disabled style="opacity:0.6" />' +
        '</div>' +
      '</div>' +

      '<div class="carte" style="margin-top:16px">' +
        '<h2 class="carte-titre">À venir</h2>' +
        '<p style="font-size:14px;color:var(--texte-mute);margin-top:8px">Thèmes, exportation de données, paramètres de confidentialité...</p>' +
      '</div>' +
    '</div>'
  );
}
