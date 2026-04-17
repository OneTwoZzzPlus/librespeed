#!/bin/bash

LOG_DIR="$BACKUP_LOGS_VOLUME"
S3_BUCKET_LOGS="${S3_BUCKET_LOGS}"

log() {
  echo "$(date '+%d.%m.%Y %H:%M:%S') [$1] $2"
}

upload() {
  local loc_archive="$1"
  local s3_dir_time=$(date -r "$loc_archive" '+%Y/%m/%d')
  local s3_path="${S3_BUCKET_LOGS}${s3_dir_time}/"

  local loc_hash="${loc_archive}.sha256"
  (cd "$(dirname "$loc_archive")" && sha256sum "$loc_archive") > "$loc_hash"

  if ! aws s3 cp "$loc_archive" "$s3_path"; then
    log "ERROR" "file upload failed: $loc_archive"
    rm -f "$loc_hash"
    return 1
  fi

  if ! aws s3 cp "$loc_hash" "$s3_path"; then
    log "ERROR" "file upload failed: $loc_hash"
    rm -f "$loc_hash"
    return 1
  fi

  rm -f "$loc_archive" "$loc_hash"
  log "INFO" "file and hash were uploaded: $loc_archive"
  return 0
}

log "INFO" "uploader started in $LOG_DIR"
find "$LOG_DIR" -maxdepth 1 -type f -name "*.gz" -print0 | while IFS= read -r -d '' gzfile; do
    upload "$gzfile"
done
