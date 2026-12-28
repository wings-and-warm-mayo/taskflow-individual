const request = require('supertest');
const { app, server } = require('../index');

// Close server after all tests complete
afterAll(() => server.close());

describe('Taskflow API', () => {
    it('POST /add-task should create a resource', async () => {

        const newTask = {
            title: 'testing',
            description: 'This is the testing task',
            category: 'Personal',
            priority: 'Low',
            status: 'Pending',
            deadline: '2099-12-31'
        };

        const res = await request(app).post('/add-task').send(newTask);

        expect(res.status).toBe(201);

        expect(res.body.some(r => r.title === newTask.title)).toBe(true);
    });
        it('POST /add-task should fail to create a reasource due to a task with the same name and description', async () => {
  
        const newTask = {
            title: 'Complete DevOps Assignment',
            description: 'Set up Docker & CI/CD pipeline 1',
            category: 'Personal',
            priority: 'Low',
            status: 'Pending',
            deadline: '2099-12-31'
        };

        const res = await request(app).post('/add-task').send(newTask);

        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Task with the same title or description already exists.");
    });
        it('POST /add-task should fail to create a reasource due to a task with the same name and description', async () => {
  
        const newTask = {
            title: 'Complete DevOps Assignment 1',
            description: 'Set up Docker & CI/CD pipeline',
            category: 'Personal',
            priority: 'Low',
            status: 'Pending',
            deadline: '2099-12-31'
        };

        const res = await request(app).post('/add-task').send(newTask);

        expect(res.status).toBe(400);
        expect(res.body.message).toBe("Task with the same title or description already exists.");
    });

});
