const mongoose = require('mongoose');


const complaintSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        enum: ['Hostel', 'Academic', 'Library', 'Infrastructure', 'Other'],
        required: true
    },

    status: {
        type: String,
        enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
        default: 'Pending'
    },

    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },

    remarks: [
        {
            text: {
                type: String,
                required: true
            },

            addedBy: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'user',
                required: true
            },

            date: {
                type: Date,
                default: Date.now
            }
        }
    ]

}, { timestamps: true });

const complaintModel = mongoose.model('Complaint', complaintSchema);

module.exports = complaintModel;