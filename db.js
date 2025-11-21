const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./db.sqlite');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL,
    date_naissance TEXT NOT NULL,
    sport TEXT NOT NULL,
    date_debut TEXT NOT NULL,
    assurance INTEGER NOT NULL,
    telephone TEXT NOT NULL
  )`);

  
  db.all(`PRAGMA table_info(users)`, (err, columns) => {
    if (err) {
      console.error("Erreur de structure:", err);
      return;
    }

    const colNames = columns.map(col => col.name);

    if (!colNames.includes('dernier_paiement')) {
      db.run(`ALTER TABLE users ADD COLUMN dernier_paiement TEXT`, (err) => {
        if (err) console.error("Erreur ajout colonne 'dernier_paiement':", err);
        else console.log(" Colonne 'dernier_paiement' ajoutée !");
      });
    } else {
      console.log(" La colonne 'dernier_paiement' existe déjà.");
    }

   
    if (!colNames.includes('prix')) {
      db.run(`ALTER TABLE users ADD COLUMN prix INTEGER`, (err) => {
        if (err) console.error("Erreur ajout colonne 'prix':", err);
        else console.log(" Colonne 'prix' ajoutée !");
      });
    } else {
      console.log(" La colonne 'prix' existe déjà.");
    }
  });
});

module.exports = db;
