/**
 * Calculate Equated Monthly Installment (EMI)
 * EMI = [P x R x (1+R)^N] / [(1+R)^N - 1]
 * @param {number} principal - Loan amount
 * @param {number} annualRate - Annual interest rate (percentage)
 * @param {number} durationMonths - Loan duration in months
 */
const calculateEMI = (principal, annualRate, durationMonths) => {
    const monthlyRate = annualRate / 12 / 100;
    const emi =
        (principal * monthlyRate * Math.pow(1 + monthlyRate, durationMonths)) /
        (Math.pow(1 + monthlyRate, durationMonths) - 1);
    return emi.toFixed(2);
};

const calculateTotalPayable = (principal, annualRate, durationMonths) => {
    const emi = calculateEMI(principal, annualRate, durationMonths);
    return (emi * durationMonths).toFixed(2);
};

module.exports = { calculateEMI, calculateTotalPayable };
