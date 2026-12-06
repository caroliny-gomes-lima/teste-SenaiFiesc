FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt ./

RUN python -m pip install --no-cache-dir -r requirements.txt

COPY main.py sensors.py control.py test_sensors.py test_control.py ./

CMD ["python", "-u", "main.py"]