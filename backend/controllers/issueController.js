import Issue from '../models/Issue.js';
import RoomMessage from '../models/RoomMessage.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
// --- ISSUE MANAGEMENT ---

// @desc Report an Issue (Student)
export const reportIssue = async (req, res) => {
  const { category, description, priority, photo } = req.body;
  if (photo && !photo.startsWith('data:image/jpeg;base64,')) return res.status(400).json({ message: 'Invalid photo' });
  try {
    const issue = await Issue.create({
      studentId: req.user._id, room: req.user.room,
      category, description, priority, photo,
      history: [{ text: 'Reported' }],
    });

    res.status(201).json(issue);
  } catch (error) { res.status(400).json({ message: error.message }); }
};

export const resolveIssue = async (req, res) => {
  const issue = await Issue.findById(req.params.id);
  if (!issue) return res.status(404).json({ message: 'Issue not found' });

  const responseChanged = req.body.adminResponse !== undefined && req.body.adminResponse !== issue.adminResponse;
  for (const key of ['status', 'priority', 'assignee', 'adminResponse', 'isWarning']) {
    const value = req.body[key];
    if (value === undefined || value === issue[key]) continue;
    issue[key] = value;
    if (key === 'status') issue.history.push({ text: `Status: ${value.replace('_', ' ')}` });
    if (key === 'priority') issue.history.push({ text: `Priority: ${value}` });
    if (key === 'assignee') issue.history.push({ text: `Assigned to ${value || 'nobody'}` });
    if (key === 'adminResponse') issue.history.push({ text: `Admin replied: ${value}` });
  }
  await issue.save();
  if (responseChanged && issue.adminResponse) {
    await Notification.create({
      recipient: issue.studentId,
      title: issue.isWarning ? 'Warning from admin' : 'Issue update',
      message: issue.adminResponse,
    });
  }
  res.json(issue);
};

// @desc Get Issues (Admin: All/Filtered, Student: Own)
export const getIssues = async (req, res) => {
  try {
    let filter = {};
    
    // If Student, only see own issues
    if (req.user.role === 'student') {
      filter.studentId = req.user._id;
    } 
    // If Admin and 'room' query exists, filter by that room
    else if (req.query.room) {
      filter.room = req.query.room;
    }

    const issues = await Issue.find(filter)
      .populate('studentId', 'name email')
      .sort({ createdAt: -1 });
      
    res.json(issues);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Resolve/Warn (Admin)


// --- ROOM CHAT ---

// @desc Get messages for my room
export const getRoomMessages = async (req, res) => {
  try {
    if (!req.user.room) return res.status(400).json({ message: "You are not assigned a room." });

    const messages = await RoomMessage.find({ room: req.user.room })
      .populate('senderId', 'name')
      .sort({ createdAt: 1 }); // Oldest first (chat style)
      
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Send message to room
export const sendRoomMessage = async (req, res) => {
  const { message } = req.body;
  try {
    if (!req.user.room) return res.status(400).json({ message: "You are not assigned a room." });

    const msg = await RoomMessage.create({
      room: req.user.room,
      senderId: req.user._id,
      message
    });
    
    // Populate sender info for immediate frontend display
    await msg.populate('senderId', 'name');
    
    res.status(201).json(msg);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};