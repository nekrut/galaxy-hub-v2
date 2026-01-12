#!/bin/bash

# Script to fix relative image references in migrated content
# It copies images from the original repo and updates markdown paths

ORIGINAL_REPO="/Users/anton/git/galaxy-hub"
NEW_REPO="/Users/anton/git/galaxy-hub-v2"

# Create destination directories
mkdir -p "$NEW_REPO/public/content-images/news"
mkdir -p "$NEW_REPO/public/content-images/events"

# Function to extract slug from filename
get_slug() {
    local filename="$1"
    basename "$filename" .md
}

# Process news files
echo "Processing news files..."
for md_file in "$NEW_REPO/src/content/news"/*.md; do
    slug=$(get_slug "$md_file")

    # Check if original directory exists with images
    original_dir="$ORIGINAL_REPO/content/news/$slug"
    if [ -d "$original_dir" ]; then
        # Find and copy images using find command
        find "$original_dir" -maxdepth 1 -type f \( -name "*.png" -o -name "*.jpg" -o -name "*.jpeg" -o -name "*.gif" -o -name "*.svg" -o -name "*.webp" \) | while read img; do
            img_name=$(basename "$img")
            dest_dir="$NEW_REPO/public/content-images/news/$slug"
            mkdir -p "$dest_dir"
            cp "$img" "$dest_dir/"
            echo "Copied: $img_name -> content-images/news/$slug/"
        done
    fi
done

# Process events files
echo "Processing events files..."
for md_file in "$NEW_REPO/src/content/events"/*.md; do
    slug=$(get_slug "$md_file")

    # Check if original directory exists with images
    original_dir="$ORIGINAL_REPO/content/events/$slug"
    if [ -d "$original_dir" ]; then
        # Find and copy images using find command
        find "$original_dir" -maxdepth 1 -type f \( -name "*.png" -o -name "*.jpg" -o -name "*.jpeg" -o -name "*.gif" -o -name "*.svg" -o -name "*.webp" \) | while read img; do
            img_name=$(basename "$img")
            dest_dir="$NEW_REPO/public/content-images/events/$slug"
            mkdir -p "$dest_dir"
            cp "$img" "$dest_dir/"
            echo "Copied: $img_name -> content-images/events/$slug/"
        done
    fi
done

echo "Done copying images!"
