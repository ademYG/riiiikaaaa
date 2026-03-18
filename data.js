// ============================================
// TalentFlow — Mock Data
// ============================================

const MOCK_USERS = [
  { id: 1, name: 'Admin Système', email: 'admin@talentflow.dz', password: 'admin123', role: 'admin', initials: 'AS' },
  { id: 2, name: 'Fatima Zerrouki', email: 'rh@talentflow.dz', password: 'rh123', role: 'rh', initials: 'FZ' },
  { id: 3, name: 'Mohamed Benali', email: 'directeur@talentflow.dz', password: 'dir123', role: 'directeur', initials: 'MB' },
  { id: 4, name: 'Amira Khelif', email: 'candidat@talentflow.dz', password: 'cand123', role: 'candidat', initials: 'AK' },
];

const MOCK_OFFRES = [
  {
    id: 1, titre: 'Ingénieur Développeur Full-Stack', departement: 'Direction Informatique',
    localisation: 'Alger', type: 'CDI', niveau: 'Bac+5', salaire: '80 000 - 120 000 DA',
    datePublication: '2025-01-05', dateCloture: '2025-02-28',
    description: 'Nous recherchons un développeur Full-Stack expérimenté pour rejoindre notre équipe tech. Vous travaillerez sur des projets d\'envergure nationale.',
    competences: ['React', 'Node.js', 'PostgreSQL', 'Docker'],
    urgent: true, candidatures: 24, postes: 2, statut: 'active',
    emoji: '💻'
  },
  {
    id: 2, titre: 'Responsable Marketing Digital', departement: 'Direction Marketing',
    localisation: 'Oran', type: 'CDI', niveau: 'Bac+4', salaire: '70 000 - 95 000 DA',
    datePublication: '2025-01-08', dateCloture: '2025-03-15',
    description: 'Pilotez la stratégie marketing digital de l\'entreprise. Gérez les campagnes réseaux sociaux et l\'acquisition client en ligne.',
    competences: ['SEO/SEM', 'Google Ads', 'Analytics', 'Content'],
    urgent: false, candidatures: 18, postes: 1, statut: 'active',
    emoji: '📱'
  },
  {
    id: 3, titre: 'Comptable Senior', departement: 'Direction Financière',
    localisation: 'Constantine', type: 'CDD', niveau: 'Bac+3', salaire: '60 000 - 80 000 DA',
    datePublication: '2025-01-10', dateCloture: '2025-02-20',
    description: 'Gestion complète de la comptabilité analytique et générale. Préparation des bilans et rapports financiers mensuels.',
    competences: ['Comptabilité', 'Excel', 'Ciel Compta', 'Fiscalité'],
    urgent: true, candidatures: 11, postes: 1, statut: 'active',
    emoji: '📊'
  },
  {
    id: 4, titre: 'Chef de Projet SI', departement: 'Direction Systèmes',
    localisation: 'Alger', type: 'CDI', niveau: 'Bac+5', salaire: '100 000 - 140 000 DA',
    datePublication: '2025-01-12', dateCloture: '2025-03-30',
    description: 'Pilotez les projets de transformation digitale. Coordonnez les équipes tech et métiers pour la livraison de solutions innovantes.',
    competences: ['AGILE', 'PMP', 'MS Project', 'SAP'],
    urgent: false, candidatures: 9, postes: 1, statut: 'active',
    emoji: '🗂️'
  },
  {
    id: 5, titre: 'Ingénieur Réseau & Sécurité', departement: 'Direction Informatique',
    localisation: 'Annaba', type: 'CDI', niveau: 'Bac+5', salaire: '90 000 - 115 000 DA',
    datePublication: '2025-01-15', dateCloture: '2025-03-10',
    description: 'Administration et sécurisation du réseau d\'entreprise. Mise en place de politiques de cybersécurité et gestion des incidents.',
    competences: ['Cisco', 'Firewall', 'VPN', 'SIEM'],
    urgent: false, candidatures: 7, postes: 2, statut: 'active',
    emoji: '🔐'
  },
  {
    id: 6, titre: 'Chargé(e) RH & Formation', departement: 'Direction RH',
    localisation: 'Alger', type: 'CDI', niveau: 'Bac+4', salaire: '65 000 - 85 000 DA',
    datePublication: '2025-01-18', dateCloture: '2025-03-05',
    description: 'Gestion du plan de formation, des recrutements et des relations sociales. Administration du personnel et développement RH.',
    competences: ['SIRH', 'Formation', 'Droit du travail', 'Paie'],
    urgent: false, candidatures: 15, postes: 1, statut: 'active',
    emoji: '👥'
  },
];

