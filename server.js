const express = require('express');
const app = express();
const db = require('./db');
const path = require('path');


app.use(express.json());
app.use(express.static('public'));

//  OBTENIR TOUS LES UTILISATEURS
app.get('/users', (req, res) => {
  db.all('SELECT * FROM users', (err, rows) => {
    if (err) return res.status(500).send(err.message);
    res.json(rows);
  });
});

// OBTENIR USER PAR SPORT
app.get('/users/:sport', (req, res) => {
  const sport = req.params.sport.trim();
  console.log(" Recherche pour sport:", `"${sport}"`);
  db.all('SELECT * FROM users WHERE sport = ?', [sport], (err, rows) => {
    if (err) return res.status(500).send(err.message);
    res.json(rows);
  });
});

//  AJOUTER USER
app.post('/add', (req, res) => {
  const { nom, date_naissance, sport, date_debut, assurance, telephone, dernier_paiement, prix } = req.body;

  const date_paiement = dernier_paiement || date_debut;

  db.run(
    'INSERT INTO users (nom, date_naissance, sport, date_debut, assurance, telephone, dernier_paiement, prix) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [nom, date_naissance, sport, date_debut, assurance, telephone, date_paiement, prix],
    err => {
      if (err) return res.status(500).send(err.message);
      res.sendStatus(200);
    }
  );
});

//  SUPPRIMER USER
app.delete('/supprimer', (req, res) => {
  const { id } = req.body;
  db.run('DELETE FROM users WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).send(err.message);
    res.sendStatus(200);
  });
});

// POUR LA MISE A JOURS DE LA PAIMENT
app.put('/users/payer/:id', (req, res) => {
  const id = req.params.id;
  const { date_paiement } = req.body;

  db.run('UPDATE users SET dernier_paiement = ? WHERE id = ?', [date_paiement, id], function(err) {
    if (err) {
      console.error(err.message);
      res.status(500).send("Erreur lors de la mise à jour");
    } else {
      res.status(200).send("Paiement mis à jour");
    }
  });
});


app.get('/sports', (req, res) => {

  db.all("SELECT DISTINCT sport FROM users", [], (err, sports) => {
    if (err) return res.status(500).send(err.message);

    let result = [];
    let count = sports.length;

    if (count === 0) return res.json([]);

    sports.forEach(s => {
     
      db.get(
        "SELECT * FROM users WHERE sport = ? LIMIT 1",
        [s.sport],
        (err2, member) => {
          result.push({
            sport: s.sport,
            member: member || null
          });

          count--;
          if (count === 0) {
            res.json(result);
          }
        }
      );
    });
  });
});
// obtenir UN MENBRE DU TABLEAU
app.get('/one-member/:sport', (req, res) => {
  const sport = req.params.sport;

  db.get(
    "SELECT * FROM users WHERE sport = ? LIMIT 1",
    [sport],
    (err, row) => {
      if (err) return res.status(500).send(err.message);
      res.json(row || null);
    }
  );
});


const PORT = 3000;
app.listen(PORT, () => {
  console.log(` Server running at http://localhost:${PORT}`);
});
