
const mongoose = require('mongoose');
const Complaint = require('../models/complaint.model');
const User = require('../models/user.model');

// 1. Create Complaint (Student)
exports.create = async (req, res) => {
    try {
        const { title, description, category } = req.body;

       if (
    typeof title !== 'string' ||
    typeof description !== 'string' ||
    typeof category !== 'string' ||
    !title.trim() ||
    !description.trim() ||
    !category.trim()
) {
    return res.status(400).json({
        message: "All fields are required"
    });
}

        const complaint = await Complaint.create({
            title,
            description,
            category,
            student: req.user.id
        });

        res.status(201).json({
            message: 'Complaint created successfully',
            complaint
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// 2. Get My Complaints (Student)
exports.getMine = async (req, res) => {
    try {
        const complaints = await Complaint.find({
            student: req.user.id
        }).sort('-createdAt');

        res.status(200).json({
            count: complaints.length,
            complaints
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// 3. Get All Complaints (Admin)

exports.getAll = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(
            100,
            Math.max(1, parseInt(req.query.limit) || 10)
        );

        const skip = (page - 1) * limit;

        const filter = {};

        // Filter by status
        if (req.query.status) {
            filter.status = req.query.status;
        }

        // Filter by category
        if (req.query.category) {
            filter.category = req.query.category;
        }

        // Search by title or student roll number
        if (req.query.search) {
            const search = req.query.search.trim();

            const escapedSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                '\\$&'
            );

            const matchingStudents = await
            User.find({
                rollNo: {
                    $regex: escapedSearch,
                    $options: 'i'
                }
            }).select('_id');

            filter.$or = [
                {
                    title: {
                        $regex: escapedSearch,
                        $options: 'i'
                    }
                },
                {
                    student: {
                        $in: matchingStudents.map(user => user._id)
                    }
                }
            ];
        }

        const total = await Complaint.countDocuments(filter);

        const complaints = await Complaint.find(filter)
            .populate('student', 'name rollNo branch')
            .sort('-createdAt')
            .skip(skip)
            .limit(limit);

        return res.status(200).json({
            success: true,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            complaints
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};



// 4. Get Single Complaint (Owner or Admin)
exports.getOne = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
        message: 'Invalid complaint ID'
    });
}
        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({
                message: 'Complaint not found'
            });
        }

        if (
            req.user.role !== 'admin' &&
            String(complaint.student) !== req.user.id
        ) {
            return res.status(403).json({
                message: 'Access denied'
            });
        }

        res.status(200).json(complaint);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// 5. Get Complaint Statistics (Admin)
exports.getStats = async (req, res) => {
    try {
        const rows = await Complaint.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        res.status(200).json(rows);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// 6. Update Complaint (Admin)

exports.update = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, remark } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid complaint ID"
            });
        }

        const allowedStatuses = [
            'Pending',
            'In Progress',
            'Resolved',
            'Rejected'
        ];

        if (!status && !remark) {
            return res.status(400).json({
                message: "Provide status or remark"
            });
        }

        if (status && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid complaint status"
            });
        }

        if (remark !== undefined &&
            (typeof remark !== 'string' || !remark.trim())) {
            return res.status(400).json({
                message: "Remark cannot be empty"
            });
        }

        const complaint = await Complaint.findById(id);

        if (!complaint) {
            return res.status(404).json({
                message: "Complaint not found"
            });
        }

        if (status) {
            complaint.status = status;
        }

        if (remark) {
            complaint.remarks.push({
                text: remark.trim(),
                addedBy: req.user.id
            });
        }

        await complaint.save();

        return res.status(200).json({
            message: "Complaint updated successfully",
            complaint
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

