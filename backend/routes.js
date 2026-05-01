const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Project, Task } = require('./models');
const { authenticate, SECRET } = require('./auth');
const router = express.Router();

router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword, role });
    res.status(201).json({ message: 'User created successfully' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/users', authenticate, async (req, res) => {
  try {
    const users = await User.findAll({ attributes: ['id', 'name', 'email', 'role'] });
    res.json(users);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/projects', authenticate, async (req, res) => {
  if (req.user.role !== 'Admin') return res.status(403).json({ error: 'Only admins can create projects' });
  try {
    const { name, description } = req.body;
    const project = await Project.create({ name, description, ownerId: req.user.id });
    res.status(201).json(project);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/projects', authenticate, async (req, res) => {
  try {
    const projects = await Project.findAll({ include: [{ model: User, as: 'owner', attributes: ['name', 'email'] }] });
    res.json(projects);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/projects/:id', authenticate, async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [
        { model: User, as: 'owner', attributes: ['name', 'email'] },
        { model: Task, include: [{ model: User, as: 'assignee', attributes: ['name'] }] }
      ]
    });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/tasks', authenticate, async (req, res) => {
  if (req.user.role !== 'Admin') return res.status(403).json({ error: 'Only admins can create tasks' });
  try {
    const { title, description, status, dueDate, ProjectId, assigneeId } = req.body;
    const task = await Task.create({ title, description, status, dueDate, ProjectId, assigneeId });
    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/tasks/:id', authenticate, async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    if (req.user.role === 'Member') {
      const { status } = req.body;
      if (status) task.status = status;
    } else {
      const { title, description, status, dueDate, assigneeId } = req.body;
      if (title) task.title = title;
      if (description) task.description = description;
      if (status) task.status = status;
      if (dueDate) task.dueDate = dueDate;
      if (assigneeId) task.assigneeId = assigneeId;
    }

    await task.save();
    res.json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/tasks', authenticate, async (req, res) => {
  try {
    let whereClause = {};
    if (req.user.role === 'Member') {
      whereClause.assigneeId = req.user.id;
    }
    const tasks = await Task.findAll({
      where: whereClause,
      include: [
        { model: Project, attributes: ['name'] },
        { model: User, as: 'assignee', attributes: ['name'] }
      ]
    });
    res.json(tasks);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/tasks/:id', authenticate, async (req, res) => {
  if (req.user.role !== 'Admin') return res.status(403).json({ error: 'Only admins can delete tasks' });
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    await task.destroy();
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/projects/:id', authenticate, async (req, res) => {
  if (req.user.role !== 'Admin') return res.status(403).json({ error: 'Only admins can delete projects' });
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    await project.destroy();
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
