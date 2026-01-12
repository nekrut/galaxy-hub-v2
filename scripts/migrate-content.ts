#!/usr/bin/env npx ts-node

/**
 * Content Migration Script
 *
 * Migrates content from the old galaxy-hub (Gridsome) to the new galaxy-hub-v2 (Astro).
 *
 * Usage:
 *   npx ts-node scripts/migrate-content.ts
 *
 * Options:
 *   --source  Path to old galaxy-hub (default: ../galaxy-hub)
 *   --type    Content type to migrate: news, events, platforms, all (default: all)
 *   --dry-run Show what would be migrated without writing files
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import yaml from 'js-yaml';

// ESM compatibility
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const SOURCE_DIR = process.argv.includes('--source')
  ? process.argv[process.argv.indexOf('--source') + 1]
  : path.join(__dirname, '../../galaxy-hub');

const DEST_DIR = path.join(__dirname, '../src/content');
const DRY_RUN = process.argv.includes('--dry-run');

const TYPE_ARG = process.argv.includes('--type')
  ? process.argv[process.argv.indexOf('--type') + 1]
  : 'all';

interface MigrationStats {
  total: number;
  success: number;
  skipped: number;
  errors: string[];
}

/**
 * Parse YAML frontmatter from markdown file using js-yaml
 */
function parseFrontmatter(content: string): { frontmatter: Record<string, unknown>; body: string } {
  const match = content.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { frontmatter: {}, body: content };
  }

  try {
    const frontmatter = yaml.load(match[1]) as Record<string, unknown>;
    return { frontmatter: frontmatter || {}, body: match[2] };
  } catch (e) {
    return { frontmatter: {}, body: content };
  }
}

/**
 * Serialize frontmatter to YAML using js-yaml
 */
function serializeFrontmatter(data: Record<string, unknown>): string {
  // Filter out undefined/null values
  const filtered: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined && value !== null) {
      filtered[key] = value;
    }
  }

  const yamlStr = yaml.dump(filtered, {
    lineWidth: -1,  // Don't wrap lines
    quotingType: '"',
    forceQuotes: false,
  });

  return `---\n${yamlStr}---`;
}

/**
 * Migrate news content
 */
