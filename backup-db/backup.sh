#!/bin/bash
set -e

POSTGRES_HOST="${POSTGRES_HOST:-postgres}"
POSTGRES_PORT="${POSTGRES_PORT:-5432}"
POSTGRES_USER="${POSTGRES_USER:-app_user}"
POSTGRES_DATABASE="${POSTGRES_DATABASE:-librespeed}"
S3_BUCKET_DB="${S3_BUCKET_DB}"

TIMESTAMP=$(date +"%Y-%m-%d-%H-%M")
BACKUP_FILE="/tmp/${TIMESTAMP}-${POSTGRES_DATABASE}.sql"
ARCHIVED_FILE="${BACKUP_FILE}.gz"

export PGPASSWORD="$POSTGRES_PASSWORD"

pg_dump -U "$POSTGRES_USER" -h "$POSTGRES_HOST" -p "$POSTGRES_PORT" "$POSTGRES_DATABASE" > "$BACKUP_FILE"
if [ $? -ne 0 ]; then
    echo "Dump creation error"
    exit 1
fi

gzip "$BACKUP_FILE"
if [ $? -ne 0 ]; then
    echo "Dump compression error"
    exit 1
fi

aws s3 cp "$ARCHIVED_FILE" "$S3_BUCKET_DB"
if [ $? -ne 0 ]; then
    echo "Dump uploading to S3 error"
    exit 1
fi

rm "$ARCHIVED_FILE"

echo "Backup completed: $(basename $ARCHIVED_FILE)"

