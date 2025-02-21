FROM node:22-alpine

WORKDIR /app

# Copy only start_vue.sh to ensure it exists in the image
COPY start_vue.sh ./

# Make the script executable
RUN chmod +x ./start_vue.sh

EXPOSE 8080

ENTRYPOINT ["./start_vue.sh"]

CMD ["tail", "-f", "/dev/null"]
