const Payment = require('../models/Payment');

const extendUserWithPremiumStatus = async (user) => {
    // Determine user ID
    const userId = user._id || user.id;
    if (!userId) return user;

    // Find active payment for this user
    const activePayment = await Payment.findOne({
        userId: userId,
        status: 'paid',
        expiryDate: { $gt: new Date() }
    }).sort({ expiryDate: -1 });

    // Convert mongoose doc to plain object if it isn't already
    const userObj = typeof user.toObject === 'function' ? user.toObject() : { ...user };

    if (activePayment) {
        userObj.isPremium = true;
        userObj.premiumPlan = activePayment.planId;
        userObj.premiumPlanName = activePayment.planName;
        userObj.premiumStartDate = activePayment.startDate;
        userObj.premiumExpiry = activePayment.expiryDate;
    } else {
        userObj.isPremium = false;
        userObj.premiumPlan = '';
        userObj.premiumPlanName = '';
        userObj.premiumStartDate = null;
        userObj.premiumExpiry = null;
    }

    return userObj;
};

module.exports = { extendUserWithPremiumStatus };
