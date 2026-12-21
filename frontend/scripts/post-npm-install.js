const fs = require('fs');
const path = require('path');

const wrappersDir = path.join(__dirname, '..', 'node_modules', 'jqwidgets-scripts', 'jqwidgets-ts');

if (!fs.existsSync(wrappersDir)) {
  return;
}

for (const fileName of fs.readdirSync(wrappersDir)) {
  if (!/^angular_jqx.*\.ts$/.test(fileName)) {
    continue;
  }

  const filePath = path.join(wrappersDir, fileName);
  const source = fs.readFileSync(filePath, 'utf8');
  const updated = source.replace(/^import ['"]\.\.\/jqwidgets\/[^'"]+['"];?\r?\n/gm, '');

  if (updated !== source) {
    fs.writeFileSync(filePath, updated, 'utf8');
  }
}
