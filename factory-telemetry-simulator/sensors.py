import random
from datetime import datetime, timezone

SENSORS = {
    "S01": ("Temperatura", "temperature", "°C"),
    "S02": ("Pressão", "pressure", "Bar"),
    "S03": ("Vibração", "vibration", "RMS"),
    "S04": ("Status da máquina", "status", None),
    "S06": ("Barreira de segurança", "barrier", None),
    "S09": ("Rotação", "rpm", "RPM"),
}

STATE_TRANSITIONS = {
    "OPERANDO": ("AGUARDANDO", "FALHA"),
    "AGUARDANDO": ("OPERANDO",),
    "FALHA": ("MANUTENÇÃO",),
    "MANUTENÇÃO": ("AGUARDANDO",),
}

# implementa parte das regras relacionada à variação gradual e aos limites numéricos dos sensores.
# calculando uma mudança gradual de valor
def smooth_value(current, target, step, minimum, maximum):
    variation = (target - current) * 0.12
    variation += random.uniform(-step * 0.15, step * 0.15)
    variation = max(-step, min(step, variation))
    value = max(minimum, min(maximum, current + variation))
    return round(value, 2)

# função com as condições para regras de alerta
# que determina i nivel do alerta
def classify_reading(sensor_id, value):
    if sensor_id == "S01" and value > 850.0:
        return "ATENÇÃO"
    if sensor_id == "S02" and value > 200.0:
        return "CRÍTICO"
    if sensor_id == "S04" and value == "FALHA":
        return "ATENÇÃO"
    if sensor_id == "S06" and value is False:
        return "CRÍTICO"
    if sensor_id == "S09" and value > 3200:
        return "ATENÇÃO"
    return "NORMAL"

#Função para definir os valores iniciais da simulação
# cenarios atuais NORMAL
def create_initial_state(scenarios):
    state = {
        "temperature": 650.0,
        "pressure": 120.0,
        "vibration": [0.12, 0.45, 0.08],
        "status": "OPERANDO",
        "barrier": True,
        "rpm": 1800,
    }
    if "overheat" in scenarios:
        state["temperature"] = 840.0
        state["rpm"] = 3300
    return state

# função para execução do ciclo da simulação
def generate_readings(state, scenarios):
    # Avalia uma troca de estado da máquina (uma chance de 8% por chamada. Quando ocorre troca, a função escolhe entre as opções de STATE_TRANSITIONS)
    if random.random() < 0.08:
        state["status"] = random.choice(
            STATE_TRANSITIONS[state["status"]]
        )

    # Atualiza a rotação. Em OPERANDO, utiliza smooth_value. Nos outros estados, estabelece rotação zero.
    if state["status"] == "OPERANDO":
        rpm_target = 2200.0
        if "overheat" in scenarios:
            rpm_target = 3450.0
        state["rpm"] = int(smooth_value(
            state["rpm"], rpm_target,
            step=220.0, minimum=0.0, maximum=3600.0,
        ))
    else:
        state["rpm"] = 0

    #Atualiza temperatura, pressão e vibração.
    temperature_target = 30.0 + state["rpm"] * 0.25
    if "overheat" in scenarios:
        temperature_target = 950.0

    state["temperature"] = smooth_value(
        state["temperature"], temperature_target,
        step=8.0, minimum=20.0, maximum=1000.0,
    )

    pressure_target = 40.0 + state["rpm"] * 0.055
    state["pressure"] = smooth_value(
        state["pressure"], pressure_target,
        step=6.0, minimum=0.0, maximum=250.0,
    )

    vibration_target = 0.05 + state["rpm"] / 6000.0
    state["vibration"] = [
        smooth_value(
            value, vibration_target,
            step=0.04, minimum=0.0, maximum=2.0,
        )
        for value in state["vibration"]
    ]

    state["barrier"] = "safety-breach" not in scenarios
    timestamp = datetime.now(timezone.utc)

    readings = []
    #Monta os seis registros. O dicionário SENSORS fornece o identificador, nome, campo e unidade de cada sensor.
    #fornece o alerta.
    for sensor_id, (name, field, unit) in SENSORS.items():
        value = state[field]
        readings.append({
            "sensor_id": sensor_id,
            "sensor_name": name,
            "value": value,
            "unit": unit,
            "timestamp": timestamp,
            "alert_level": classify_reading(sensor_id, value),
        })
    return readings
