# build args

FROM nginx:1.31.10-alpine@sha256:7fc0fb4af7bf006aeb31aea88069976060f8f0a0a86b667126742cc17f4e31ae AS nginx_build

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
