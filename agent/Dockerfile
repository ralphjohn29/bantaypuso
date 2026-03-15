# Bantay Puso ADK Agent - Cloud Run Deployment
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first for caching
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Set environment variables
ENV PYTHONUNBUFFERED=1
ENV GOOGLE_CLOUD_PROJECT=bantay-puso
ENV GOOGLE_CLOUD_LOCATION=asia-southeast1

# Expose port for Cloud Run
EXPOSE 8080

# Run the ADK agent
CMD ["adk", "run", "--port", "8080"]
