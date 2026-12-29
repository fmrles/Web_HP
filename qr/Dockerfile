FROM nginx:alpine

ENV PORT=8080
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY index.html /srv/hp-qr/index.html
COPY assets/ /srv/hp-qr/assets/

EXPOSE 8080
