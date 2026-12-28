import './playwright-coverage.js'
import { test, expect } from '@playwright/test';
import fs from 'fs/promises';
import path from 'path';

const BASE_URL = 'http://localhost:5050';
const TASKS_FILE = path.resolve('utils/tasks.json');

test.beforeEach(async () => {
  const initialData = [
  {
    "title": "Complete DevOps Assignment",
    "description": "Set up Docker & CI/CD pipeline",
    "category": "School",
    "priority": "High",
    "status": "In Progress",
    "deadline": "2026-11-10",
    "id": "1762750000000001"
  },
  {
    "title": "Test Backend APIs",
    "description": "Verify CRUD endpoints & status codes",
    "category": "Development",
    "priority": "High",
    "status": "Completed",
    "deadline": "2026-11-12",
    "id": "1762750000000003"
  },
  {
    "title": "Dockerize Node.js App",
    "description": "Create multi-stage Dockerfile",
    "category": "Development",
    "priority": "Medium",
    "status": "In Progress",
    "deadline": "2026-11-18",
    "id": "1762750000000004"
  },
  {
    "title": "Setup GitHub Actions Workflow",
    "description": "Automated test suite and lint checks",
    "category": "Development",
    "priority": "Low",
    "status": "Pending",
    "deadline": "2026-11-20",
    "id": "1762750000000005"
  },
  {
    "title": "Create Pull Request",
    "description": "Open a PR for the view-task branch",
    "category": "Development",
    "priority": "High",
    "status": "Completed",
    "deadline": "2026-11-09",
    "id": "1762750000000006"
  },
  {
    "title": "Buy Groceries",
    "description": "Milk, eggs, bread and fruit",
    "category": "Personal",
    "priority": "Low",
    "status": "Pending",
    "deadline": "2026-11-12",
    "id": "1762750000000007"
  }
  ];

  await fs.writeFile(
    TASKS_FILE,
    JSON.stringify(initialData, null, 2),
    'utf-8',
  );

  console.log('tasks.json initialized');
});

test('Create Task', async ({ page }) => {

    await page.goto(BASE_URL);

    const taskTitle = 'Playwright Testing Task';

    // Open the Create Task modal
    await page.locator('button[data-target="#taskModal"]').first().click();

    // Fill in the task details
    await page.locator('#title').fill(taskTitle);
    await page.locator('#description').fill('Testing task creation');
    await page.locator('#category').selectOption('Personal');
    await page.locator('#priority').selectOption('Low');
    await page.locator('#status').selectOption('Pending');
    await page.locator('#deadline').fill('2099-12-31');

    // Submit the new task
    await page.locator('#taskModal button:has-text("Add New Task")').click();

    // Wait for the modal to close
    await page.locator('#taskModal').waitFor({
        state: 'hidden',
        timeout: 10000,
    });

    // Locate the newly created task in the table
    const row = page.locator('#tableContent tr', {
        hasText: taskTitle,
    });

    const data = await fs.readFile(TASKS_FILE, 'utf-8');
    const tasks = JSON.parse(data);

    const createdTask = tasks.find(task => task.title === taskTitle);
    
  expect(createdTask).toBeDefined();
});

