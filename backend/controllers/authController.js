import { User } from '../models/User.js';
import { dbMemory } from '../models/memoryStore.js';
import mongoose from 'mongoose';

const isDBConnected = () => mongoose.connection.readyState === 1;

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (isDBConnected()) {
      const user = await User.findOne({ username });
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      req.session.userId = user._id;
      req.session.username = user.username;
    } else {
      // Memory Fallback
      const user = dbMemory.users.find(u => u.username === username && u.password === password);
      if (!user) return res.status(401).json({ error: 'Invalid credentials (In-Memory Access)' });
      req.session.userId = user._id;
      req.session.username = user.username;
    }
    
    res.json({ message: 'Login successful', username: req.session.username });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const logout = (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: 'Logout failed' });
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out successfully' });
  });
};

export const getMe = (req, res) => {
  if (req.session.userId) {
    res.json({ userId: req.session.userId, username: req.session.username });
  } else {
    res.status(401).json({ error: 'Not authenticated' });
  }
};

export const getRecoveryQuestion = async (req, res) => {
  try {
    const { username } = req.params;
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ question: user.recoveryQuestion });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { username, answer, newPassword } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    if (user.recoveryAnswer.toLowerCase() !== answer.toLowerCase()) {
      return res.status(401).json({ error: 'Incorrect recovery answer' });
    }

    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
