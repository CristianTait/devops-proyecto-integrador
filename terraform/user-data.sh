#!/bin/bash
set -e

# Log everything
exec > >(tee /var/log/user-data.log)
exec 2>&1

echo "===== Starting EC2 setup ====="
echo "Timestamp: $(date)"

# Update system
echo "Updating system packages..."
yum update -y

# Install Docker
echo "Installing Docker..."
amazon-linux-extras install docker -y

# Start Docker service
echo "Starting Docker service..."
systemctl start docker
systemctl enable docker

# Add ec2-user to docker group
usermod -a -G docker ec2-user

# Install Docker Compose
echo "Installing Docker Compose..."
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Wait for Docker to be ready
echo "Waiting for Docker to be ready..."
sleep 5

# Pull and run the container
echo "Pulling Docker image: ${docker_image}"
docker pull ${docker_image}

echo "Running container: ${container_name}"
docker run -d \
  --name ${container_name} \
  --restart unless-stopped \
  -p 80:${container_port} \
  -p ${container_port}:${container_port} \
  ${docker_image}

# Verify container is running
echo "Verifying container status..."
docker ps

echo "===== EC2 setup completed ====="
echo "Container ${container_name} is running on port ${container_port}"
echo "Application accessible on port 80"
