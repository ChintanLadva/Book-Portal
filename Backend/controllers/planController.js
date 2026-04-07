const Plan = require('../models/Plan');

// @desc    Get all plans
// @route   GET /api/plans
// @access  Public
const getPlans = async (req, res) => {
    try {
        const plans = await Plan.find({}).sort({ price: 1 });
        res.json(plans);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a plan
// @route   POST /api/plans
// @access  Private/Admin
const createPlan = async (req, res) => {
    try {
        const { planId, title, price, duration, durationInMonths, description, features } = req.body;

        const planExists = await Plan.findOne({ planId });
        if (planExists) {
            return res.status(400).json({ message: 'Plan ID already exists' });
        }

        const plan = await Plan.create({
            planId, title, price, duration, durationInMonths, description, features
        });

        res.status(201).json(plan);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a plan
// @route   PUT /api/plans/:id
// @access  Private/Admin
const updatePlan = async (req, res) => {
    try {
        const { title, price, duration, durationInMonths, description, features } = req.body;
        const plan = await Plan.findById(req.params.id);

        if (plan) {
            plan.title = title || plan.title;
            plan.price = price !== undefined ? price : plan.price;
            plan.duration = duration || plan.duration;
            plan.durationInMonths = durationInMonths !== undefined ? durationInMonths : plan.durationInMonths;
            plan.description = description || plan.description;
            plan.features = features || plan.features;

            const updatedPlan = await plan.save();
            res.json(updatedPlan);
        } else {
            res.status(404).json({ message: 'Plan not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a plan
// @route   DELETE /api/plans/:id
// @access  Private/Admin
const deletePlan = async (req, res) => {
    try {
        const plan = await Plan.findByIdAndDelete(req.params.id);
        if (plan) {
            res.json({ message: 'Plan removed' });
        } else {
            res.status(404).json({ message: 'Plan not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getPlans, createPlan, updatePlan, deletePlan };
