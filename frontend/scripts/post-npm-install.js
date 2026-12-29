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
  let updated = source.replace(/^import ['"]\.\.\/jqwidgets\/[^'"]+['"];?\r?\n/gm, '');

  // Wrappers are standalone by default in modern Angular, so ones using ngModel need FormsModule
  if (updated.includes('[(ngModel)]') && !updated.includes('FormsModule')) {
    updated = updated
      .replace(/^(import \{[^}]*\} from '@angular\/forms';)/m, "$1\nimport { FormsModule } from '@angular/forms';")
      .replace(/^(\s*template: .*\r?\n)/m, '$1    imports: [FormsModule],\n');
  }

  if (updated !== source) {
    fs.writeFileSync(filePath, updated, 'utf8');
  }
}
