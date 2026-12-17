"""Persistent local daily energy meters. No registry or Recorder changes."""
from __future__ import annotations
from datetime import datetime,time,timedelta
from zoneinfo import ZoneInfo
from pathlib import Path
import math,json,logging,os,re,urllib.parse
from types import SimpleNamespace
from copy import deepcopy

LOG=logging.getLogger("energiecentrale.dagtellers")
FILE=Path("/data/energiecentrale_dagtellers.json")
SOURCES={
    "accu_1_geladen_dag": "sensor.thuisaccu_1_afgenomen_energie_2",
    "accu_1_ontladen_dag": "sensor.thuisaccu_1_teruggeleverde_energie_2",
    "accu_2_geladen_dag": "sensor.thuisaccu_2_afgenomen_energie_2",
    "accu_2_ontladen_dag": "sensor.thuisaccu_2_teruggeleverde_energie_2",
    "accu_3_geladen_dag": "sensor.thuisaccu_3_afgenomen_energie_2",
    "accu_3_ontladen_dag": "sensor.thuisaccu_3_teruggeleverde_energie_2",
    "pv_opwek_dag": "sensor.elektrameter_zonnepanelen_afgenomen_energie"
}
PREFIX="sensor.energiecentrale_"
def defaults():
    return {"publiceer_mqtt":False,"tijdzone":"Europe/Amsterdam",**SOURCES}

def validate(data):
    clean=defaults()
    if not isinstance(data,dict):raise ValueError("Ongeldige dagtellerconfiguratie")
    clean["publiceer_mqtt"]=data.get("publiceer_mqtt") is True
    clean["tijdzone"]=data.get("tijdzone",clean["tijdzone"])
    try:ZoneInfo(clean["tijdzone"])
    except Exception:raise ValueError("Ongeldige tijdzone dagtellers")
    for key in SOURCES:
        value=data.get(key,clean[key])
        if not isinstance(value,str) or not re.fullmatch(r"sensor\.[a-z0-9_]+",value) or value==PREFIX+key:
            raise ValueError("Ongeldige bron dagteller: "+key)
        if value in [PREFIX+k for k in SOURCES]:raise ValueError("Een dagteller mag geen bron van een dagteller zijn")
        clean[key]=value
    return clean

def energy(state):
    if state is None:return None
    try:
        v=float(state.state);unit=state.attributes.get("unit_of_measurement")
        if not math.isfinite(v) or v<0 or unit not in ("kWh","Wh","MWh"):return None
        return v*{"Wh":0.001,"kWh":1,"MWh":1000}[unit]
    except (ValueError,TypeError,AttributeError):return None

def delta(last,value):
    # Same periodic-reset convention as HA utility_meter.
    return value-last if value>=last else value

def legacy_meter(state,source):
    if state is None:return False
    a=state.attributes
    return not a.get("energiecentrale_dagteller") and (a.get("source")==source or a.get("meter_period")=="daily")

def snapshot_state(key,value,record,source_state):
    unit=source_state.attributes.get("unit_of_measurement","kWh") if source_state else record.get("unit","kWh")
    scale={"Wh":1000,"kWh":1,"MWh":0.001}.get(unit,1)
    if unit not in ("Wh","kWh","MWh"):unit="kWh"
    return {"entity_id":PREFIX+key,"state":"unavailable" if value is None else str(round(value*scale,6)),
            "attributes":{"unit_of_measurement":unit,"device_class":"energy","state_class":"total_increasing",
                          "source":record["source"],"meter_period":"daily","last_reset":record["day"],
                          "energiecentrale_dagteller":True,"dagstand_volledig":record["complete"],
                          "status": "volledig" if record["complete"] else "onvolledig: geen bevestigde beginstand"}}

