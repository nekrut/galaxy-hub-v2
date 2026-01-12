# Galaxy Community Hub v2

The Galaxy Community Hub built with [Astro](https://astro.build) and [Tailwind CSS](https://tailwindcss.com).

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The site will be available at `http://localhost:4321`.

**Note**: In development mode, content older than 2 years is skipped to speed up builds.

### Build

```bash
npm run build
```

Build output will be in the `dist/` directory.

### Preview

```bash
npm run preview
```

Preview the production build locally.

## Content Migration

To migrate content from the old galaxy-hub:

```bash
# Dry run (see what would be migrated)
npm run migrate:dry

# Actual migration
npm run migrate
```

Options:
- `--source <path>`: Path to old galaxy-hub (default: `../galaxy-hub`)
- `--type <type>`: Content type to migrate: `news`, `events`, `platforms`, or `all`
- `--dry-run`: Preview without writing files

## Project Structure

```
galaxy-hub-v2/
├── src/
│   ├── content/          # Content collections
│   │   ├── news/         # News articles
│   │   ├── events/       # Events
│   │   └── platforms/    # Galaxy platforms
│   ├── layouts/          # Page layouts
│   │   ├── Base.astro    # HTML skeleton
│   │   ├── Default.astro # Standard pages
│   │   └── Bare.astro    # Iframe embeds
│   ├── components/       # Reusable components
│   ├── pages/            # Route pages
│   ├── lib/              # Utility functions
│   └── styles/           # Global styles
├── scripts/              # Build and migration scripts
├── public/               # Static assets
└── .github/workflows/    # CI/CD configuration
```

## Features

- **Fast builds**: Astro with content collections and dev mode optimization
- **Subsites**: Support for global, EU, US, and regional instances
- **Bare pages**: Minimal JS pages for iframe embedding
- **RSS feeds**: News and events feeds per subsite
- **Accessibility**: WCAG 2.0 AA compliance foundation
- **Search**: Pagefind integration (coming soon)

## Deployment

The site is deployed to AWS S3 with CloudFront CDN via GitHub Actions.

## License

Content is licensed under [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/).