async function migrateNews(stats: MigrationStats): Promise<void> {
  const sourceDir = path.join(SOURCE_DIR, 'content/news');
  const destDir = path.join(DEST_DIR, 'news');

  if (!fs.existsSync(sourceDir)) {
    console.log('News source directory not found:', sourceDir);
    return;
  }

  if (!DRY_RUN) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  const entries = fs.readdirSync(sourceDir);

  for (const entry of entries) {
    stats.total++;
    const entryPath = path.join(sourceDir, entry);

    // Skip non-directories
    if (!fs.statSync(entryPath).isDirectory()) {
      stats.skipped++;
      continue;
    }

    const indexPath = path.join(entryPath, 'index.md');
    if (!fs.existsSync(indexPath)) {
      stats.skipped++;
      continue;
    }

    try {
      const content = fs.readFileSync(indexPath, 'utf-8');
      const { frontmatter, body } = parseFrontmatter(content);

      // Skip if no date
      if (!frontmatter.date) {
        stats.skipped++;
        continue;
      }

      // Transform frontmatter
      const newFrontmatter: Record<string, unknown> = {
        title: frontmatter.title || entry,
        date: frontmatter.date,
      };

      if (frontmatter.tease) newFrontmatter.tease = frontmatter.tease;
      if (frontmatter.authors) newFrontmatter.authors = frontmatter.authors;
      if (frontmatter.authors_structured) newFrontmatter.authors_structured = frontmatter.authors_structured;
      if (frontmatter.tags) newFrontmatter.tags = frontmatter.tags;
      if (frontmatter.subsites) newFrontmatter.subsites = frontmatter.subsites;
      if (frontmatter.main_subsite) newFrontmatter.main_subsite = frontmatter.main_subsite;
      if (frontmatter.image) newFrontmatter.image = frontmatter.image;
      if (frontmatter.external_url) newFrontmatter.external_url = frontmatter.external_url;
      if (frontmatter.draft) newFrontmatter.draft = frontmatter.draft;
      if (frontmatter.highlight) newFrontmatter.highlight = frontmatter.highlight;

      // Generate new content
      const newContent = `${serializeFrontmatter(newFrontmatter)}\n\n${body.trim()}\n`;

      // Write to destination
      const destPath = path.join(destDir, `${entry}.md`);

      if (DRY_RUN) {
        console.log(`Would write: ${destPath}`);
      } else {
        fs.writeFileSync(destPath, newContent);
      }

      stats.success++;
    } catch (error) {
      stats.errors.push(`${entry}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

/**
 * Migrate events content
 */
async function migrateEvents(stats: MigrationStats): Promise<void> {
  const sourceDir = path.join(SOURCE_DIR, 'content/events');
  const destDir = path.join(DEST_DIR, 'events');

  if (!fs.existsSync(sourceDir)) {
    console.log('Events source directory not found:', sourceDir);
    return;
  }

  if (!DRY_RUN) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  const entries = fs.readdirSync(sourceDir);

  for (const entry of entries) {
    stats.total++;
    const entryPath = path.join(sourceDir, entry);

    if (!fs.statSync(entryPath).isDirectory()) {
      stats.skipped++;
      continue;
    }

    const indexPath = path.join(entryPath, 'index.md');
    if (!fs.existsSync(indexPath)) {
      stats.skipped++;
      continue;
    }

    try {
      const content = fs.readFileSync(indexPath, 'utf-8');
      const { frontmatter, body } = parseFrontmatter(content);

      if (!frontmatter.date) {
        stats.skipped++;
        continue;
      }

      const newFrontmatter: Record<string, unknown> = {
        title: frontmatter.title || entry,
        date: frontmatter.date,
      };

      if (frontmatter.days) newFrontmatter.days = frontmatter.days;
      if (frontmatter.tease) newFrontmatter.tease = frontmatter.tease;
      if (frontmatter.continent) newFrontmatter.continent = frontmatter.continent;
      if (frontmatter.location) newFrontmatter.location = frontmatter.location;
      if (frontmatter.gtn) newFrontmatter.gtn = frontmatter.gtn;
      if (frontmatter.contact) newFrontmatter.contact = frontmatter.contact;
      if (frontmatter.tags) newFrontmatter.tags = frontmatter.tags;
      if (frontmatter.subsites) newFrontmatter.subsites = frontmatter.subsites;
      if (frontmatter.external_url) newFrontmatter.external_url = frontmatter.external_url;
      if (frontmatter.links) newFrontmatter.links = frontmatter.links;
      if (frontmatter.supporters) newFrontmatter.supporters = frontmatter.supporters;
      if (frontmatter.funding) newFrontmatter.funding = frontmatter.funding;

      const newContent = `${serializeFrontmatter(newFrontmatter)}\n\n${body.trim()}\n`;
      const destPath = path.join(destDir, `${entry}.md`);

      if (DRY_RUN) {
        console.log(`Would write: ${destPath}`);
      } else {
        fs.writeFileSync(destPath, newContent);
      }

      stats.success++;
    } catch (error) {
      stats.errors.push(`${entry}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

/**
 * Migrate platforms content
 */
async function migratePlatforms(stats: MigrationStats): Promise<void> {
  const sourceDir = path.join(SOURCE_DIR, 'content/use');
  const destDir = path.join(DEST_DIR, 'platforms');

  if (!fs.existsSync(sourceDir)) {
    console.log('Platforms source directory not found:', sourceDir);
    return;
  }

  if (!DRY_RUN) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  const entries = fs.readdirSync(sourceDir);

  for (const entry of entries) {
    stats.total++;
    const entryPath = path.join(sourceDir, entry);

    if (!fs.statSync(entryPath).isDirectory()) {
      stats.skipped++;
      continue;
    }

    const indexPath = path.join(entryPath, 'index.md');
    if (!fs.existsSync(indexPath)) {
      stats.skipped++;
      continue;
    }

    try {
      const content = fs.readFileSync(indexPath, 'utf-8');
      const { frontmatter, body } = parseFrontmatter(content);

      if (!frontmatter.title || !frontmatter.url) {
        stats.skipped++;
        continue;
      }

      const newFrontmatter: Record<string, unknown> = {
        title: frontmatter.title,
        url: frontmatter.url,
        summary: frontmatter.summary || '',
      };

      if (frontmatter.scope) newFrontmatter.scope = frontmatter.scope;
      if (frontmatter.platforms) newFrontmatter.platforms = frontmatter.platforms;
      if (frontmatter.image) newFrontmatter.image = frontmatter.image;
      if (frontmatter.comments) newFrontmatter.comments = frontmatter.comments;
      if (frontmatter.user_support) newFrontmatter.user_support = frontmatter.user_support;
      if (frontmatter.quotas) newFrontmatter.quotas = frontmatter.quotas;
      if (frontmatter.citations) newFrontmatter.citations = frontmatter.citations;
      if (frontmatter.pub_libraries) newFrontmatter.pub_libraries = frontmatter.pub_libraries;
      if (frontmatter.sponsors) newFrontmatter.sponsors = frontmatter.sponsors;

      const newContent = `${serializeFrontmatter(newFrontmatter)}\n\n${body.trim()}\n`;
      const destPath = path.join(destDir, `${entry}.md`);

      if (DRY_RUN) {
        console.log(`Would write: ${destPath}`);
      } else {
        fs.writeFileSync(destPath, newContent);
      }

      stats.success++;
    } catch (error) {
      stats.errors.push(`${entry}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

/**
 * Main migration function
 */
async function main(): Promise<void> {
  console.log('Galaxy Hub Content Migration');
  console.log('============================');
  console.log(`Source: ${SOURCE_DIR}`);
  console.log(`Destination: ${DEST_DIR}`);
  console.log(`Mode: ${DRY_RUN ? 'Dry run' : 'Live'}`);
  console.log('');

  if (!fs.existsSync(SOURCE_DIR)) {
    console.error(`Error: Source directory not found: ${SOURCE_DIR}`);
    process.exit(1);
  }

  const stats: MigrationStats = {
    total: 0,
    success: 0,
    skipped: 0,
    errors: [],
  };

  if (TYPE_ARG === 'all' || TYPE_ARG === 'news') {
    console.log('Migrating news...');
    await migrateNews(stats);
    console.log(`  News: ${stats.success} migrated, ${stats.skipped} skipped`);
  }

  if (TYPE_ARG === 'all' || TYPE_ARG === 'events') {
    const eventsStats: MigrationStats = { total: 0, success: 0, skipped: 0, errors: [] };
    console.log('Migrating events...');
    await migrateEvents(eventsStats);
    console.log(`  Events: ${eventsStats.success} migrated, ${eventsStats.skipped} skipped`);
    stats.total += eventsStats.total;
    stats.success += eventsStats.success;
    stats.skipped += eventsStats.skipped;
    stats.errors.push(...eventsStats.errors);
  }

  if (TYPE_ARG === 'all' || TYPE_ARG === 'platforms') {
    const platformsStats: MigrationStats = { total: 0, success: 0, skipped: 0, errors: [] };
    console.log('Migrating platforms...');
    await migratePlatforms(platformsStats);
    console.log(`  Platforms: ${platformsStats.success} migrated, ${platformsStats.skipped} skipped`);
    stats.total += platformsStats.total;
    stats.success += platformsStats.success;
    stats.skipped += platformsStats.skipped;
    stats.errors.push(...platformsStats.errors);
  }

  console.log('');
  console.log('Summary');
  console.log('-------');
  console.log(`Total processed: ${stats.total}`);
  console.log(`Successfully migrated: ${stats.success}`);
  console.log(`Skipped: ${stats.skipped}`);
  console.log(`Errors: ${stats.errors.length}`);

  if (stats.errors.length > 0) {
    console.log('');
    console.log('Errors:');
    for (const error of stats.errors.slice(0, 10)) {
      console.log(`  - ${error}`);
    }
    if (stats.errors.length > 10) {
      console.log(`  ... and ${stats.errors.length - 10} more`);
    }
  }
}

main().catch(console.error);
