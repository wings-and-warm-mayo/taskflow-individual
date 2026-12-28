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

    it('addTask should add a task', async () => {
        fs.readFile.mockResolvedValueOnce(JSON.stringify([])); // fake empty tasks.json
        fs.writeFile.mockResolvedValue();

        const req = {
            body: {
                title: 'testing',
                description: 'This is the testing task',
                category: 'Personal',
                priority: 'Low',
                status: 'Pending',
                deadline: '2099-12-31' // must not be in the past
            }
        };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

        await addTask(req, res);

        expect(res.status).toHaveBeenCalledWith(201);
        const response = res.json.mock.calls[0][0];
        expect(response.length).toEqual(1);
        expect(response[0].title).toEqual('testing');
    });

    it('addTask rejects the function due to bad date', async () => {
    fs.readFile.mockResolvedValueOnce(JSON.stringify([])); // fake empty tasks.json
    fs.writeFile.mockResolvedValue();

    const req = {
        body: {
            title: 'testing 1',
            description: 'This is the testing task 1',
            category: 'Personal',
            priority: 'Low',
            status: 'Pending',
            deadline: '2008-12-31' 
        }
    };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    await addTask(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    const response = res.json.mock.calls[0][0];
    expect(response.message).toEqual("Deadline cannot be earlier than today's date.");
    expect(fs.writeFile).not.toHaveBeenCalled();
});

it('addTask returns 500 when saving the file fails', async () => {
    fs.readFile.mockResolvedValueOnce('[]');                    
    fs.writeFile.mockRejectedValueOnce(new Error('error in writing file'));

    const req = {
        body: {
            title: 'testing',
            description: 'This is the testing task',
            category: 'Personal',
            priority: 'Low',
            status: 'Pending',
            deadline: '2099-12-31' 
        }
    };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    await addTask(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ message: 'error in writing file' });
});
});
