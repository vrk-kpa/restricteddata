# build args

FROM nginx:1.31.11-alpine@sha256:25a0ee122bb000ec1286aa01f6dd34c8e01fb1a2c730e723398c513093cdc2c8 AS nginx_build

# install pkgs
RUN apk add --no-cache python3 py3-pip jinja2-cli

# copy config, nginx templated configs & jinja2 templates
COPY nginx.conf /etc/nginx/nginx.conf
COPY templates /etc/nginx/templates
COPY jinja2-templates /etc/nginx/jinja2-templates

# install entrypoint scripts
COPY docker-entrypoint.d/17-install-jinja2-templates.sh /docker-entrypoint.d/
RUN chmod +x /docker-entrypoint.d/*.sh

RUN mkdir /var/www

#
# Production image
#
FROM nginx_build AS production
