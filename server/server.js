import express from 'express';
       import cors from 'cors';
       import { Pool } from 'pg';
       import dotenv from 'dotenv';

       dotenv.config();

       const app = express();
       const PORT = 8080;

       // PostgreSQL client
       const pool = new Pool({
        host: process.env.PGHOST,
        port: process.env.PGPORT,
        database: process.env.PGDATABASE,
        user: process.env.PGUSER,
        password: process.env.PGPASSWORD
       });

       app.use(cors());
       app.use(express.json());

       // Get route: Fetch all properties
       app.get('/properties', async (req, res) => {
        try {
            const result = await pool.query('SELECT id, property_name, location, number_of_beds FROM properties');
            res.json(result.rows);
        }   catch (error) {
            console.error('Error fetching properties:',error);
            res.status(500).json({ error: 'Internal server error'});
        }
       });

       // Get route: Fetch all reviews with linked data
       app.get('/reviews', async (req, res) => {
        try {
            const result = await pool.query(`
                SELECT r.*, p.property_name, g.name, g.surname
                FROM reviews r
                JOIN properties p ON r.property_id = p.id
                JOIN guests g ON r.created by = g.id
                ORDER BY r.created_at DESC
                `);
                res.json(result.rows);
            } catch (error) {
                console.error('Error fetching reviews:', error);
                res.status(500).json({ error: 'Internal server error' });
            }
       });

       // POST route: Add a review
       app.post('/reviews', async (req, res) => {
         const { stay_date, guest_name, property_id, stars, review_text, review_password, created_by } = req.body;
         if (!stay_date || !guest_name || !property_id || !stars || !review_text || !review_password || !created_by) {
           return res.status(400).json({ error: 'All fields required' });
         }
         if (guest_name.length > 60) return res.status(400).json({ error: 'Name max 60 chars' });
         if (stars < 1 || stars > 5) return res.status(400).json({ error: 'Stars 1-5' });
         if (review_text.split(/\s+/).length > 200) return res.status(400).json({ error: 'Review max 200 words' });
         try {
           const result = await pool.query(
             'INSERT INTO reviews (stay_date, guest_name, property_id, stars, review_text, review_password, created_by) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
             [stay_date, guest_name, property_id, stars, review_text, review_password, created_by]
           );
           res.status(201).json(result.rows[0]);
         } catch (error) {
           console.error('Error inserting review:', error);
           res.status(500).json({ error: 'Internal server error' });
         }
       });

       // DELETE route: Delete a review with ID and password
       app.delete('/reviews/:id', async (req, res) => {
         const { id } = req.params;
         const { review_password } = req.body;
         try {
           const result = await pool.query(
             'DELETE FROM reviews WHERE id = $1 AND review_password = $2 RETURNING *',
             [id, review_password]
           );
           if (result.rowCount === 0) return res.status(404).json({ error: 'Review not found or incorrect password' });
           res.json({ message: 'Review deleted' });
         } catch (error) {
           console.error('Error deleting review:', error);
           res.status(500).json({ error: 'Internal server error' });
         }
       });

       app.listen(PORT, () => {
         console.log(`Server running on http://localhost:${PORT}`);
       });