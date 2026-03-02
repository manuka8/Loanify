const Document = require('../models/Document');

exports.uploadDocument = async (req, res) => {
    const { type, file_name, file_url } = req.body; // In real app, use multer for file upload
    const user_id = req.user.id;

    try {
        const document = await Document.create({
            user_id,
            type,
            file_name,
            file_url,
            status: 'pending'
        });
        res.status(201).json(document);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getUserDocuments = async (req, res) => {
    try {
        const documents = await Document.findAll({ where: { user_id: req.user.id } });
        res.json(documents);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
