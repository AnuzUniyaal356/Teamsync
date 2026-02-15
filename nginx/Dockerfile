FROM nginx:alpine

# Install curl for health checks
RUN apk add --no-cache curl

# Remove default config
RUN rm /etc/nginx/conf.d/default.conf

# Create necessary directories
RUN mkdir -p /var/cache/nginx /var/log/nginx /etc/nginx/ssl

# Copy our config
COPY nginx.conf /etc/nginx/nginx.conf

# Set proper permissions
RUN chown -R nginx:nginx /var/cache/nginx /var/log/nginx /etc/nginx

# Switch to non-root user
USER nginx

# Expose ports
EXPOSE 80
EXPOSE 443

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost/health || exit 1

# Add log rotation configuration
RUN echo ' \
/var/log/nginx/*.log {\n\
    daily\n\
    missingok\n\
    rotate 14\n\
    compress\n\
    delaycompress\n\
    notifempty\n\
    create 0640 nginx nginx\n\
    sharedscripts\n\
    postrotate\n\
        [ -f /var/run/nginx.pid ] && kill -USR1 `cat /var/run/nginx.pid`\n\
    endscript\n\
}' > /etc/logrotate.d/nginx

CMD ["nginx", "-g", "daemon off;"]