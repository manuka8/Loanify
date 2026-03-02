const LoanDraft = require('../models/LoanDraft');

// @desc    Save or update a loan draft
// @route   POST /api/drafts
// @access  Private
exports.saveDraft = async (req, res) => {
    const { step_index, draft_data } = req.body;
    try {
        let draft = await LoanDraft.findOne({ where: { user_id: req.user.id } });

        if (draft) {
            draft.step_index = step_index;
            draft.draft_data = draft_data;
            await draft.save();
        } else {
            draft = await LoanDraft.create({
                user_id: req.user.id,
                step_index,
                draft_data
            });
        }

        res.json({ message: 'Draft saved successfully', draft });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get the current user's loan draft
// @route   GET /api/drafts
// @access  Private
exports.getDraft = async (req, res) => {
    try {
        const draft = await LoanDraft.findOne({ where: { user_id: req.user.id } });
        res.json(draft);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a loan draft
// @route   DELETE /api/drafts
// @access  Private
exports.deleteDraft = async (req, res) => {
    try {
        await LoanDraft.destroy({ where: { user_id: req.user.id } });
        res.json({ message: 'Draft cleared' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
