/**
 * Simple eligibility scoring logic
 * Returns a score between 0-100 and a recommendation
 */
exports.assessEligibility = (monthlyIncome, requestedAmount, creditScore, durationMonths) => {
    const monthlyInstallment = requestedAmount / durationMonths;
    const dtiRatio = (monthlyInstallment / monthlyIncome) * 100; // Debt-to-Income

    let score = 0;

    // Credit Score Weight (40%)
    if (creditScore >= 750) score += 40;
    else if (creditScore >= 650) score += 25;
    else if (creditScore >= 550) score += 10;

    // DTI Weight (60%)
    if (dtiRatio <= 30) score += 60;
    else if (dtiRatio <= 45) score += 40;
    else if (dtiRatio <= 60) score += 20;

    let decision = 'rejected';
    if (score >= 70) decision = 'approved';
    else if (score >= 40) decision = 'review_required';

    return {
        score,
        decision,
        dtiRatio: parseFloat(dtiRatio.toFixed(2)),
        message: decision === 'approved' ? 'Highly eligible' : decision === 'review_required' ? 'Manual review recommended' : 'High risk application'
    };
};
