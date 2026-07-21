const mongoose = require('mongoose');

const TrainingModuleSchema = new mongoose.Schema({
    title: { type: String, required: true },
    type: {
        type: String,
        enum: ['THEORY', 'INTERACTIVE', 'SIMULATION', 'POLICY'],
        required: true
    },
    status: {
        type: String,
        enum: ['COMPLETED', 'PENDING', 'LOCKED'],
        default: 'PENDING'
    },
    description: { type: String }
});

module.exports = mongoose.model('TrainingModule', TrainingModuleSchema);
