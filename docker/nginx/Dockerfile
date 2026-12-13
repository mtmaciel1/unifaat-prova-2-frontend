FROM nginx:stable-alpine

RUN rm /etc/nginx/conf.d/default.conf
COPY ./docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
