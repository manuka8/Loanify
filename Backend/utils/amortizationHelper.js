/**
 * Calculates a standard EMI for fixed interest
 */
const calculateFixedEMI = (principal, annualRate, months) => {
    const monthlyRate = annualRate / 12 / 100;
    if (monthlyRate === 0) return parseFloat((principal / months).toFixed(2));
    const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
    return parseFloat(emi.toFixed(2));
};

exports.calculateFixedEMI = calculateFixedEMI;

/**
 * Generates a full repayment schedule
 * @param {number} principal 
 * @param {number} annualRate 
 * @param {number} months 
 * @param {string} type - 'fixed' or 'reducing'
 * @param {Date} startDate 
 */
exports.generateSchedule = (principal, annualRate, months, type, startDate = new Date()) => {
    const schedule = [];
    const monthlyRate = annualRate / 12 / 100;
    let balance = principal;
    const emi = calculateFixedEMI(principal, annualRate, months);

    for (let i = 1; i <= months; i++) {
        const interest = balance * monthlyRate;
        const principalPaid = emi - interest;
        balance -= principalPaid;

        const dueDate = new Date(startDate);
        dueDate.setMonth(dueDate.getMonth() + i);

        schedule.push({
            installment_no: i,
            due_date: dueDate.toISOString().split('T')[0],
            principal_amount: parseFloat(principalPaid.toFixed(2)),
            interest_amount: parseFloat(interest.toFixed(2)),
            total_amount: emi,
            status: 'pending'
        });
    }

    return schedule;
};
