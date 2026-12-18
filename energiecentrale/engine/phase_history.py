"""Read-only, persistent physical-phase import/export history (Wh)."""
from __future__ import annotations
import datetime as dt
import json
import logging
import math
import os
import re
import threading
import time
import urllib.parse
from pathlib import Path
from zoneinfo import ZoneInfo
from .configuration import configured_phase

LOG=logging.getLogger("energiecentrale.fasehistorie")
ZONE=ZoneInfo("Europe/Amsterdam")
FILE=Path("/data/energiecentrale_fasehistorie.json")
PHASES=("L1","L2","L3")
DIRECTIONS={"in":"p1_afname","out":"p1_teruglevering"}

def power(value,unit):
    unit=str(unit or "").strip().lower()
    if unit not in ("w","kw"):return None
    try:
        n=float(value)*(1000 if unit=="kw" else 1)
        return n if math.isfinite(n) and n>=0 else None
    except (ValueError,TypeError):return None

def reading(state):
    if state is None:return None
    return power(state.state,state.attributes.get("unit_of_measurement"))

def voltage(states,phase):
    pattern=r"(?:^|[_.])(?:l|fase_?|phase_?)"+phase[1]+r"(?:_|$)"
    found=[]
    for eid,s in states.items():
        if not (eid.startswith("sensor.") and "p1" in eid and re.search(pattern,eid) and s.attributes.get("unit_of_measurement")=="V"):continue
        try:
            v=float(s.state)
            if math.isfinite(v) and v>=0:found.append(v)
        except (ValueError,TypeError):pass
    return found[0] if len(found)==1 else None

