
import express from 'express';
import sql from 'mssql';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(cors());

// Static files (HTML, JS, CSS) সার্ভ করার জন্য
app.use(express.static(__dirname));

// SQL Server কানেকশন কনফিগারেশন
const config = {
    user: 'sa', 
    password: 'otomatic@5899', 
    server: '192.168.1.4', // লোকাল টেস্টিংয়ের জন্য localhost সবচেয়ে ভালো কাজ করে
    database: 'FeedbackDB',
    options: {
        encrypt: false, 
        trustServerCertificate: true 
    }
};

// ডাটাবেস কানেকশন ইনিশিয়ালাইজেশন
let poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        console.log('✅ SQL Server Connected!');
        return pool;
    })
    .catch(err => {
        console.error('❌ Database Connection Failed:', err.message);
    });

// --- API রুটসমূহ ---

// Super Admin Credentials
app.get('/api/super-admin/credentials', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query('SELECT TOP 1 username, password FROM super_admin');
        if (result.recordset.length > 0) res.json(result.recordset[0]);
        else res.status(404).json({ message: 'Super admin not found' });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get All Restaurants
app.get('/api/restaurants', async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query('SELECT * FROM restaurants ORDER BY created_at DESC');
        res.json(result.recordset.map(r => ({
            id: r.id, name: r.name, slug: r.slug, logoUrl: r.logo_url,
            username: r.username, password: r.password, isActive: r.is_active,
            subscriptionEnd: r.subscription_end, createdAt: r.created_at,
            instagramUrl: r.instagram_url, facebookUrl: r.facebook_url, website_url: r.website_url
        })));
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// Create Restaurant
app.post('/api/restaurants', async (req, res) => {
    const { name, slug, logoUrl, username, password, isActive, subscriptionEnd } = req.body;
    try {
        const pool = await poolPromise;
        await pool.request()
            .input('name', sql.NVarChar, name)
            .input('slug', sql.NVarChar, slug)
            .input('logo_url', sql.NVarChar, logoUrl)
            .input('username', sql.NVarChar, username)
            .input('password', sql.NVarChar, password)
            .input('is_active', sql.Bit, isActive)
            .input('sub_end', sql.DateTimeOffset, subscriptionEnd)
            .query(`INSERT INTO restaurants (name, slug, logo_url, username, password, is_active, subscription_end) 
                    VALUES (@name, @slug, @logo_url, @username, @password, @is_active, @sub_end)`);
        res.status(201).json({ success: true });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// Restaurant Login
app.post('/api/restaurants/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('user', sql.NVarChar, username)
            .input('pass', sql.NVarChar, password)
            .query('SELECT * FROM restaurants WHERE username = @user AND password = @pass');
        
        if (result.recordset.length > 0) {
            const r = result.recordset[0];
            res.json({ id: r.id, name: r.name, slug: r.slug, logoUrl: r.logo_url, isActive: r.is_active });
        } else {
            res.status(401).json({ message: 'Invalid login' });
        }
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// Save Feedback
app.post('/api/feedbacks', async (req, res) => {
    const f = req.body;
    try {
        const pool = await poolPromise;
        await pool.request()
            .input('rid', sql.UniqueIdentifier, f.restaurantId)
            .input('name', sql.NVarChar, f.customerName)
            .input('mobile', sql.NVarChar, f.mobileNumber)
            .input('food', sql.Int, f.foodRating)
            .input('service', sql.Int, f.serviceRating)
            .input('clean', sql.Int, f.cleanlinessRating)
            .input('overall', sql.Int, f.overallRating)
            .input('comment', sql.NVarChar, f.comment)
            .query(`INSERT INTO feedbacks (restaurant_id, customer_name, mobile_number, food_rating, service_rating, cleanliness_rating, overall_rating, comment) 
                    VALUES (@rid, @name, @mobile, @food, @service, @clean, @overall, @comment)`);
        res.status(201).json({ success: true });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get Feedbacks
app.get('/api/feedbacks', async (req, res) => {
    const { restaurantId } = req.query;
    try {
        const pool = await poolPromise;
        let query = 'SELECT * FROM feedbacks ORDER BY created_at DESC';
        const request = pool.request();
        if (restaurantId) {
            query = 'SELECT * FROM feedbacks WHERE restaurant_id = @rid ORDER BY created_at DESC';
            request.input('rid', sql.UniqueIdentifier, restaurantId);
        }
        const result = await request.query(query);
        res.json(result.recordset.map(f => ({
            id: f.id, restaurantId: f.restaurant_id, customerName: f.customer_name,
            mobileNumber: f.mobile_number, foodRating: f.food_rating,
            serviceRating: f.service_rating, cleanlinessRating: f.cleanliness_rating,
            overallRating: f.overall_rating, comment: f.comment, createdAt: f.created_at, status: f.status
        })));
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// Update Feedback Status (Archive/Hide)
app.patch('/api/feedbacks/:id/status', async (req, res) => {
    try {
        const pool = await poolPromise;
        await pool.request()
            .input('id', sql.UniqueIdentifier, req.params.id)
            .input('status', sql.NVarChar, req.body.status)
            .query('UPDATE feedbacks SET status = @status WHERE id = @id');
        res.json({ success: true });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// Delete Feedback
app.delete('/api/feedbacks/:id', async (req, res) => {
    try {
        const pool = await poolPromise;
        await pool.request()
            .input('id', sql.UniqueIdentifier, req.params.id)
            .query('DELETE FROM feedbacks WHERE id = @id');
        res.json({ success: true });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// Bulk Status Update
app.patch('/api/feedbacks/bulk-status', async (req, res) => {
    const { ids, status } = req.body;
    try {
        const pool = await poolPromise;
        const idList = ids.map(id => `'${id}'`).join(',');
        await pool.request()
            .input('status', sql.NVarChar, status)
            .query(`UPDATE feedbacks SET status = @status WHERE id IN (${idList})`);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// Update Restaurant Settings
app.patch('/api/restaurants/:id', async (req, res) => {
    const { id } = req.params;
    const { password, isActive, instagramUrl, facebookUrl, websiteUrl } = req.body;
    try {
        const pool = await poolPromise;
        let updateFields = [];
        const request = pool.request().input('id', sql.UniqueIdentifier, id);
        if (password) { updateFields.push('password = @pass'); request.input('pass', sql.NVarChar, password); }
        if (isActive !== undefined) { updateFields.push('is_active = @active'); request.input('active', sql.Bit, isActive); }
        if (instagramUrl !== undefined) { updateFields.push('instagram_url = @insta'); request.input('insta', sql.NVarChar, instagramUrl); }
        if (facebookUrl !== undefined) { updateFields.push('facebook_url = @fb'); request.input('fb', sql.NVarChar, facebookUrl); }
        if (websiteUrl !== undefined) { updateFields.push('website_url = @web'); request.input('web', sql.NVarChar, websiteUrl); }

        if (updateFields.length > 0) {
            await request.query(`UPDATE restaurants SET ${updateFields.join(', ')} WHERE id = @id`);
        }
        res.json({ success: true });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// Delete Restaurant
app.delete('/api/restaurants/:id', async (req, res) => {
    try {
        const pool = await poolPromise;
        await pool.request().input('id', sql.UniqueIdentifier, req.params.id).query('DELETE FROM restaurants WHERE id = @id');
        res.json({ success: true });
    } catch (err) { res.status(500).json({ message: err.message }); }
});

// --- ফ্রন্টএন্ড হ্যান্ডলিং (SPA Support) ---
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = 5000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🔗 Local Access: http://localhost:${PORT}`);
    console.log(`🌐 Network Access: http://192.168.1.5:${PORT}`);
});