class DailyMeters:
    def __init__(self,config,ha,path=FILE):
        self.config=validate(config);self.ha=ha;self.path=path
        self.tz=ZoneInfo(self.config["tijdzone"]);self.blocked=set()
        try:
            self.data=json.loads(path.read_text(encoding="utf-8"))
            if not isinstance(self.data,dict):self.data={}
        except (OSError,ValueError):self.data={}
        self.history_attempts=set()

    def save(self):
        self.path.parent.mkdir(parents=True,exist_ok=True)
        tmp=self.path.with_suffix(".tmp")
        with tmp.open("w",encoding="utf-8") as f:
            json.dump(self.data,f,ensure_ascii=False);f.flush();os.fsync(f.fileno())
        os.replace(tmp,self.path)

    def history(self,source,now,live):
        """Rebuild from Recorder at local midnight, only when no saved baseline exists."""
        midnight=datetime.combine(now.date(),time.min,self.tz)
        path="/history/period/"+urllib.parse.quote(midnight.isoformat(),safe="")+"?"+urllib.parse.urlencode({
            "filter_entity_id":source,"end_time":now.isoformat()})
        try:
            series=self.ha(path,timeout=10)
            valid=[]
            for row in (series[0] if series else []):
                val=energy(SimpleNamespace(state=row.get("state"),attributes=row.get("attributes",{})))
                if val is None:continue
                stamp=datetime.fromisoformat(row.get("last_updated",row.get("last_changed")).replace("Z","+00:00"))
                valid.append((stamp,val))
            if not valid:return None
            valid.sort(key=lambda t:t[0])
            # Core returns the state at start time when Recorder has one.
            first,val=valid[0];complete=first<=midnight+timedelta(seconds=1)
            total=0.0;last=val
            for _,value in valid[1:]:
                total+=delta(last,value);last=value
            total+=delta(last,live)
            return total,complete
        except Exception:
            return None

    def update(self,states,now=None):
        now=now or datetime.now(self.tz)
        day=now.astimezone(self.tz).date().isoformat()
        before=deepcopy(self.data);dashboard={};mqtt={}
        for key in SOURCES:
            source=self.config[key];s=states.get(source);live=energy(s)
            old=states.get(PREFIX+key);old_active=legacy_meter(old,source) and (energy(old) is not None or not self.config["publiceer_mqtt"])
            old_value=energy(old) if old_active else None
            record=self.data.get(key)
            same=bool(record and record.get("source")==source and record.get("day")==day)
            if old_active and old_value is not None and old.attributes.get("source",source)==source:
                # The existing utility meter is authoritative until it is removed.
                reset=old.attributes.get("last_reset")
                if reset:
                    try:
                        if datetime.fromisoformat(str(reset).replace("Z","+00:00")).astimezone(self.tz).date().isoformat()!=day:old_value=None
                    except ValueError:pass
                if old_value is not None and live is not None:
                    record={"source":source,"day":day,"value":old_value,"last":live,
                            "unit":s.attributes.get("unit_of_measurement","kWh"),"complete":True}
                    self.data[key]=record
                    if key not in self.blocked:LOG.info("Bestaande dagstand overgenomen: %s",key)
                    self.blocked.add(key)
                    dashboard[PREFIX+key]=snapshot_state(key,old_value,record,s)
                    continue
            if old_active:
                # Never publish a competing MQTT meter while YAML is present.
                if key not in self.blocked:LOG.warning("Oude dagteller nog aanwezig: %s",key)
                self.blocked.add(key)
            else:self.blocked.discard(key)
            if not same:
                record={"source":source,"day":day,"value":0.0,"last":None,"unit":"kWh","complete":False}
                if live is not None:
                    attempt=(key,day,source)
                    recovered=self.history(source,now,live) if attempt not in self.history_attempts else None
                    self.history_attempts.add(attempt)
                    # No fabricated midnight consumption if Recorder has no baseline.
                    if recovered:record["value"],record["complete"]=recovered
                    record["last"]=live
                    record["unit"]=s.attributes.get("unit_of_measurement","kWh")
                self.data[key]=record
            elif live is not None:
                if record["last"] is None:
                    attempt=(key,day,source)
                    if attempt not in self.history_attempts:
                        recovered=self.history(source,now,live);self.history_attempts.add(attempt)
                        if recovered:record["value"],record["complete"]=recovered
                    record["last"]=live
                else:
                    record["value"]+=delta(record["last"],live);record["last"]=live
                record["unit"]=s.attributes.get("unit_of_measurement","kWh")
            state=snapshot_state(key,record["value"] if live is not None else None,record,s)
            # If old state is still live but its reset is not yet confirmed, the
            # old Home Assistant meter remains authoritative in the dashboard.
            if not old_active:dashboard[PREFIX+key]=state;mqtt[PREFIX+key]=state
        if before!=self.data:self.save()
        return dashboard,mqtt
