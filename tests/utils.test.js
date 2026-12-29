const fs = require('fs').promises;
const { addTask } = require('../utils/LeongLokYeeUtil');

// Fake file system, so your real tasks.json is never touched
jest.mock('fs', () => ({
    promises: {
        readFile: jest.fn(),
        writeFile: jest.fn(),
    }
}));

describe('Unit Tests for Utils', () => {
    beforeEach(() => {
        jest.resetAllMocks();
    });

    it('BE1 addTask should add a task', async () => {
        fs.readFile.mockResolvedValueOnce('[]'); // fake empty tasks.json

        const req = { body: { title: 'testing', description: 'testing task', deadline: '2099-12-31' } };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

        await addTask(req, res);

        expect(res.status).toHaveBeenCalledWith(201);
    });

    it('BE2 addTask rejects a duplicate title', async () => {
        fs.readFile.mockResolvedValueOnce(JSON.stringify([{ title: 'testing', description: 'old' }]));

        const req = { body: { title: 'testing', description: 'testing task', deadline: '2099-12-31' } };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

        await addTask(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
    });

    it('BE3 addTask rejects a duplicate description', async () => {
        fs.readFile.mockResolvedValueOnce(JSON.stringify([{ title: 'old', description: 'testing task' }]));

        const req = { body: { title: 'testing', description: 'testing task', deadline: '2099-12-31' } };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

        await addTask(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
    });

    it('BE4 addTask rejects a past date', async () => {
        fs.readFile.mockResolvedValueOnce('[]');

        const req = { body: { title: 'testing', description: 'testing task', deadline: '2008-12-31' } };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

        await addTask(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
    });

    it('BE5 addTask accepts today as a  deadline', async () => {
        fs.readFile.mockResolvedValueOnce('[]');
        const today = new Date().toISOString().split('T')[0];

        const req = { body: { title: 'testing', description: 'testing task', deadline: today } };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

        await addTask(req, res);

        expect(res.status).toHaveBeenCalledWith(201);
    });
    
    it('BE6 addTask returns 500 when saving fails', async () => {
        fs.readFile.mockResolvedValueOnce('[]');
        fs.writeFile.mockRejectedValueOnce(new Error('save failed'));

        const req = { body: { title: 'testing', description: 'testing task', deadline: '2099-12-31' } };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

        await addTask(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
    });

    it('BE7 addTask uses the template when the file is missing', async () => {
        fs.readFile.mockRejectedValueOnce({ code: 'ENOENT' }); // first read: file missing
        fs.readFile.mockResolvedValueOnce('[]');               // second read: template

        const req = { body: { title: 'testing', description: 'testing task', deadline: '2099-12-31' } };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

        await addTask(req, res);

        expect(res.status).toHaveBeenCalledWith(201);
    });
});

