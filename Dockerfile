FROM nginx:alpine

COPY index.html style.css app.js vimrc.js /usr/share/nginx/html/

EXPOSE 80
