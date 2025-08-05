#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const chalk = require('chalk');

const log = {
  folder: (msg) => console.log(`${chalk.blue('📁')} ${chalk.cyan(msg)}`),
  file: (msg) => console.log(`${chalk.green('📄')} ${chalk.green(msg)}`),

  error: (msg) => console.error(`${chalk.red('✖')} ${chalk.red(msg)}`),
  info: (msg) => console.log(`${chalk.yellow('➤')} ${chalk.yellow(msg)}`),
};

function createStructure(structure) {

  const lines = structure.trim().split('\n');
  const stack = [];

  for (let line of lines) {
    if (!line.trim()) continue;
    const indent = line.search(/\S/); // Count leading spaces
    if (indent < 0) continue; 
    const name = line.trim(); // Remove spaces
    const isDir = name.startsWith('/'); // Detect directory

    const level = Math.floor(indent / 2); // Assume 2-space indent
    stack.length = level; // Trim stack
    const parent = stack[level - 1] || '.';

    const itemName = name.replace(/^\//, '');
    const fullPath = path.join(parent, itemName);

    try {
      if (isDir) {
        fs.mkdirSync(fullPath, { recursive: true });
        stack[level] = fullPath;
        log.folder(`Created: ${fullPath}`);
      } else {
        fs.writeFileSync(fullPath, '');
        log.file(`Created: ${fullPath}`);
      }
      
    } catch (err) {
      log.error(`Failed to create ${fullPath}: ${err.message}`);
    }
  }
}

// function readInputFromStdin() {
//   const rl = readline.createInterface({
//     input: process.stdin,
//     output: process.stdout,
//   });

//   log.info("Paste your structure below (Ctrl+D to finish):\n");

//   let input = '';
//   rl.on('line', (line) => input += line + '\n');
//   rl.on('close', () => createStructure(input));
// }

function readInputFromStdin() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  log.info("Paste your structure below. Press Enter on an empty line to finish:\n");

  let input = '';
  rl.on('line', (line) => {
    if (line.trim() === '') {
      rl.close(); // User hit Enter on an empty line
      return;
    }
    input += line + '\n';
  });

  rl.on('close', () => {
    if (input.trim().length === 0) {
      log.error("No structure provided. Exiting.");
      process.exit(1);
    }
    createStructure(input);
    process.exit(0); // Exit after creating structure
  });
}


function readFromFile(filename) {
  try {
    const content = fs.readFileSync(filename, 'utf-8');
    log.info(`Reading structure from: ${filename}`);
    createStructure(content);
    process.exit(0);
  } catch (err) {
    log.error(`Cannot read file ${filename}: ${err.message}`);
    process.exit(1);
  }
}


// Entry Point
const args = process.argv.slice(2);

if (args.length >= 2 && args[0] === '--from') {
  readFromFile(args[1]);
} else {
  readInputFromStdin();
}
