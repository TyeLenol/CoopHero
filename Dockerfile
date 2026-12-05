FROM nginx:1.27-alpine

# Serve the static site from the default nginx web root.
COPY *.html /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
# Tells browsers to check for updated pages and scripts (see the file).
COPY nginx/default.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
