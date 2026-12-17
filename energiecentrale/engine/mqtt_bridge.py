"""MQTT Discovery for the existing HA entity IDs; no registry mutation."""
import os,json,logging,threading,urllib.request,urllib.error
from paho.mqtt import client as mqtt
from .mqtt_presentation import discovery_presentation
LOG=logging.getLogger("energiecentrale.mqtt")
ROOT="energiecentrale/accu"

def broker_settings(local):
    """Use explicit local settings when supplied; otherwise ask Supervisor."""
    if local.get("host","").strip():
        return {"host":local["host"].strip(),"port":int(local.get("port",1883)),
                "username":local.get("username",""),"password":local.get("password",""),
                "ssl":bool(local.get("tls",False)),"protocol":"3.1.1"}
    token=os.environ.get("SUPERVISOR_TOKEN","")
    if not token:raise RuntimeError("Geen Supervisor-token")
    req=urllib.request.Request("http://supervisor/services/mqtt",headers={"Authorization":"Bearer "+token})
    with urllib.request.urlopen(req,timeout=10) as f:
        response=json.load(f)
    service=response.get("data",response)
    if not service.get("host"):raise RuntimeError("Geen MQTT-service gevonden")
    return service


class MQTTBridge:
    def __init__(self,owner,root=ROOT,client_id="energiecentrale-accu"):
        self.root=root;self.client_id=client_id
        self.owner=owner;self.connected=threading.Event();self.cache={};self.configs={};self.commands={}
        self.client=None
        self.stop_event=threading.Event()
        self.worker=threading.Thread(target=self.connect,name="mqtt-discovery",daemon=True)
        self.worker.start()

    def connect(self):
        while not self.stop_event.is_set():
            try:
                local=self.owner.data.get("mqtt") or {}
                s=broker_settings(local)
                if self.stop_event.is_set():return
                c=mqtt.Client(mqtt.CallbackAPIVersion.VERSION2,client_id=self.client_id,
                              protocol=mqtt.MQTTv31 if s.get("protocol")=="3.1" else mqtt.MQTTv311)
                if s.get("username"):c.username_pw_set(s["username"],s.get("password"))
                if s.get("ssl"):c.tls_set()
                c.will_set(self.root+"/availability","offline",qos=1,retain=True)
                c.on_connect=self.on_connect;c.on_disconnect=self.on_disconnect;c.on_message=self.on_message
                c.on_connect_fail=self.on_connect_fail
                c.reconnect_delay_set(min_delay=1,max_delay=30)
                self.client=c
                c.connect_async(s["host"],int(s.get("port",1883)),60);c.loop_start()
                LOG.info("MQTT-verbinding voorbereid via %s", "handmatige brokerconfiguratie" if local.get("host") else "Supervisor")
                return
            except urllib.error.HTTPError as exc:
                LOG.warning("MQTT-service niet beschikbaar (HTTP %s); stel de broker in via Configuratie. Nieuwe poging over 30 s",exc.code)
            except Exception as exc:
                LOG.warning("MQTT-verbinding niet beschikbaar (%s); nieuwe poging over 30 s",type(exc).__name__)
            self.stop_event.wait(30)

    def on_connect_fail(self,c,u):
        LOG.warning("MQTT-broker niet bereikbaar; opnieuw verbinden")

    def on_connect(self,c,u,flags,reason,properties):
        if reason.is_failure:
            LOG.warning("MQTT-broker heeft verbinding geweigerd (%s)",reason)
            return
        LOG.info("MQTT verbonden; Discovery wordt gepubliceerd")
        self.cache.clear();self.configs.clear();self.connected.set()
        if self.root==ROOT:c.subscribe(self.root+"/set/+",qos=1)

    def on_disconnect(self,c,u,flags,reason,properties):
        self.connected.clear()

    def on_message(self,c,u,msg):
        if msg.retain or not self.owner.writes_allowed():return
        eid=self.commands.get(msg.topic)
        if not eid:return
        try:
            domain=eid.split(".",1)[0];v=msg.payload.decode("utf-8")
            params={"entity_id":eid}
            if domain=="number":action="set_value";params["value"]=float(v)
            elif domain=="select":action="select_option";params["option"]=v
            elif domain=="switch" and v in ("on","off"):action="turn_"+v
            elif domain=="button" and v=="PRESS":action="press"
            else:return
            # Schedule in the engine loop, never block MQTT's network thread.
            import asyncio
            future=asyncio.run_coroutine_threadsafe(self.owner.action(domain,action,params),self.owner.loop)
            def checked(f):
                try:f.result()
                except Exception as exc:LOG.warning("MQTT-opdracht niet bevestigd (%s)",type(exc).__name__)
            future.add_done_callback(checked)
        except Exception:
            LOG.warning("Ongeldige MQTT-opdracht")

    def send(self,topic,payload):
        if self.cache.get(topic)!=payload:
            self.client.publish(topic,payload,qos=1,retain=True);self.cache[topic]=payload

    def publish(self,snapshot):
        if not self.client or not self.connected.is_set():return
        if not snapshot:
            self.send(self.root+"/availability","offline");return
        for eid,s in snapshot.items():
            domain,obj=eid.split(".",1)
            key=domain+"_"+obj
            base=self.root+"/"+key
            attrs={k:v for k,v in s["attributes"].items() if v is not None}
            config={**discovery_presentation(eid,self.owner.data.get("config",{})),
                    "unique_id":"energiecentrale_"+key,"default_entity_id":eid,
                    "availability":[{"topic":self.root+"/availability"},{"topic":base+"/available"}],
                    "availability_mode":"all","json_attributes_topic":base+"/attributes"}
            if domain!="button":config["state_topic"]=base+"/state"
            if domain in ("sensor","number"):
                if attrs.get("unit_of_measurement"):config["unit_of_measurement"]=attrs["unit_of_measurement"]
            if domain in ("sensor","binary_sensor") and attrs.get("device_class"):config["device_class"]=attrs["device_class"]
            if domain=="sensor" and attrs.get("state_class"):config["state_class"]=attrs["state_class"]
            if domain in ("binary_sensor","switch"):config.update(payload_on="on",payload_off="off")
            if domain in ("number","select","switch","button"):
                topic=self.root+"/set/"+key
                config["command_topic"]=topic;self.commands[topic]=eid
                if domain=="number":config.update(min=attrs.get("min",0),max=attrs.get("max",2500),step=attrs.get("step",50),mode="box")
                if domain=="select":config["options"]=attrs.get("options",[])
                if domain=="button":config["payload_press"]="PRESS"
            conf=json.dumps(config,ensure_ascii=False,sort_keys=True)
            topic=f"homeassistant/{domain}/energiecentrale/{key}/config"
            if self.configs.get(topic)!=conf:
                self.client.publish(topic,conf,qos=1,retain=True);self.configs[topic]=conf
            self.send(base+"/available","online" if domain=="button" or s["state"]!="unavailable" else "offline")
            self.send(base+"/attributes",json.dumps(attrs,ensure_ascii=False,sort_keys=True))
            if domain!="button" and s["state"]!="unavailable":self.send(base+"/state",s["state"])
        self.send(self.root+"/availability","online")

    def close(self):
        self.stop_event.set()
        self.worker.join(timeout=12)
        if self.client:
            if self.connected.is_set():
                try:self.client.publish(self.root+"/availability","offline",qos=1,retain=True).wait_for_publish(2)
                except Exception:pass
            self.client.disconnect();self.client.loop_stop()
