const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const UserAwareness = require('./models/UserAwareness');
const TrainingModule = require('./models/TrainingModule');

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors({ origin: 'http://localhost:5173' }));

const PORT = 5002;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/psyshield_awareness';

mongoose.connect(MONGO_URI)
    .then(() => console.log('✅ Connected to MongoDB (Awareness Service)'))
    .catch(err => console.error('❌ MongoDB connection error:', err));

// --- SEED DATA FUNCTION ---
const seedModules = async () => {
    const count = await TrainingModule.countDocuments();
    if (count === 0) {
        console.log('🌱 Seeding training modules...');
        await TrainingModule.create([
            { title: 'Spotting Semantic Urgency', type: 'THEORY', description: 'Learn how attackers use psychological pressure.' },
            { title: 'Deconstructing Spoofed TLDs', type: 'INTERACTIVE', description: 'Identify fake domains and top-level domain spoofing.' },
            { title: 'Phish-Box War Game', type: 'SIMULATION', description: 'Active simulation of phishing scenarios.' },
            { title: 'Reporting Protocols', type: 'POLICY', description: 'Internal policies for reporting threats.' }
        ]);
        console.log('✅ Seeding complete.');
    }
};
seedModules();

// --- ROUTES ---

// GET /api/awareness/:userId
app.get('/api/user-awareness/:userId', async (req, res) => {
    try {
        let awareness = await UserAwareness.findOne({ userId: req.params.userId }).populate('completedTraining');

        if (!awareness) {
            // Create default profile if not exists
            awareness = await UserAwareness.create({ userId: req.params.userId });
        }

        const allModules = await TrainingModule.find({});

        // Merge status for UI
        const trainingModules = allModules.map(m => {
            const isCompleted = awareness.completedTraining.some(c => c._id.equals(m._id));
            return {
                id: m._id,
                m: m.title,
                t: m.type,
                s: isCompleted ? 'Completed' : 'Pending', // Match UI expectations
                c: isCompleted
                    ? 'text-green-500 border-green-500/20 bg-green-500/5'
                    : 'text-amber-500 border-amber-500/20 bg-amber-500/5 glow-pulse'
            };
        });

        res.json({
            awareness_score: awareness.awarenessScore,
            click_rate: awareness.clickRate,
            behavior_profile: awareness.globalStatus, // Map to UI behavior_profile
            risk_status: awareness.globalStatus,
            suspicious_links_clicked: awareness.clickCount,
            trainingModules: trainingModules
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/awareness/update-score
app.post('/api/awareness/update-score', async (req, res) => {
    const { userId, points, reason } = req.body;
    try {
        const awareness = await UserAwareness.findOne({ userId });
        if (!awareness) return res.status(404).json({ error: 'User not found' });

        awareness.awarenessScore = Math.min(100, Math.max(0, awareness.awarenessScore + points));
        await awareness.save();

        res.json({ status: 'success', newScore: awareness.awarenessScore });
    } catch (err) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// POST /api/awareness/report-click
app.post('/api/awareness/report-click', async (req, res) => {
    const { userId } = req.body;
    try {
        const awareness = await UserAwareness.findOne({ userId });
        if (!awareness) return res.status(404).json({ error: 'User not found' });

        awareness.clickCount += 1;
        awareness.totalSimulations += 1;
        awareness.awarenessScore = Math.max(0, awareness.awarenessScore - 10);
        await awareness.save();

        res.json({ status: 'success', newScore: awareness.awarenessScore, clickRate: awareness.clickRate });
    } catch (err) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /api/training/modules
app.get('/api/training/modules', async (req, res) => {
    const modules = await TrainingModule.find({});
    res.json(modules);
});

// POST /api/training/complete/:moduleId
app.post('/api/training/complete/:moduleId', async (req, res) => {
    const { userId } = req.body;
    const { moduleId } = req.params;
    try {
        const awareness = await UserAwareness.findOne({ userId });
        if (!awareness) return res.status(404).json({ error: 'User not found' });

        if (!awareness.completedTraining.includes(moduleId)) {
            awareness.completedTraining.push(moduleId);
            awareness.awarenessScore = Math.min(100, awareness.awarenessScore + 5);
            await awareness.save();
        }

        res.json({ status: 'success', newScore: awareness.awarenessScore });
    } catch (err) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Awareness Service running on http://localhost:${PORT}`);
});
