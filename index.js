const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});


app.get('/produits', async (req, res) => {
  try {
    const result = await pool.query('SELECT *, (prix * quantite) AS montant FROM Produit ORDER BY numProduit');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.post('/produits', async (req, res) => {
  const { design, prix, quantite } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO Produit (design, prix, quantite) VALUES ($1, $2, $3) RETURNING *',
      [design, prix, quantite]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.put('/produits/:id', async (req, res) => {
  const { id } = req.params;
  const { design, prix, quantite } = req.body;
  try {
    const result = await pool.query(
      'UPDATE Produit SET design=$1, prix=$2, quantite=$3 WHERE numProduit=$4 RETURNING *',
      [design, prix, quantite, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.delete('/produits/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM Produit WHERE numProduit=$1', [id]);
    res.json({ message: 'Produit supprimé avec succès' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Serveur E-Tsena démarré sur le port ${PORT}`));