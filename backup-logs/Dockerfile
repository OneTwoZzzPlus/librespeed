FROM debian:stable-slim

# Install required packages: awscli, cron, logrotate, wget, ca-certificates
RUN apt-get update && apt-get install -y --no-install-recommends \
    wget unzip cron ca-certificates openssl logrotate docker.io \
    && rm -rf /var/lib/apt/lists/*

# Install AWS CLI
RUN wget "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -O /tmp/awscliv2.zip \
    && unzip /tmp/awscliv2.zip -d /tmp \
    && /tmp/aws/install \
    && rm -rf /tmp/aws /tmp/awscliv2.zip

# Download Globalsign Root R6 certificate
RUN mkdir -p /root/.certs \
    && wget -q "https://secure.globalsign.net/cacert/root-r6.crt" -O /root/.certs/root.crt \
    && openssl x509 -inform der -in /root/.certs/root.crt -out /root/.certs/root.crt \
    && chmod 600 /root/.certs/root.crt

# Copy bachup.sh
COPY backup-nginx-logs.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/backup-nginx-logs.sh

# Copy logrotate.conf
COPY logrotate.conf /etc/logrotate.d/nginx
RUN chmod 644 /etc/logrotate.d/nginx

# ENV setup script
RUN echo "#!/bin/bash\nprintenv > /etc/environment" > /usr/local/bin/setup-env.sh \
    && chmod +x /usr/local/bin/setup-env.sh

# AWS & cron setup script
COPY docker-entrypoint.sh /
RUN chmod +x /docker-entrypoint.sh

ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["/bin/bash", "-c", "/usr/local/bin/setup-env.sh && cron -f"]