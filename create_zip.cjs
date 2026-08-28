const JSZip = require('jszip');
const fs = require('fs');
const path = require('path');

const zip = new JSZip();

function addFolderToZip(folderPath, zipFolder) {
  const files = fs.readdirSync(folderPath);
  for (const file of files) {
    if (file === 'node_modules' || file === 'dist' || file === '.git' || file === 'create_zip.js' || file.endsWith('.zip')) continue;
    
    const fullPath = path.join(folderPath, file);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      addFolderToZip(fullPath, zipFolder.folder(file));
    } else {
      zipFolder.file(file, fs.readFileSync(fullPath));
    }
  }
}

addFolderToZip(__dirname, zip);

zip.generateNodeStream({ type: 'nodebuffer', streamFiles: true })
  .pipe(fs.createWriteStream(path.join(__dirname, 'public', 'autoinstaller_source.zip')))
  .on('finish', () => console.log('ZIP created successfully.'));
