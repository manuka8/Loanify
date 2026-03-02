/**
 * Calculates dynamic interest rate based on loan parameters
 * @param {number} baseRate - The starting interest rate from LoanProduct
 * @param {number} amount - Requested loan amount
 * @param {number} durationMonths - Loan duration
 * @returns {number} Calculated interest rate
 */
exports.calculateDynamicRate = (baseRate, amount, durationMonths) => {
    let finalRate = parseFloat(baseRate);

    // Amount factor: Higher amounts = slightly higher risk premium
    if (amount > 100000) finalRate += 1.5;
    else if (amount > 50000) finalRate += 0.8;
    else if (amount > 20000) finalRate += 0.3;

    // Duration factor: Longer duration = higher risk of default
    if (durationMonths > 36) finalRate += 1.0;
    else if (durationMonths > 12) finalRate += 0.5;

    return parseFloat(finalRate.toFixed(2));
};
