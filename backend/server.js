import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';

const app = express();
const PORT = 3000;

// Middleware
app.use(cors()); // Allows our React Vite app (usually port 5173) to fetch data
app.use(express.json());

// Database configuration
const dbPool = mysql.createPool({
    host: 'localhost',
    user: 'root',      // Update if needed
    password: 'Suman@1999',  // Update if needed
    database: 'recycling_manager_selection_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// --- API ENDPOINTS ---

// 1. Get Leaderboard (Top 10)
app.get('/api/leaderboard', async (req, res) => {
    try {
        const [rows] = await dbPool.query(`
            SELECT * FROM candidate_leaderboard 
            ORDER BY average_score DESC 
            LIMIT 10
        `);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch leaderboard' });
    }
});

// 2. Get Specific Candidate Details & Their AI Evaluations
app.get('/api/candidates/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        // Fetch candidate profile
        const [candidateRows] = await dbPool.query('SELECT * FROM candidates WHERE id = ?', [id]);
        if (candidateRows.length === 0) return res.status(404).json({ error: 'Candidate not found' });
        
        // Fetch their specific AI scores and rationales
        const [evaluationRows] = await dbPool.query(`
            SELECT ec.criteria_name, e.score, e.ai_rationale 
            FROM evaluations e
            JOIN evaluation_criteria ec ON e.criteria_id = ec.id
            WHERE e.candidate_id = ?
        `, [id]);

        // Combine into one clean object for the React Candidate Card
        const candidateProfile = {
            ...candidateRows[0],
            evaluations: evaluationRows
        };

        res.json(candidateProfile);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch candidate details' });
    }
});

// 3. Get Skills Aggregation (For the Heatmap)
app.get('/api/skills-heatmap', async (req, res) => {
    try {
        const [candidates] = await dbPool.query('SELECT skills FROM candidates');
        
        // Process the JSON arrays in Node to count skill frequencies
        const skillCounts = {};
        candidates.forEach(row => {
            const skills = typeof row.skills === 'string' ? JSON.parse(row.skills) : row.skills;
            if (Array.isArray(skills)) {
                skills.forEach(skill => {
                    skillCounts[skill] = (skillCounts[skill] || 0) + 1;
                });
            }
        });

        // Format for easy charting: [{ name: "ISO 14001", value: 12 }, ...]
        const heatmapData = Object.keys(skillCounts).map(skill => ({
            name: skill,
            value: skillCounts[skill]
        })).sort((a, b) => b.value - a.value);

        res.json(heatmapData);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to generate heatmap data' });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`✅ Backend API running on http://localhost:${PORT}`);
    console.log(`   - Leaderboard: http://localhost:${PORT}/api/leaderboard`);
    console.log(`   - Heatmap: http://localhost:${PORT}/api/skills-heatmap`);
});