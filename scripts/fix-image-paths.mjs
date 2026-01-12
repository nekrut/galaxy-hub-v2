import { readdir, readFile, writeFile } from 'fs/promises';
import { join, basename } from 'path';

const NEW_REPO = '/Users/anton/git/galaxy-hub-v2';

// Pattern to match relative image references in markdown
// Matches: ![alt](./image.png) or ![alt](image.png) or ![alt](image.png "title")
// but not ![alt](/path) or ![alt](http...)
const relativeImagePattern = /!\[([^\]]*)\]\((?!\/|https?:\/\/)([^)\s]+\.(png|jpg|jpeg|gif|svg|webp))(\s+"[^"]*")?\)/gi;

async function processCollection(collection) {
  const contentDir = join(NEW_REPO, 'src/content', collection);
  const files = await readdir(contentDir);

  let updatedCount = 0;

  for (const file of files) {
    if (!file.endsWith('.md')) continue;

    const filePath = join(contentDir, file);
    const slug = basename(file, '.md');
    let content = await readFile(filePath, 'utf-8');
    let modified = false;

    // Replace relative image paths with absolute paths
    const newContent = content.replace(relativeImagePattern, (match, alt, imagePath, ext, title) => {
      // Remove leading ./ if present
      const cleanPath = imagePath.replace(/^\.\//, '');
      const newPath = `/content-images/${collection}/${slug}/${cleanPath}`;
      modified = true;
      // Preserve title if present
      const titlePart = title || '';
      return `![${alt}](${newPath}${titlePart})`;
    });

    if (modified && newContent !== content) {
      await writeFile(filePath, newContent);
      console.log(`Updated: ${file}`);
      updatedCount++;
    }
  }

  return updatedCount;
}

async function main() {
  console.log('Fixing image paths...\n');

  const newsCount = await processCollection('news');
  console.log(`\nUpdated ${newsCount} news files`);

  const eventsCount = await processCollection('events');
  console.log(`Updated ${eventsCount} events files`);

  console.log(`\nTotal: ${newsCount + eventsCount} files updated`);
}

main().catch(console.error);
