#!/bin/bash
# Cloudflare Pages build script
set -e

# Install pnpm if not available
if ! command -v pnpm &> /dev/null; then
  npm install -g pnpm@10.11.1
fi

# Install dependencies
pnpm install

# Build the project
pnpm run build

# Deploy to Cloudflare Pages using OpenNext
pnpm exec open-next build