def add_interval(buckets,start,end,watts):
    """Integrate a known constant power over UTC-hour bins, preserving coverage."""
    if watts is None or end<=start:return
    while start<end:
        hour=int(start//3600)*3600
        stop=min(end,hour+3600)
        bucket=buckets.setdefault(str(hour),[0.0,0.0])
        bucket[0]+=(stop-start)*watts/3600
        bucket[1]+=stop-start
        start=stop

def date_start(now):
    return dt.datetime.combine(dt.datetime.fromtimestamp(now,ZONE).date(),dt.time.min,ZONE).timestamp()

def bucket_sum(buckets,start,end):
    values=[buckets[str(k)] for k in range(int(start//3600)*3600,int(math.ceil(end/3600))*3600,3600) if str(k) in buckets]
    return (sum(v[0] for v in values)/1000,sum(v[1] for v in values)) if values else (None,0.0)

class PhaseHistory:
    def __init__(self,controller,ha,path=FILE):
        self.controller=controller;self.ha=ha;self.path=path
        self.lock=threading.RLock();self.stop_event=threading.Event()
        self.current={};self.last_save=0
        try:
            self.data=json.loads(path.read_text(encoding="utf-8"))
            if not isinstance(self.data,dict):self.data={}
        except (OSError,ValueError):self.data={}
        self.thread=threading.Thread(target=self.run,name="fasehistorie",daemon=True)
        self.thread.start()

    def mappings(self):
        rows=self.controller.data.get("config",{}).get("fasen",[])
        mapped={}
        for row in rows:
            phase=configured_phase(row)
            if phase in PHASES and phase not in mapped:
                mapped[phase]={kind:row.get(key) for kind,key in DIRECTIONS.items()}
            elif phase in mapped:
                mapped[phase]=None
        return {k:v for k,v in mapped.items() if v}

    def save(self):
        self.path.parent.mkdir(parents=True,exist_ok=True)
        temporary=self.path.with_suffix(".tmp")
        with temporary.open("w",encoding="utf-8") as f:
            json.dump(self.data,f,separators=(",",":"));f.flush();os.fsync(f.fileno())
        os.replace(temporary,self.path)

    def backfill(self,source,unit,start,end,buckets):
        """One read-only Recorder request on startup; unavailable states create gaps."""
        if start>=end:return
        utc=lambda v:dt.datetime.fromtimestamp(v,dt.timezone.utc).isoformat()
        route="/history/period/"+urllib.parse.quote(utc(start),safe="")+"?"+urllib.parse.urlencode({
            "filter_entity_id":source,"end_time":utc(end),"minimal_response":"","no_attributes":""})
        try:
            rows=self.ha(route,timeout=12)
            series=rows[0] if isinstance(rows,list) and rows else []
            points=[]
            for row in series:
                try:
                    stamp=dt.datetime.fromisoformat((row.get("last_updated") or row["last_changed"]).replace("Z","+00:00")).timestamp()
                    points.append((stamp,power(row.get("state"),unit)))
                except (KeyError,ValueError,TypeError):continue
            points.sort(key=lambda t:t[0])
            cursor=start;previous=None
            for stamp,value in points:
                if stamp<=start:previous=value;continue
                if stamp>end:break
                add_interval(buckets,cursor,stamp,previous)
                cursor=stamp;previous=value
            add_interval(buckets,cursor,end,previous)
        except Exception as exc:
            LOG.info("Recorder-fasehistorie niet beschikbaar (%s)",type(exc).__name__)

    def run(self):
        restored=set()
        while not self.stop_event.is_set():
            try:
                now=time.time();online=self.controller.hass.online
                states=self.controller.hass.states.copy() if online else {}
                mapping=self.mappings()
                for phase,sources in mapping.items():
                    for kind,source in sources.items():
                        key=phase+":"+kind
                        state=states.get(source);watts=reading(state)
                        if not source:continue
                        with self.lock:
                            record=self.data.get(key)
                            if not isinstance(record,dict) or record.get("source")!=source:
                                record={"source":source,"buckets":{},"cursor":None,"last":None}
                                self.data[key]=record
                            cursor=record.get("cursor");token=(key,source)
                            if token not in restored and watts is None:continue
                            needs_restore=token not in restored
                            if needs_restore:restored.add(token)
                        if needs_restore:
                            # Restore only uncovered time, and at most one day on first use.
                            start=max(float(cursor or date_start(now)),now-7*86400)
                            recovered={}
                            self.backfill(source,state.attributes.get("unit_of_measurement"),start,now,recovered)
                            with self.lock:
                                for hour,v in recovered.items():
                                    prior=record["buckets"].setdefault(hour,[0.0,0.0]);prior[0]+=v[0];prior[1]+=v[1]
                                record["cursor"]=now;record["last"]=watts
                        else:
                            with self.lock:
                                if cursor is not None and 0<now-cursor<=15 and watts is not None:
                                    add_interval(record["buckets"],cursor,now,record.get("last"))
                                record["cursor"]=now;record["last"]=watts
                with self.lock:
                    self.current={}
                    for phase in PHASES:
                        sources=mapping.get(phase,{})
                        self.current[phase]={"in_w":reading(states.get(sources.get("in"))),"out_w":reading(states.get(sources.get("out"))),"voltage":voltage(states,phase)}
                    if now-self.last_save>=60:
                        cutoff=now-367*86400
                        for r in self.data.values():
                            if isinstance(r,dict) and isinstance(r.get("buckets"),dict):
                                r["buckets"]={k:v for k,v in r["buckets"].items() if int(k)+3600>=cutoff}
                        self.save();self.last_save=now
            except Exception:
                LOG.exception("Fasehistorie niet bijgewerkt")
            self.stop_event.wait(5)

    def close(self):
        self.stop_event.set()
        self.thread.join(timeout=2)
        with self.lock:
            self.save()

    def values(self,phase,start,end):
        result={}
        for kind in DIRECTIONS:
            r=self.data.get(phase+":"+kind,{})
            value,covered=bucket_sum(r.get("buckets",{}),start,end)
            result[kind+"_kwh"]=round(value,4) if value is not None else None
            result[kind+"_coverage"]=round(min(1,covered/max(1,end-start)),3)
        return result

    def snapshot(self):
        now=time.time();start=date_start(now);result={}
        with self.lock:
            for phase in PHASES:
                eid="sensor.energiecentrale_"+phase.lower()+"_fase_overzicht"
                values=self.current.get(phase,{})
                result[eid]={"entity_id":eid,"state":"on" if values.get("in_w") is not None and values.get("out_w") is not None else "unavailable",
                    "attributes":{**values,**self.values(phase,start,now),"day":dt.datetime.fromtimestamp(now,ZONE).date().isoformat()}}
        return result

    def history(self,phase,period):
        if phase not in PHASES or period not in ("24h","7d","30d","365d"):raise ValueError("Ongeldige fase of periode")
        now=time.time();rows=[]
        if period=="24h":
            hour=int(now//3600)*3600
            spans=[(hour-i*3600,min(hour+(1-i)*3600,now)) for i in range(23,-1,-1)]
        else:
            count=int(period[:-1]);today=dt.datetime.fromtimestamp(now,ZONE).date()
            start_day=today-dt.timedelta(days=count-1)
            spans=[]
            for i in range(count):
                d=start_day+dt.timedelta(days=i)
                spans.append((dt.datetime.combine(d,dt.time.min,ZONE).timestamp(),
                    min(dt.datetime.combine(d+dt.timedelta(days=1),dt.time.min,ZONE).timestamp(),now)))
        with self.lock:
            for start,end in spans:
                if end<=start:continue
                rows.append({"time":dt.datetime.fromtimestamp(start,ZONE).isoformat(),**self.values(phase,start,end)})
        return {"phase":phase,"period":period,"rows":rows}
