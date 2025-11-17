import * as readline from "readline/promises";
import { TaskManager } from './taskManager.js';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const manager = new TaskManager(rl);
manager.showMainMenu();