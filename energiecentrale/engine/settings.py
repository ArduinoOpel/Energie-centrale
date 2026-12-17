"""Live regulator settings; defaults match 1.2.2."""
from dataclasses import dataclass
import math

@dataclass(frozen=True)
class Setting:
    label: str
    default: float
    minimum: float
    maximum: float
    step: float
    unit: str | None

SETTINGS={
    "regelinterval":Setting("Regelinterval",10,2,60,1,"s"),
    "doel_netvermogen":Setting("Gewenst netvermogen (afname)",5,0,100,1,"W"),
    "hysterese":Setting("Hysterese (oude-compatibiliteit)",10,0,100,1,"W"),
    "hysterese_ontladen":Setting("Toegestane netafname bij ontladen per fase",10,0,100,1,"W"),
    "hysterese_laden":Setting("Toegestane netafname bij laden per fase",10,0,100,1,"W"),
    "max_laadvermogen":Setting("Maximum laadvermogen per fase",2500,0,2500,50,"W"),
    "max_ontlaadvermogen":Setting("Maximum ontlaadvermogen per fase",2500,0,2500,50,"W"),
    "opstartvertraging":Setting("Opstartvertraging regelaar",20,5,120,1,"s"),
    "modbus_timeout":Setting("Modbus commando-time-out",12,3,30,1,"s"),
    "readback_eerste_wachttijd":Setting("Eerste Modbus terugleeswachttijd",1,0.5,3.5,0.5,"s"),
    "readback_pogingen":Setting("Modbus terugleespogingen",3,1,5,1,None),
    "meetleeftijd":Setting("Maximale meetleeftijd",30,10,120,1,"s"),
    "laadpaal_rustgrens":Setting("Laadpaal rustgrens (niet meer gebruikt)",5,0,25,1,"W"),
}
def defaults():
    return {key:spec.default for key,spec in SETTINGS.items()}

def valid_value(key,value):
    spec=SETTINGS[key]
    try:
        v=float(value)
        if not math.isfinite(v) or not spec.minimum<=v<=spec.maximum:
            return None
        if abs((v-spec.minimum)/spec.step-round((v-spec.minimum)/spec.step))>1e-6:
            return None
        return v
    except (ValueError,TypeError):
        return None

def in_rest_zone(net,settings,mode=None):
    if mode in ('charge','discharge'):
        key='hysterese_laden' if mode=='charge' else 'hysterese_ontladen'
        return 0 < net <= settings.get(key,settings['hysterese'])
    return 0 <= net <= min(settings.get('hysterese_laden',10),settings.get('hysterese_ontladen',10))
