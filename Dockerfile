FROM nginx:1.27-alpine

# Serve the static site from the default nginx web root.
COPY *.html /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets

EXPOSE 80
