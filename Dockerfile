FROM nginx:alpine

COPY index.html style.css app.js vimrc.js cheatsheet.js cheatsheet.json /usr/share/nginx/html/

EXPOSE 80
