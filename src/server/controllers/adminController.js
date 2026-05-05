import userDB from '../models/AuthModel.js';


export const getAllUsers = (req, res) => {
    userDB.find({}, (err, users) => {
        if (err) return res.status(500).json({ message: 'Failed to retrieve users' });
        res.json(users);
    });
};


// Delete a user (cannot delete admin)
export const deleteUser = (req, res) => {
    const userId = req.params.id;
    userDB.findOne({ _id: userId }, (err, user) => {
        if (err || !user) return res.status(404).json({ message: 'User not found' });
        if (user.role === 'admin') {
            return res.status(403).json({ message: 'Cannot delete an admin user' });
        }
        userDB.remove({ _id: userId }, {}, (err, numRemoved) => {
            if (err || numRemoved === 0) return res.status(500).json({ message: 'Failed to delete user' });
            res.json({ message: 'User deleted successfully' });
        });
    });
};

// Upgrade a user to admin
export const upgradeUserToAdmin = (req, res) => {
    const userId = req.params.id;
    userDB.findOne({ _id: userId }, (err, user) => {
        if (err || !user) return res.status(404).json({ message: 'User not found' });
        if (user.role === 'admin') {
            return res.status(400).json({ message: 'User is already an admin' });
        }
        userDB.update({ _id: userId }, { $set: { role: 'admin' } }, {}, (err, numReplaced) => {
            if (err || numReplaced === 0) return res.status(500).json({ message: 'Failed to upgrade user' });
            res.json({ message: 'User upgraded to admin successfully' });
        });
    });
};
