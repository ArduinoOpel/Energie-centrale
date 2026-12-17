import asyncio
import math
import time
import logging

from .settings import defaults, in_rest_zone
from .export_policy import net_text, quantize, local_target, allocate

class HomeAssistantError(RuntimeError):
    pass

DOMAIN = "energie_balans"
_LOGGER = logging.getLogger(__name__)
PLATFORMS = ["sensor", "binary_sensor"]

def read_w(hass, entity):
    s = hass.states.get(entity)
    if s is None:
        raise ValueError(f"{entity}: ontbreekt")
    value = float(s.state)
    unit = str(s.attributes.get("unit_of_measurement", "")).lower()
    if unit not in ("w", "kw") or not math.isfinite(value):
        raise ValueError(f"{entity}: ongeldige meetwaarde")
    stamp = getattr(s, "last_reported", s.last_updated).timestamp()
    return value * (1000 if unit == "kw" else 1), stamp

class Phase:
    def __init__(self, hass, n, config):
        self.config = config
        self.hass = hass
        self.n = n
        self.lock = asyncio.Lock()
        self.mode = "auto"
        self.status = "Opstartvertraging"
        self.last = 0
        self.entities = []
        self.pending_request = None
        self.request_sequence = 0
        self.settings = config.get("settings",defaults())
        self.manual_power = {"charge": 2500, "discharge": 2500}
        self.coordinator = config["coordinator"]
        self.force = "force_mode"
        self.link = "link"
        self.rs = "rs485_control_mode"
        self.charge = "set_charge_power"
        self.discharge = "set_discharge_power"
        self.pin = config["p1_afname"]
        self.pout = config["p1_teruglevering"]
        self.meter = config["accumeter"]
        self.sign = config["accumeter_teken"]
        self.ev = config.get("laadpaalmeter_fase","")
        self.last_ev_w=None
        self.ev_idle=False
        self.last_ev_stamp=0
        self.last_physical_net=None
        self.peers=[]
        self.last_urgent_stamp=0
        self.zero_hold_disabled=set()
        self.zero_hold_at=0
        self.pending_output=None

    def state(self, entity):
        c = self.coordinator
        ok = c.last_update_success and "control" not in c.failed
        if entity == self.link:
            return "on" if ok else "off"
        if not ok:
            return None
        value = getattr(c.device.control, entity)
        if entity == self.rs:
            return "on" if value == 21930 else "off"
        if entity == self.force:
            return {0:"standby",1:"charge",2:"discharge"}.get(value)
        return value

    def publish(self, message):
        self.status = message
        for entity in self.entities:
            entity.async_write_ha_state()

    def allowed(self):
        # Auto only: a trustworthy per-phase EV measurement is required,
        # regardless of the power drawn by the car.
        try:
            self.ev_w()
            return True
        except (ValueError,TypeError,AttributeError):
            return False

    def ev_w(self):
        if not self.ev:
            raise ValueError("Laadpaal-fasemeter niet ingesteld; herconfigureer integratie")
        w,t=read_w(self.hass,self.ev)
        if w<0:
            raise ValueError("Laadpaal-fasemeting ongeldig")
        # A report on any valid phase refreshes the shared meter heartbeat.
        # Its value never replaces the actual reading of another phase.
        now=time.time()
        stamps=[t]
        idle=0<=w<=5
        for peer in self.peers:
            if peer is self:
                continue
            if not peer.ev:
                idle=False
                continue
            try:
                other,stamp=read_w(self.hass,peer.ev)
                if other>=0 and 0<=now-stamp:
                    stamps.append(stamp)
                    idle=idle and other<=5
                else:
                    idle=False
            except (ValueError,TypeError,AttributeError):
                idle=False
        t=max(stamps)
        # Inactive meters may report only occasionally. Keep the existing
        # strict freshness and synchronization checks whenever any phase
        # indicates charging or a phase value is invalid.
        self.ev_idle=idle
        max_age=max(120,self.settings["meetleeftijd"]) if idle else self.settings["meetleeftijd"]
        if not 0<=now-t<=max_age:
            raise ValueError("Laadpaal-fasemeting ongeldig of verouderd")
        return w,t

    def measurements(self):
        a,ta=read_w(self.hass,self.pin)
        b,tb=read_w(self.hass,self.pout)
        c,tc=read_w(self.hass,self.meter)
        ev,te=self.ev_w()
        now=time.time()
        fresh=lambda t:0<=now-t<=self.settings["meetleeftijd"]
        if a<0 or b<0 or not fresh(tc) or not (fresh(ta) or fresh(tb)) or (a>0 and not fresh(ta)) or (b>0 and not fresh(tb)):
            raise ValueError("Verouderde of ongeldige meting")
        # Never subtract a stale EV reading from a newer P1 measurement.
        # Both meter streams must be close enough in time for safe compensation.
        p1_stamp=max([t for v,t in ((a,ta),(b,tb)) if v>0] or [max(ta,tb)])
        if not self.ev_idle and abs(te-p1_stamp)>5:
            raise ValueError("Laadpaal- en P1-fasemeting niet gelijktijdig")
        self.last_ev_w=ev
        self.last_ev_stamp=te
        self.last_physical_net=a-b
        return a-b-ev,c*self.sign,ta,tb,tc,a,b

    def net_status(self,net):
        if self.last_ev_w is None or self.last_physical_net is None:
            return net_text(net)
        return f"{net_text(self.last_physical_net)} (P1) · laadpaal {self.last_ev_w:.0f} W · regeling: {net_text(net)}"

    def soc(self):
        c=self.coordinator
        try:
            if "battery" in c.failed or not c.last_update_success:
                return None
            if time.monotonic()-c.battery_updated_at>max(30,2*self.config.get("poll_snel_s",10)):
                return None
            value=float(c.device.battery.battery_soc)
            return value if math.isfinite(value) and 0<=value<=100 else None
        except (AttributeError,TypeError,ValueError):
            return None

    def pv_active(self):
        try:
            watts,stamp=read_w(self.hass,self.config.get("zonnepanelen_totaal","sensor.elektrameter_zonnepanelen_actief_vermogen"))
            return watts>0 and 0<=time.time()-stamp<=self.settings["meetleeftijd"]
        except (ValueError,TypeError,AttributeError,KeyError):
            return False

    def pv_ready(self):
        return self.pv_active() and self.caps()[0]>0 and "charge" not in self.zero_hold_disabled

    async def wake_zero_charge(self,net):
        c=self.coordinator
        report=await asyncio.wait_for(c.device.async_poll(("control",)),timeout=self.settings["modbus_timeout"])
        c._record(report)
        c.async_update_listeners()
        if "control" not in report.updated or self.state(self.rs)!="on" or self.state(self.force)!="standby":
            raise HomeAssistantError("PV-gereed: control niet bevestigd")
        if self.state(self.charge)!=0:
            await self.command(self.charge,"number","set_value","value",0,lambda:self.state(self.charge)==0)
        if self.state(self.charge)!=0 or self.state(self.force)!="standby" or self.state(self.rs)!="on" or not self.pv_ready():
            return
        _,c,ta,tb,tc,a,b=self.measurements()
        if abs(c)>20 or not self.control_sample_fresh(ta,tb,tc,a,b):
            return
        await self.select("charge")
        self.zero_hold_at=time.time()
        self.publish(f"Auto gereed: laden · 0 W · PV actief · {self.net_status(net)}")

    def discharge_blocked(self):
        # Never invent a minimum SOC. Read the device's configured cutoff
        # where exposed, or its own low-SOC protection indication on EV3.
        soc=self.soc()
        if soc is None:
            return False
        try:
            cutoff=float(self.state("discharging_cutoff_capacity"))
            if math.isfinite(cutoff) and 0<=cutoff<=100 and soc<=cutoff:
                return True
        except (ValueError,TypeError,AttributeError):
            pass
        try:
            return bool(int(self.coordinator.device.battery.pack_protection_2)&2)
        except (ValueError,TypeError,AttributeError):
            return False

    def caps(self):
        def cap(reg,setting):
            try:
                value=float(self.state(reg))
                return max(0,min(2500,value,self.settings[setting])) if math.isfinite(value) else 0
            except (TypeError,ValueError):
                return 0
        charge=0 if self.soc()==100 else cap("max_charge_power","max_laadvermogen")
        discharge=cap("max_discharge_power","max_ontlaadvermogen") if self.allowed() and not self.discharge_blocked() else 0
        return charge,discharge

    def measurements_ready(self,ta,tb,tc,a,b):
        # Wait for genuinely new P1 and battery readings after a command.
        # EV power is independently time-checked in measurements(); it does
        # not change because of our battery register write.
        grens=self.last+0.5
        return tc>grens and (ta>grens or tb>grens) and (a==0 or ta>grens) and (b==0 or tb>grens)

    def control_sample_fresh(self,ta,tb,tc,a,b):
        now=time.time()
        active=[t for value,t in ((a,ta),(b,tb)) if value>0] or [max(ta,tb)]
        return now-tc<=10 and all(now-t<=10 and abs(t-tc)<=5 for t in active)

    def output_increase_ready(self,current,requested,actual,c,ta,tb,tc,a,b):
        """A new increase may follow only after measured output AND P1 catch up.

        Register readback is not proof of inverter output. Never delay a
        decreased setpoint, direction change or explicit manual command.
        """
        pending=self.pending_output
        if pending is None or pending[0]!=current:
            return True
        mode,watts,issued,reached=pending
        signed=watts if mode=="charge" else -watts
        if tc>issued and abs(c-signed)<=35:
            if reached is None:
                reached=tc
                self.pending_output=(mode,watts,issued,reached)
            p1=min([t for v,t in ((a,ta),(b,tb)) if v>0] or [max(ta,tb)])
            if p1>=reached:
                self.pending_output=None
                return True
        elif reached is not None:
            self.pending_output=(mode,watts,issued,None)
        return requested<=actual

    def auto_decision(self,net,c,current,planned):
        charge_cap,discharge_cap=self.caps()
        margin=max(0,min(self.settings["doel_netvermogen"], self.settings.get("hysterese_ontladen",10)))
        target=local_target(net-c,charge_cap,discharge_cap,margin)
        if planned is not None:
            target=max(target,max(-discharge_cap,min(charge_cap,planned)))
        if net<0 and target<0:
            target=max(target,quantize(c-net+margin,charge_cap,discharge_cap))
        safe_discharge=self.discharge_load_limit()
        safe_charge=self.charge_surplus_limit(planned)
        if target>0:
            target=min(target,safe_charge)
        if target<0:
            target=max(target,-safe_discharge)
        current_target=(self.state(self.charge) or 0) if current=="charge" else -(self.state(self.discharge) or 0) if current=="discharge" else 0
        rest=(net>=0 and (net==0 or in_rest_zone(net,self.settings,current)) and
              (planned is None or planned==current_target) and
              -min(discharge_cap,safe_discharge)<=current_target<=min(charge_cap,safe_charge) and
              not (current=="charge" and charge_cap==0) and not (current=="discharge" and discharge_cap==0))
        return target,current_target,rest,charge_cap,discharge_cap

    def urgent_net_violation(self, planned=None):
        """Check each second for a new actionable correction in either direction."""
        try:
            if self.state(self.link)!="on" or self.state(self.rs)!="on":
                return False
            current=self.state(self.force)
            if current not in ("standby","charge","discharge"):
                return False
            net,c,ta,tb,tc,a,b=self.measurements()
            stamp=max(ta,tb,tc,self.last_ev_stamp)
            if current=="standby" and abs(c)<=20 and self.pv_ready() and self.control_sample_fresh(ta,tb,tc,a,b) and self.measurements_ready(ta,tb,tc,a,b):
                return True
            if stamp<=self.last_urgent_stamp:
                return False
            if not self.control_sample_fresh(ta,tb,tc,a,b):
                return current in ("charge","discharge")
            if current=="discharge" and self.discharge_blocked():
                return True
            if not self.measurements_ready(ta,tb,tc,a,b):
                # Stop promptly if a newer P1/EV report shows export during
                # discharge, even before the next battery sample arrives.
                return (current=="discharge" and net<0 and max(tb,self.last_ev_stamp)>self.last) or (current=="charge" and net>0 and max(ta,self.last_ev_stamp)>self.last)
            target,actual,rest,_,_=self.auto_decision(net,c,current,planned)
            zero_mismatch=self.zero_hold_failed(current,actual,c,net)
            actionable=zero_mismatch or (not rest and abs(target-actual)>=25)
            if current=="standby" and abs(c)>20:
                actionable=False
            if actionable:
                self.last_urgent_stamp=stamp
                return True
        except (ValueError,TypeError,AttributeError):
            pass
        return False

    def zero_hold_failed(self,current,actual,c,net):
        if actual!=0:
            return False
        wrong_output=(current=="discharge" and c< -20) or (current=="charge" and c>20)
        # Allow normal settling with no harmful net flow; do not allow
        # persistent output or export from a zero-discharge command.
        return wrong_output and (time.time()-self.zero_hold_at>=3 or (current=="discharge" and net<0) or (current=="charge" and net>50))

    async def hold_zero(self,current,net):
        reg=self.discharge if current=="discharge" else self.charge
        try:
            if self.state(reg)!=0:
                await self.command(reg,"number","set_value","value",0,lambda:self.state(reg)==0)
                self.zero_hold_at=time.time()
            label="ontladen" if current=="discharge" else "laden"
            self.publish(f"Auto gereed: {label} · 0 W · {self.net_status(net)}")
        except Exception:
            self.zero_hold_disabled.add(current)
            raise

    def status_mode(self,mode):
        label={"charge":"laden","discharge":"ontladen","standby":"stand-by"}.get(mode,"onbekend")
        power=self.state(self.charge if mode=="charge" else self.discharge) if mode in ("charge","discharge") else 0
        return f"{label} · {power if power is not None else 0:.0f} W"

    def export_note(self,net):
        if net>=0:
            return ""
        if len(self.peers)==3 and all(p.soc()==100 for p in self.peers):
            try:
                pv,t=read_w(self.hass,self.config.get("zonnepanelen_totaal","sensor.elektrameter_zonnepanelen_actief_vermogen"))
                if pv>0 and 0<=time.time()-t<=self.settings["meetleeftijd"]:
                    return " · PV actief, alle accu’s 100%"
            except (ValueError,TypeError,AttributeError):
                pass
        return " · overschot opvangen (capaciteit/meetvertraging)"

    def discharge_load_limit(self, margin=0, standby=False):
        net,meter,ta,tb,tc,a,b=self.measurements()
        now=time.time()
        # Do not combine old battery output with a newer P1 measurement.
        active_times=[t for value,t in ((a,ta),(b,tb)) if value>0] or [max(ta,tb)]
        if now-tc>10 or any(now-t>10 or abs(t-tc)>5 for t in active_times):
            return 0
        if standby and abs(meter)>20:
            return 0
        return max(0,math.floor((net-meter-margin)/50)*50)

    def charge_surplus_limit(self, planned=None, standby=False):
        """Round confirmed surplus up to one 50 W step: avoid export first.
        Without surplus charge is zero; cross-phase charging requires fresh
        shared measurements. At most one step of planned import is accepted."""
        net,meter,ta,tb,tc,a,b=self.measurements()
        now=time.time()
        active=[t for value,t in ((a,ta),(b,tb)) if value>0] or [max(ta,tb)]
        if now-tc>10 or any(now-t>10 or abs(t-tc)>5 for t in active):
            return 0
        if standby and abs(meter)>20:
            return 0
        local=max(0,math.ceil((meter-net)/50)*50)
        if planned is None or planned<=local or len(self.peers)!=3:
            return local
        try:
            rows=[]
            total_net=0
            extra_load=0
            for peer in self.peers:
                if peer.mode!="auto" or peer.pending_request is not None or peer.state(peer.link)!="on" or peer.state(peer.rs)!="on":
                    return local
                pn,pm,pa,pb,pc,ai,bi=peer.measurements()
                stamps=[t for value,t in ((ai,pa),(bi,pb)) if value>0] or [max(pa,pb)]
                if now-pc>10 or any(now-t>10 or abs(t-pc)>5 for t in stamps):
                    return local
                ev=peer.last_ev_w or 0
                total_net+=pn+ev
                extra_load+=ev
                rows.append((pn-pm,*peer.caps()))
            assigned=allocate(rows,max(0,min(self.settings["doel_netvermogen"], self.settings.get("hysterese_ontladen",10))),extra_load=extra_load)[self.peers.index(self)]
            aggregate=max(0,math.ceil((meter-total_net)/50)*50)
            return max(local,min(planned,assigned,aggregate))
        except (ValueError,TypeError,AttributeError):
            return local

    async def command(self, entity, domain, service, key, value, predicate):
        raw = {"standby":0,"charge":1,"discharge":2}[value] if entity == self.force else int(value)
        c = self.coordinator
        await asyncio.wait_for(c.async_write("control", entity, raw, schedule_refresh=False), timeout=self.settings["modbus_timeout"])
        # One writer/readback path: avoid the original duplicate scheduled poll.
        actual = None
        last_error = None
        for attempt in range(int(self.settings["readback_pogingen"])):
            # Fast first verification, but keep the original settling window
            # for a slowly responding battery. No repeated register writes.
            first=self.settings["readback_eerste_wachttijd"]
            delay=first if attempt==0 else max(0.5,3.5-first) if attempt==1 else 2
            await asyncio.sleep(delay)
            try:
                report = await asyncio.wait_for(c.device.async_poll(("control",)), timeout=self.settings["modbus_timeout"])
                c._record(report)
                c.async_update_listeners()
                if "control" in report.updated:
                    actual = getattr(c.device.control, entity)
                    if actual == raw:
                        self.last = time.time()
                        if self.mode=="auto":
                            if entity==self.force:
                                if value=="standby":
                                    self.pending_output=None
                                else:
                                    reg=self.charge if value=="charge" else self.discharge
                                    self.pending_output=(value,int(self.state(reg) or 0),self.last,None)
                            elif entity in (self.charge,self.discharge):
                                mode="charge" if entity==self.charge else "discharge"
                                if self.state(self.force)==mode:
                                    self.pending_output=(mode,raw,self.last,None)
                        else:
                            self.pending_output=None
                        return
            except Exception as exc:
                last_error = str(exc)
        raise HomeAssistantError(f"Modbus-readback niet bevestigd: {entity}, gevraagd {raw}, gelezen {actual}" + (f" ({last_error})" if last_error else ""))

    async def select(self, mode):
        if self.state(self.force) != mode:
            await self.command(self.force,"select","select_option","option",mode,lambda:self.state(self.force)==mode)

    async def guarded_power_start(self, mode, requested_w, automatic, planned=None):
        """Always confirm absolute power register before standby -> active."""
        c=self.coordinator
        reg=self.charge if mode=="charge" else self.discharge
        limit_reg="max_charge_power" if mode=="charge" else "max_discharge_power"
        setting="max_laadvermogen" if mode=="charge" else "max_ontlaadvermogen"
        label="Laden" if mode=="charge" else "Ontladen"
        report=await asyncio.wait_for(c.device.async_poll(("control",)),timeout=self.settings["modbus_timeout"])
        c._record(report)
        c.async_update_listeners()
        if "control" not in report.updated or self.state(self.rs)!="on" or self.state(self.force)!="standby":
            raise HomeAssistantError(f"{label} niet vrijgegeven: stand-by/control niet bevestigd")
        def safe_limit():
            try:
                hardware=float(self.state(limit_reg))
                if not math.isfinite(hardware):
                    return 0
                limit=max(0,min(2500,hardware,self.settings[setting]))
                if automatic:
                    if mode=="charge":
                        if self.soc()==100:
                            return 0
                        limit=min(limit,self.charge_surplus_limit(planned,standby=True))
                    else:
                        if self.discharge_blocked():
                            return 0
                        limit=min(limit,self.discharge_load_limit(max(0,min(self.settings["doel_netvermogen"], self.settings.get("hysterese_ontladen",10))),standby=True))
                return math.floor(limit/50)*50
            except (ValueError,TypeError,AttributeError):
                return 0
        target=math.floor(min(requested_w,safe_limit())/50)*50
        if target<50 or (mode=="discharge" and automatic and not self.allowed()):
            self.publish(f"{label} wacht: geen {'actueel zonneoverschot' if mode=='charge' and automatic else 'veilig beschikbaar vermogen'}")
            return False
        # Absolute register write, never increment the old setting.
        if self.state(reg)!=target:
            await self.command(reg,"number","set_value","value",target,lambda:self.state(reg)==target)
        # If written, command() has already confirmed the exact register via
        # a real readback. Otherwise the first poll confirmed it. Re-check the
        # measurements and cached confirmed mode/register immediately before start.
        if self.state(self.force)!="standby" or self.state(self.rs)!="on" or self.state(reg)!=target or safe_limit()<target or (mode=="discharge" and automatic and not self.allowed()):
            self.publish(f"{label} wacht: vermogen of actuele {'netmeting' if automatic else 'registerwaarde'} niet bevestigd")
            return False
        await self.select(mode)
        return True

    async def request(self, mode):
        """Show receipt immediately; finish current write, then newest queued command."""
        self.request_sequence += 1
        ticket=self.request_sequence
        self.pending_request=mode
        self.publish(f"Opdracht ontvangen: {mode} · wacht op Modbus-bevestiging")
        try:
            await self.cycle(mode,ticket=ticket)
        finally:
            if ticket==self.request_sequence:
                self.pending_request=None
                self.publish(self.status)

    async def cycle(self, requested=None, ticket=None, planned=None):
        async with self.lock:
            if ticket is not None and ticket!=self.request_sequence:
                return
            try:
                # A button request needs up-to-date control values, not the last
                # regular polling snapshot. A failed refresh must not cause writes.
                if requested in ("charge","discharge","standby"):
                    c = self.coordinator
                    # A very recent successful real control-register read is already
                    # sufficient; otherwise re-read instead of relying on stale cache.
                    if self.state(self.link)!="on" or time.monotonic()-getattr(c,"control_updated_at",0)>2:
                        report = await asyncio.wait_for(c.device.async_poll(("control",)), timeout=self.settings["modbus_timeout"])
                        c._record(report)
                        c.async_update_listeners()
                        if "control" not in report.updated:
                            raise HomeAssistantError("Modbus-controlregisters niet uitleesbaar vóór handmatige opdracht")
                current = self.state(self.force)
                blocked = None
                if self.state(self.link)!="on":
                    blocked = "Modbus of controlregisters niet beschikbaar"
                elif self.state(self.rs)!="on":
                    blocked = "RS485 bedrijfsmodus staat uit; schakel RS485 in"
                elif current not in ("charge","standby","discharge"):
                    blocked = "Onbekende geforceerde modus"
                if blocked:
                    self.publish(blocked + "; stand-by niet gegarandeerd")
                    if requested:
                        raise HomeAssistantError(self.status)
                    return
                if requested:
                    self.mode = requested
                    self.pending_output=None
                if self.mode != "auto":
                    desired = self.mode
                    target = None
                    if desired in ("charge","discharge"):
                        reg = self.charge if desired=="charge" else self.discharge
                        actual = self.state(reg)
                        if actual is None:
                            raise ValueError(f"Modbus-vermogensregister {reg} niet beschikbaar")
                        target = self.manual_power[desired]
                        if not 50 <= target <= 2500:
                            raise ValueError("Handmatig vermogen moet 50–2500 W zijn")
                        # Never exceed the battery's configured power limit.
                        limit_reg = "max_charge_power" if desired=="charge" else "max_discharge_power"
                        limit = self.state(limit_reg)
                        if limit is None:
                            raise ValueError(f"Modbus-vermogenslimiet {limit_reg} niet uitleesbaar (register {44002 if desired=='charge' else 44003})")
                        target = min(target, math.floor(float(limit)/50)*50, self.settings["max_laadvermogen" if desired=="charge" else "max_ontlaadvermogen"])
                        if target < 50:
                            raise ValueError(f"Laad-/ontlaadlimiet te laag: accu {limit} W, regelaar {target} W")
                    if desired in ("charge","discharge") and current!=desired:
                        if current!="standby":
                            await self.select("standby")
                        if await self.guarded_power_start(desired,target,automatic=False):
                            self.publish(f"Handmatig: {self.status_mode(desired)}")
                        return
                    if current not in ("standby",desired):
                        await self.select("standby")
                    if target is not None and abs(float(actual)-target)>=25:
                        await self.command(reg,"number","set_value","value",target,lambda:abs(float(self.state(reg))-target)<25)
                    await self.select(desired)
                    self.publish(f"Handmatig: {self.status_mode(desired)}")
                    return
                if current in ("charge","discharge"):
                    reg = self.charge if current=="charge" else self.discharge
                    cap = self.settings["max_laadvermogen" if current=="charge" else "max_ontlaadvermogen"]
                    current_w = self.state(reg)
                    if current_w is not None and current_w>cap:
                        # Cap reduction must override the deadband immediately on the next cycle.
                        await self.select("standby")
                        self.publish("Nieuwe vermogenslimiet; wacht op nieuwe meting")
                        return
                try:
                    net,c,ta,tb,tc,a,b=self.measurements()
                except (ValueError,TypeError,AttributeError) as exc:
                    self.last_ev_w=None
                    self.last_physical_net=None
                    await self.select("standby")
                    self.publish(f"Auto wacht: {exc}")
                    return
                if not self.control_sample_fresh(ta,tb,tc,a,b):
                    await self.select("standby")
                    self.publish("Auto wacht: P1- of accumeting te oud/niet gelijktijdig")
                    return
                if current=="discharge" and self.discharge_blocked():
                    await self.select("standby")
                    self.publish("Auto wacht: ontlaadgrens accu bereikt · laden blijft beschikbaar")
                    return
                if not self.measurements_ready(ta,tb,tc,a,b):
                    if current=="discharge" and net<0 and max(tb,self.last_ev_stamp)>self.last:
                        if current not in self.zero_hold_disabled and self.caps()[1]>0:
                            await self.hold_zero(current,net)
                        else:
                            await self.select("standby")
                            self.publish(f"Auto: ontladen gestopt wegens teruglevering · {self.net_status(net)}")
                        return
                    if current=="charge" and net>0 and max(ta,self.last_ev_stamp)>self.last and (self.state(self.charge) or 0)>self.charge_surplus_limit(planned):
                        await self.select("standby")
                        self.publish(f"Auto: laden gestopt wegens netafname · {self.net_status(net)}")
                        return
                    self.publish(f"Auto wacht op nieuwe meting · {self.status_mode(current)} · {self.net_status(net)}")
                    return
                target,current_target,rest,charge_cap,discharge_cap=self.auto_decision(net,c,current,planned)
                # A confirmed 0 W register must actually result in roughly zero
                # battery output. If firmware ignores it, revert to true standby
                # and disable 0 W holding for this direction until restart.
                if self.zero_hold_failed(current,current_target,c,net):
                    self.zero_hold_disabled.add(current)
                    await self.select("standby")
                    self.publish(f"Auto: 0 W niet effectief; stand-by · {self.net_status(net)}")
                    return
                if target==0 and self.pv_ready() and current in ("standby","charge") and (not rest or current_target==0):
                    if current=="standby":
                        if abs(c)<=20:
                            await self.wake_zero_charge(net)
                    else:
                        await self.hold_zero("charge",net)
                    return
                if target==0 and self.discharge_blocked():
                    await self.select("standby")
                    self.publish(f"Auto wacht: ontlaadgrens accu bereikt · wacht op zonneoverschot · {self.net_status(net)}")
                    return
                if current in ("charge","discharge"):
                    self.output_increase_ready(current,abs(current_target),abs(current_target),c,ta,tb,tc,a,b)
                if rest:
                    label=f"gereed ({'ontladen' if current=='discharge' else 'laden'}) · 0 W" if current in ("charge","discharge") and current_target==0 else self.status_mode(current)
                    self.publish(f"Auto actief: {label} · {self.net_status(net)} · binnen rustzone")
                    return
                # Ordinary zero demand need not switch the inverter out of the
                # already active direction. A true fault, unavailable data, a
                # zero hardware limit or direction change still uses standby.
                if target==0 and current in ("charge","discharge") and current not in self.zero_hold_disabled and (discharge_cap>0 if current=="discharge" else charge_cap>0):
                    await self.hold_zero(current,net)
                    return
                reg=self.charge if target>0 else self.discharge
                actual=self.state(reg)
                if actual is None:
                    raise ValueError("Vermogensregister niet beschikbaar")
                actual=float(actual)
                step=50
                w=abs(target)
                desired=("charge" if target>0 else "discharge") if w>0 else "standby"
                if current not in ("standby",desired):
                    await self.select("standby")
                    self.publish(f"Richting gewijzigd; wacht op nieuwe meting · {self.net_status(net)}"+self.export_note(net))
                    return
                if desired in ("charge","discharge") and current=="standby":
                    if await self.guarded_power_start(desired,w,automatic=True,planned=planned):
                        self.publish(f"Auto actief: {self.status_mode(desired)} · {self.net_status(net)}"+self.export_note(net))
                    return
                if w>0 and desired==current and w>actual and not self.output_increase_ready(current,w,actual,c,ta,tb,tc,a,b):
                    self.publish(f"Auto wacht: werkelijk accuvermogen {abs(c):.0f} W / opdracht {actual:.0f} W · volgende verhoging na terugkoppeling · {self.net_status(net)}")
                    return
                if w>0 and abs(actual-w)>=step/2:
                    await self.command(reg,"number","set_value","value",w,lambda:abs(float(self.state(reg))-w)<step/2)
                if desired=="discharge" and not self.allowed():
                    desired="standby"
                await self.select(desired)
                self.publish(f"Auto actief: {self.status_mode(desired)} · {self.net_status(net)}"+self.export_note(net))
            except Exception as exc:
                try:
                    if self.state(self.link)=="on" and self.state(self.rs)=="on":
                        await self.select("standby")
                except Exception:
                    _LOGGER.exception("Fase %s: stand-by niet bevestigd",self.n)
                if requested or self.mode != "auto":
                    self.mode = "standby"
                self.publish(f"Storing: {exc}; stand-by { 'bevestigd' if self.state(self.force)=='standby' else 'niet bevestigd'}")
                _LOGGER.warning("Fase %s: %s",self.n,exc)
                if requested:
                    raise HomeAssistantError(self.status) from exc
