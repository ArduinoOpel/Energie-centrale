FROM python:3.13-alpine
RUN apk add --no-cache tzdata && pip install --no-cache-dir 'modbus-connection[pymodbus]==4.12.8' paho-mqtt==2.1.0
ENV TZ=Europe/Amsterdam PYTHONUNBUFFERED=1
WORKDIR /app
COPY server.py /app/
COPY engine /app/engine
COPY web /app/web
CMD ["python", "/app/server.py"]
