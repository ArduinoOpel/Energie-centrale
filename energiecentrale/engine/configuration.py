"""Configuration defaults and validation, independent of HA runtime."""
from copy import deepcopy
import re
from ipaddress import ip_address

EV_KEYS=("laadpaalmeter_l1","laadpaalmeter_l2","laadpaalmeter_l3")

PV_KEYS=("zonnepanelen_l1","zonnepanelen_l2","zonnepanelen_l3")
PV_DEFAULTS={key:f"sensor.elektrameter_zonnepanelen_actief_vermogen_l{i}" for i,key in enumerate(PV_KEYS,1)}

EXTRA_KEYS=("spanning","stroom","frequentie","afgenomen_energie","teruggeleverde_energie")
MODELS=("E v1/v2","E v3","D","A")
SENSOR_PATTERN=re.compile(r"sensor\.[a-z0-9_]+$")
def defaults():
    return {
        "koppelingen_bevestigd":False,
        "zonnepanelen_totaal":"sensor.elektrameter_zonnepanelen_actief_vermogen",
        "laadpaalmeter":"sensor.elektrameter_laadpaal_elektrameter_actief_vermogen_2",
        **{key:"" for key in EV_KEYS},
        **PV_DEFAULTS,
        "fasen":[{
            "accu_naam":"","host":"","port":502,"unit_id":1,"device_version":"E v3",
            "poll_snel_s":10,"poll_langzaam_s":60,"message_wait_milliseconds":80,
            "p1_afname":f"sensor.esp32_p1_meter_afname_l{n}",
            "p1_teruglevering":f"sensor.esp32_p1_meter_teruglevering_l{n}",
            "accumeter":"","accumeter_teken":1,
            "meter_extra":{key:"" for key in EXTRA_KEYS},
        } for n in (1,2,3)]
    }

def is_sensor(value):
    return isinstance(value,str) and SENSOR_PATTERN.fullmatch(value) is not None

def p1_sensor_phase(entity_id):
    """Recognize the explicit phase token of a P1 sensor, never the slot."""
    if not isinstance(entity_id,str):
        return None
    match=re.search(r"(?:^|[_.])(?:l|fase_?|phase_?)([123])(?:_|$)",entity_id.lower())
    return f"L{match[1]}" if match else None

def configured_phase(row):
    incoming=p1_sensor_phase(row.get("p1_afname"))
    outgoing=p1_sensor_phase(row.get("p1_teruglevering"))
    return incoming if incoming and incoming==outgoing else None

def normalize_host(host):
    host=host.strip().lower().rstrip(".")
    try:
        return str(ip_address(host))
    except ValueError:
        if not re.fullmatch(r"[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?",host):
            raise ValueError("invalid_host")
        return host

def validate_phase(row, previous=()):
    """Return a field-to-error mapping; never infer a physical phase."""
    errors={}
    try:
        host=normalize_host(row["host"])
    except (ValueError,TypeError,AttributeError,KeyError):
        errors["host"]="invalid_host"
        host=None
    for key,lo,hi in (
        ("port",1,65535),("unit_id",1,255),("poll_snel_s",1,3600),
        ("poll_langzaam_s",1,3600),("message_wait_milliseconds",80,5000),
    ):
        val=row.get(key)
        if type(val) is not int or not lo<=val<=hi:
            errors[key]="invalid_number"
    if row.get("device_version") not in MODELS:
        errors["device_version"]="invalid_model"
    if row.get("accumeter_teken") not in (-1,1):
        errors["accumeter_teken"]="invalid_sign"
    sensor_keys=("p1_afname","p1_teruglevering","accumeter")
    used={r[k] for r in previous for k in sensor_keys}
    for key in sensor_keys:
        val=row.get(key)
        if not is_sensor(val):
            errors[key]="invalid_sensor"
        elif val in used or sum(row.get(k)==val for k in sensor_keys)>1:
            errors[key]="duplicate_sensor"
    incoming=p1_sensor_phase(row.get("p1_afname"))
    outgoing=p1_sensor_phase(row.get("p1_teruglevering"))
    if incoming and outgoing and incoming!=outgoing:
        errors["p1_afname"]=errors["p1_teruglevering"]="phase_mismatch"
    if host and any((host,row.get("port"),row.get("unit_id"))==
        (normalize_host(r["host"]),r["port"],r["unit_id"]) for r in previous):
        errors["host"]="duplicate_connection"
    for key,val in row.get("meter_extra",{}).items():
        if val and not is_sensor(val):
            errors[key]="invalid_sensor"
    return errors

def validate_config(config):
    cfg=deepcopy(dict(config))
    for key,value in PV_DEFAULTS.items():
        cfg.setdefault(key,value)
    if not all(is_sensor(cfg[key]) for key in PV_KEYS) or len({cfg[key] for key in PV_KEYS})!=3:
        raise ValueError("Selecteer drie verschillende PV-fasesensoren")
    if not is_sensor(cfg.get("zonnepanelen_totaal")):raise ValueError("Ongeldige PV-totaalmeter")
    rows=cfg.get("fasen",[])
    if len(rows)!=3:
        raise ValueError("Configureer exact drie fasen (L1, L2, L3)")
    if not is_sensor(cfg.get("laadpaalmeter")):
        raise ValueError("Ongeldige laadpaalmeter")
    ev={f"L{i}":cfg.get(key) for i,key in enumerate(EV_KEYS,1)}
    # Older installs remain loadable, but automatic regulation waits until
    # all three physical EV sensor mappings have been explicitly configured.
    if any(ev.values()):
        if not all(is_sensor(v) for v in ev.values()) or len(set(ev.values()))!=3 or cfg["laadpaalmeter"] in ev.values():
            raise ValueError("Selecteer drie verschillende laadpaal-fasesensoren")
        if {configured_phase(r) for r in rows}!={"L1","L2","L3"}:
            raise ValueError("Selecteer P1-sensoren van drie herkenbare fysieke fasen")
        for phase,entity in ev.items():
            token=p1_sensor_phase(entity)
            if token and token!=phase:
                raise ValueError(f"Laadpaalmeter {phase} wijst naar {token}")
    for n,row in enumerate(rows):
        if errors:=validate_phase(row,rows[:n]):
            raise ValueError(f"Fase L{n+1}: {errors}")
        if set([cfg["laadpaalmeter"],*ev.values()]).intersection(row[k] for k in ("p1_afname","p1_teruglevering","accumeter")):
            raise ValueError("Laadpaalmeter mag geen P1- of accumeter zijn")
        row["host"]=normalize_host(row["host"])
        row["zonnepanelen_totaal"]=cfg["zonnepanelen_totaal"]
        row["laadpaalmeter"]=cfg["laadpaalmeter"]
        row["laadpaalmeter_fase"]=ev.get(configured_phase(row)) or ""
    cfg["koppelingen_bevestigd"]=cfg.get("koppelingen_bevestigd") is True
    return cfg

def infer_extra(meter, key):
    """Known Eastron/HA entity naming pattern, only used for suggestions."""
    match=re.fullmatch(r"(sensor\.thuisaccu_\d+)_actief_vermogen(_\d+)?",meter)
    return f"{match[1]}_{key}{match[2] or ''}" if match else ""
