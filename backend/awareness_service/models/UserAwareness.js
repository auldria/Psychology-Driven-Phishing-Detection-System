const mongoose = require('mongoose');

const UserAwarenessSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true },
    awarenessScore: { type: Number, default: 70 },
    clickRate: { type: String, default: '0%' }, // Display format
    clickCount: { type: Number, default: 0 },
    totalSimulations: { type: Number, default: 0 },
    globalStatus: { type: String, default: 'MODERATE' },
    detectionsEncountered: { type: Number, default: 0 },
    completedTraining: [{ type: mongoose.Schema.Types.ObjectId, ref: 'TrainingModule' }],
    pendingTraining: [{ type: mongoose.Schema.Types.ObjectId, ref: 'TrainingModule' }],
    lastUpdated: { type: Date, default: Date.now }
});

// Logic for globalStatus
UserAwarenessSchema.pre('save', function (next) {
    if (this.awarenessScore >= 85) {
        this.globalStatus = 'SAFE';
    } else if (this.awarenessScore >= 60) {
        this.globalStatus = 'MODERATE';
    } else {
        this.globalStatus = 'RISK';
    }

    // Calculate clickRate if totalSimulations > 0
    if (this.totalSimulations > 0) {
        this.clickRate = ((this.clickCount / this.totalSimulations) * 100).toFixed(1) + '%';
    }

    this.lastUpdated = Date.now();
    next();
});

module.exports = mongoose.model('UserAwareness', UserAwarenessSchema);
