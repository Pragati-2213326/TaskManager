const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const createTask = async (req, res) => {
  try {
    const { title, description, dueDate, projectId, assigneeId } = req.body;
    
    const task = await prisma.task.create({
      data: {
        title,
        description,
        dueDate: dueDate ? new Date(dueDate) : null,
        projectId,
        assigneeId
      },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        project: { select: { name: true } }
      }
    });

    res.status(201).json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create task' });
  }
};

const getTasks = async (req, res) => {
  try {
    const { role, userId } = req.user;
    let tasks;

    if (role === 'ADMIN') {
      tasks = await prisma.task.findMany({
        include: {
          assignee: { select: { id: true, name: true, email: true } },
          project: { select: { name: true } }
        },
        orderBy: { dueDate: 'asc' }
      });
    } else {
      tasks = await prisma.task.findMany({
        where: { assigneeId: userId },
        include: {
          assignee: { select: { id: true, name: true, email: true } },
          project: { select: { name: true } }
        },
        orderBy: { dueDate: 'asc' }
      });
    }

    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
};

const updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const task = await prisma.task.update({
      where: { id },
      data: { status },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        project: { select: { name: true } }
      }
    });

    res.json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update task' });
  }
};

const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.task.delete({ where: { id } });
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
};

module.exports = { createTask, getTasks, updateTaskStatus, deleteTask };
