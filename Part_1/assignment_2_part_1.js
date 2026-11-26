const path = require('node:path');
const fs = require('node:fs');
const fsPromise = require('node:fs/promises');
const os = require('node:os');
const { EventEmitter } = require('node:events');
const customEvent = new EventEmitter();
const { createGzip } = require('node:zlib');

// ---------------- Part 1 ----------------

// -------------- Question 1

function printPath_Dir() {
  console.log(`File:"${__filename}", Dir"${__dirname}"`);
}
printPath_Dir();

// -------------- Question 2

console.log(path.basename('/user/files/report.pdf'));

// -------------- Question 3

const filePath_1 = { dir: '/folder', name: 'app', ext: '.js' };

formattedPath = path.format(filePath_1);
console.log(formattedPath);

// -------------- Question 4

function fileExtension(fileDir) {
  return path.parse(fileDir).ext;
}

console.log(fileExtension('/docs/readme.md'));

// -------------- Question 5

function pathParse(fileDir) {
  const result = `Name: "${path.parse(fileDir).name}" Ext:"${path.parse(fileDir).ext}"`;
  return result;
}
console.log(pathParse('/home/app/main.js'));

// -------------- Question 6

function isPathAbsolute(fileDir) {
  return path.isAbsolute(fileDir);
}
console.log(isPathAbsolute('/home/user/file.txt'));

// -------------- Question 7

function pathJoining(...fileDir) {
  return path.join(...fileDir);
}
console.log(pathJoining('src', 'components', 'App.js'));

// -------------- Question 8

function resolveToAbsolute(relativePath) {
  return path.resolve(relativePath);
}

console.log(resolveToAbsolute('./index.js'));

// -------------- Question 9

function joinTwoPaths(firstPath, secondPath) {
  return path.join(firstPath, secondPath);
}

console.log(joinTwoPaths('/folder1', 'folder2/file.txt'));

// -------------- Question 10

async function deleteFileAsync(filePath) {
  await fs.unlink(filePath, (err) => {
    if (err) console.log({ err });
    else {
      console.log('File is deleted');
    }
  });
}
deleteFileAsync('./file.txt');

// -------------- Question 11

function createFolderSync(folderPath) {
  fs.mkdirSync(folderPath, { recursive: true });
  console.log('Success');
}

createFolderSync('./new-folder');

// -------------- Question 12

customEvent.on('start', () => {
  console.log('Welcome event triggered!');
});

customEvent.emit('start');

// -------------- Question 13

customEvent.on('login', (username) => {
  console.log(`User logged in: ${username}`);
});

customEvent.emit('login', 'Ahmed');

// -------------- Question 14

function readFileSyncAndLog(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  console.log(`the file content => "${content}"`);
}

readFileSyncAndLog('./notes.txt');

// -------------- Question 15

async function writeFileAsync(filePath, content) {
  await fsPromise.writeFile(filePath, content, 'utf8');
}

writeFileAsync('./async.txt', 'Async save');

// -------------- Question 16

function checkPathExists(targetPath) {
  return fs.existsSync(targetPath);
}
console.log(checkPathExists('./notes.txt'));

// -------------- Question 17

function getSystemInfo() {
  return {
    Platform: os.platform(),
    Arch: os.arch(),
  };
}
console.log(getSystemInfo());

// -------------- Question 18

function readFileInChunks(filePath) {
  const readStream = fs.createReadStream(filePath, { encoding: 'utf8' });

  readStream.on('data', (chunk) => {
    console.log('Chunk received:', chunk);
  });

  readStream.on('end', () => {
    console.log('Finished reading file.');
  });

  readStream.on('error', (err) => {
    console.error('Stream error:', err.message);
  });
}

readFileInChunks('./big.txt');

// -------------- Question 19

function copyFileWithStreams(sourcePath, destPath) {
  const readStream = fs.createReadStream(sourcePath);
  const writeStream = fs.createWriteStream(destPath);

  readStream.on('data', (chunk) => {
    writeStream.write(chunk);
    console.log('Write is done');
  });
}

copyFileWithStreams('./source.txt', './dest.txt');

// -------------- Question 20

function compressFilePipeline(sourcePath, destPath) {
  const zip = createGzip();
  const readStream = fs.createReadStream(sourcePath, { highWaterMark: 1, encoding: 'utf-8' });
  const writeStream = fs.createWriteStream(destPath);

  readStream.pipe(zip).pipe(writeStream);
}

compressFilePipeline('./data.txt', './data.txt.gz');
