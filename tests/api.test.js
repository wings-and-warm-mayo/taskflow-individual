const request = require('supertest');
const fs = require('fs').promises;
const { app, server } = require('../index');

// Close server after all tests complete
afterAll(() => server.close());

describe('Taskflow API', () => {
    it('API1 POST /add-task should create a task', async () => {

        const newTask = {
            title: 'testing ' + Date.now(), // Date.now() makes it new every run
            description: 'This is the testing task ' + Date.now(),
            category: 'Personal',
            priority: 'Low',
            status: 'Pending',
            deadline: '2099-12-31'
        };

        const res = await request(app).post('/add-task').send(newTask);

        expect(res.status).toBe(201);
        expect(res.body.some(r => r.title === newTask.title)).toBe(true);
    });

    it('API2 POST /add-task should reject a duplicate title', async () => {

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

    it('API3 POST /add-task should reject a duplicate description', async () => {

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

    it('API4 POST /add-task should reject a past date', async () => {

        const newTask = {
            title: 'past ' + Date.now(),
            description: 'past task ' + Date.now(),
            category: 'Personal',
            priority: 'Low',
            status: 'Pending',
            deadline: '2008-12-31'
        };

        const res = await request(app).post('/add-task').send(newTask);

        expect(res.status).toBe(400);
    });

    it('API5 POST /add-task should accept a deadline of today', async () => {

        const newTask = {
            title: 'today ' + Date.now(),
            description: 'today task ' + Date.now(),
            category: 'Personal',
            priority: 'Low',
            status: 'Pending',
            deadline: new Date().toISOString().split('T')[0]
        };

        const res = await request(app).post('/add-task').send(newTask);

        expect(res.status).toBe(201);
    });

    it('API6 POST /add-task should return 500 when saving fails', async () => {

        const fakeSave = jest.spyOn(fs, 'writeFile').mockRejectedValueOnce(new Error('save failed'));

        const newTask = {
            title: 'error ' + Date.now(),
            description: 'error task ' + Date.now(),
            category: 'Personal',
            priority: 'Low',
            status: 'Pending',
            deadline: '2099-12-31'
        };

        const res = await request(app).post('/add-task').send(newTask);
        fakeSave.mockRestore(); 

        expect(res.status).toBe(500);
    });
});
