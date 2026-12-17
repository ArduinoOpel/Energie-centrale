"""Offline regression tests with mocked Modbus device (no HA installation needed)."""
import asyncio
import importlib.util
import sys
import types
from pathlib import Path
from unittest.mock import patch
from types import SimpleNamespace as NS
import unittest

class HomeAssistantError(Exception): pass
# The regulator only uses this exception; stub the unused HA imports for standalone tests.
modules={
    "voluptuous":types.ModuleType("voluptuous"),
    "homeassistant.helpers.event":types.ModuleType("homeassistant.helpers.event"),
    "homeassistant.exceptions":types.ModuleType("homeassistant.exceptions"),
}
modules["homeassistant.helpers.event"].async_track_time_interval=lambda *a:None
modules["homeassistant.exceptions"].HomeAssistantError=HomeAssistantError
with patch.dict(sys.modules,modules):
    path=Path(__file__).resolve().parents[1]/"energiecentrale/engine/regulator.py"
    pkg=types.ModuleType("energie_balans_test")
    pkg.__path__=[str(path.parent)]
    sys.modules[pkg.__name__]=pkg
    spec=importlib.util.spec_from_file_location("energie_balans_test.regulator",path)
    mod=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    HomeAssistantError=mod.HomeAssistantError

class Device:
    def __init__(self):
        self.battery=NS(battery_soc=50,pack_protection_2=0)
        self.control=NS(force_mode=0,rs485_control_mode=21930,set_charge_power=0,set_discharge_power=0,max_charge_power=2500,max_discharge_power=2500)
    async def async_poll(self, names):
        return NS(updated={"control"},failed={})

class Coordinator:
    last_update_success=True
    failed=set()
    def __init__(self):
        self.device=Device()
        self.battery_updated_at=mod.time.monotonic()
        self.writes=[]
    async def async_write(self,component,field,value,**kwargs):
        self.writes.append((field,value))
        setattr(self.device.control,field,value)
    def _record(self,report): pass
    def async_update_listeners(self): pass

async def no_sleep(_): pass

class ManualTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.c=Coordinator()
        self.phase=mod.Phase(NS(),1,dict(coordinator=self.c,p1_afname="in",p1_teruglevering="out",accumeter="meter",accumeter_teken=1,laadpaalmeter="ev"))
        self.phase.allowed=lambda:True
    async def test_zero_register(self):
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.phase.cycle("charge")
        self.assertEqual(self.c.writes,[("set_charge_power",2500),("force_mode",1)])
        self.assertEqual(self.phase.mode,"charge")
    async def test_limit(self):
        self.c.device.control.max_charge_power=1000
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.phase.cycle("charge")
        self.assertEqual(self.c.writes,[("set_charge_power",1000),("force_mode",1)])
    async def test_rs485_off(self):
        self.c.device.control.rs485_control_mode=21947
        with self.assertRaisesRegex(HomeAssistantError,"RS485"):
            await self.phase.cycle("charge")
        self.assertEqual(self.c.writes,[])
    async def test_manual_discharge_not_blocked_by_ev_measurement(self):
        self.phase.allowed=lambda:False
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.phase.cycle("discharge")
        self.assertEqual(self.phase.mode,"discharge")
        self.assertEqual(self.c.writes,[("set_discharge_power",2500),("force_mode",2)])
    async def test_readback_not_applied(self):
        async def dropped(component,field,value,**kwargs):
            self.c.writes.append((field,value))
        self.c.async_write=dropped
        with patch.object(mod.asyncio,"sleep",no_sleep):
            with self.assertRaisesRegex(HomeAssistantError,"gelezen 0"):
                await self.phase.cycle("charge")
        self.assertNotIn(("force_mode",1),self.c.writes)
        self.assertEqual(self.phase.mode,"standby")

    async def test_live_cap(self):
        self.phase.settings["max_laadvermogen"]=750
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.phase.cycle("charge")
        self.assertEqual(self.c.writes,[("set_charge_power",750),("force_mode",1)])
        self.phase.settings["max_laadvermogen"]=500
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.phase.cycle()
        self.assertIn(("set_charge_power",500),self.c.writes)

    async def test_auto_cap_reduction_overrides_deadband(self):
        self.c.device.control.force_mode=1
        self.c.device.control.set_charge_power=1000
        self.phase.settings["max_laadvermogen"]=500
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.phase.cycle()
        self.assertEqual(self.c.writes,[("force_mode",0)])

    def test_settings_validation(self):
        defaults=mod.defaults
        in_rest_zone=mod.in_rest_zone
        valid_value=defaults.__globals__["valid_value"]
        cfg=defaults()
        self.assertFalse(in_rest_zone(0,cfg))
        self.assertTrue(in_rest_zone(5,cfg))
        self.assertTrue(in_rest_zone(10,cfg))
        self.assertFalse(in_rest_zone(11,cfg))
        self.assertIsNone(valid_value("max_laadvermogen",2550))
        self.assertEqual(valid_value("max_laadvermogen",2500),2500)
        self.assertIsNone(valid_value("regelinterval",0))
        self.assertIsNone(valid_value("meetleeftijd",float("nan")))

    async def test_fast_confirmation(self):
        delays=[]
        async def record_sleep(delay):
            delays.append(delay)
        with patch.object(mod.asyncio,"sleep",record_sleep):
            await self.phase.request("charge")
        self.assertEqual(delays,[1,1])
        self.assertIsNone(self.phase.pending_request)
        self.assertEqual(self.phase.mode,"charge")

    async def test_slow_device_second_read(self):
        d=self.c.device
        original_poll=d.async_poll
        original_write=self.c.async_write
        pending={}
        delays=[]
        async def write(component,field,value,**kwargs):
            self.c.writes.append((field,value))
            pending.update(field=field,value=value,count=0)
        async def poll(names):
            if pending:
                pending["count"]+=1
                if pending["count"]>=2:
                    setattr(d.control,pending["field"],pending["value"])
                    pending.clear()
            return await original_poll(names)
        async def record_sleep(delay):
            delays.append(delay)
        d.async_poll=poll
        self.c.async_write=write
        with patch.object(mod.asyncio,"sleep",record_sleep):
            await self.phase.request("charge")
        self.assertEqual(delays,[1,2.5,1,2.5])
        self.assertEqual(self.phase.mode,"charge")

    async def test_latest_queued_request_wins(self):
        async with self.phase.lock:
            first=asyncio.create_task(self.phase.request("charge"))
            await asyncio.sleep(0)
            last=asyncio.create_task(self.phase.request("standby"))
            await asyncio.sleep(0)
            self.assertEqual(self.phase.pending_request,"standby")
        await asyncio.gather(first,last)
        self.assertEqual(self.c.writes,[])
        self.assertIsNone(self.phase.pending_request)
        self.assertEqual(self.phase.mode,"standby")

if __name__=="__main__": unittest.main()

