#!/bin/bash
set -e

mkdir -p /root/.aws

# Generating AWS CLI config
cat > /root/.aws/config << EOF
[default]
region = ${AWS_DEFAULT_REGION}
endpoint_url = ${AWS_ENDPOINT_URL}
ca_bundle = /root/.certs/root.crt
EOF

# Generating AWS credentials
cat > /root/.aws/credentials << EOF
[default]
aws_access_key_id = ${AWS_ACCESS_KEY_ID}
aws_secret_access_key = ${AWS_SECRET_ACCESS_KEY}
EOF

chmod 600 /root/.aws/credentials /root/.aws/config

# Setup cron timer
echo "${BACKUP_DB_CRON} root . /etc/environment; /usr/local/bin/backup.sh >> /proc/1/fd/1 2>&1" > /etc/cron.d/backup
chmod 0644 /etc/cron.d/backup
touch /var/log/backup.log

exec "$@"