const MOCK_CANDIDATURES = [
  {
    id: 1, candidatId: 4, offre: 'Ingénieur Développeur Full-Stack',
    statut: 'entretien', dateDepot: '2025-01-14',
    timeline: [
      { etape: 'Candidature déposée', date: '14 Jan 2025', done: true },
      { etape: 'Présélection CV', date: '16 Jan 2025', done: true },
      { etape: 'Test technique', date: '20 Jan 2025', done: true },
      { etape: 'Entretien RH', date: '25 Jan 2025', done: false, active: true },
      { etape: 'Décision finale', date: 'En attente', done: false },
    ]
  },
  {
    id: 2, candidatId: 4, offre: 'Chef de Projet SI',
    statut: 'soumise', dateDepot: '2025-01-18',
    timeline: [
      { etape: 'Candidature déposée', date: '18 Jan 2025', done: true },
      { etape: 'Présélection CV', date: 'En cours...', done: false, active: true },
      { etape: 'Test technique', date: 'En attente', done: false },
      { etape: 'Entretien RH', date: 'En attente', done: false },
      { etape: 'Décision finale', date: 'En attente', done: false },
    ]
  },
];

const MOCK_CONVOCATIONS = [
  {
    id: 1, candidat: 'Amira Khelif', poste: 'Ingénieur Développeur Full-Stack',
    date: '25 Janvier 2025', heure: '10h00', lieu: 'Siège Social — Salle B, 3ème étage',
    type: 'Entretien RH', intervenant: 'Fatima Zerrouki'
  }
];

const MOCK_NOTIFICATIONS = [
  { id: 1, type: 'success', titre: 'Candidature acceptée !', desc: 'Votre CV pour le poste Full-Stack a été présélectionné.', temps: 'Il y a 2 heures', lu: false },
  { id: 2, type: 'info', titre: 'Convocation entretien', desc: 'Vous êtes convoqué le 25 Jan à 10h00 pour l\'entretien RH.', temps: 'Il y a 5 heures', lu: false },
  { id: 3, type: 'warning', titre: 'Profil incomplet', desc: 'Complétez votre profil pour augmenter vos chances.', temps: 'Hier', lu: true },
  { id: 4, type: 'info', titre: 'Nouvelle offre disponible', desc: 'Un nouveau poste correspond à votre profil.', temps: 'Il y a 2 jours', lu: true },
];

const MOCK_CANDIDATS_LIST = [
  { id: 10, nom: 'Amira Khelif', email: 'akhelif@email.com', poste: 'Ing. Full-Stack', statut: 'entretien', date: '14 Jan 2025' },
  { id: 11, nom: 'Riad Bensalem', email: 'rbensalem@email.com', poste: 'Marketing Digital', statut: 'soumise', date: '15 Jan 2025' },
  { id: 12, nom: 'Nadia Tahar', email: 'ntahar@email.com', poste: 'Comptable Senior', statut: 'acceptee', date: '11 Jan 2025' },
  { id: 13, nom: 'Karim Ouali', email: 'kouali@email.com', poste: 'Chef Projet SI', statut: 'refusee', date: '13 Jan 2025' },
  { id: 14, nom: 'Sonia Mekki', email: 'smekki@email.com', poste: 'Ing. Réseau', statut: 'soumise', date: '16 Jan 2025' },
  { id: 15, nom: 'Bilal Hamdi', email: 'bhamdi@email.com', poste: 'Chargé RH', statut: 'entretien', date: '18 Jan 2025' },
];

const MOCK_RH_LIST = [
  { id: 20, nom: 'Fatima Zerrouki', email: 'fzerrouki@talentflow.dz', unite: 'DRH Alger', statut: 'actif' },
  { id: 21, nom: 'Omar Rahmani', email: 'orahmani@talentflow.dz', unite: 'DRH Oran', statut: 'actif' },
  { id: 22, nom: 'Leila Mansouri', email: 'lmansouri@talentflow.dz', unite: 'DRH Constantine', statut: 'inactif' },
];

const ROLE_LABELS = {
  admin: 'Administrateur',
  rh: 'Responsable RH',
  directeur: 'Directeur d\'Unité',
  candidat: 'Candidat',
  visiteur: 'Visiteur',
};

const STATUT_LABELS = {
  soumise: 'Soumise',
  entretien: 'En entretien',
  acceptee: 'Acceptée',
  refusee: 'Refusée',
};

const STATUT_BADGES = {
  soumise: 'badge-neutral',
  entretien: 'badge-warning',
  acceptee: 'badge-success',
  refusee: 'badge-danger',
};
