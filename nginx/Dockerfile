FROM nginx:alpine
RUN rm /etc/nginx/conf.d/default.conf \
    && rm -f /var/log/nginx/access.log /var/log/nginx/error.log \
    && touch /var/log/nginx/access.log /var/log/nginx/error.log \
    && chown nginx:nginx /var/log/nginx/*.log
COPY nginx.conf /etc/nginx/conf.d/
COPY ./public /public