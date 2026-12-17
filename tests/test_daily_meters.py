import unittest
from datetime import datetime
from zoneinfo import ZoneInfo
from tempfile import TemporaryDirectory
from pathlib import Path
from types import SimpleNamespace
from energiecentrale.engine.daily_meters import DailyMeters,defaults,PREFIX,energy
from energiecentrale.engine import runtime as r
TZ=ZoneInfo("Europe/Amsterdam")
def state(v,unit="kWh",**attrs):return SimpleNamespace(state=str(v),attributes={"unit_of_measurement":unit,**attrs})
def now(day=17,hour=16):return datetime(2026,12,day,hour,tzinfo=TZ)
class DailyTests(unittest.TestCase):
    def setUp(self):
        self.temp=TemporaryDirectory();self.addCleanup(self.temp.cleanup)
        self.path=Path(self.temp.name)/"days.json"
        self.cfg=defaults();self.key="accu_1_geladen_dag";self.id=PREFIX+self.key
        self.source=self.cfg[self.key];self.m=DailyMeters(self.cfg,lambda *a,**kw:[],self.path)
    def test_seed_and_restart_without_double_count(self):
        states={self.source:state(120),self.id:state(3.2,source=self.source,meter_period="daily")}
        dash,mqtt=self.m.update(states,now())
        self.assertAlmostEqual(float(dash[self.id]["state"]),3.2)
        self.assertNotIn(self.id,mqtt)
        self.m=DailyMeters(self.cfg,lambda *a,**kw:[],self.path)
        dash,mqtt=self.m.update({self.source:state(120.5)},now())
        self.assertAlmostEqual(float(dash[self.id]["state"]),3.7)
        self.assertIn(self.id,mqtt)
        dash,_=self.m.update({self.source:state(120.5)},now())
        self.assertAlmostEqual(float(dash[self.id]["state"]),3.7)
    def test_reset_and_missing_values(self):
        self.m.update({self.source:state(120)},now())
        dash,_=self.m.update({self.source:state(121)},now())
        self.assertEqual(float(dash[self.id]["state"]),1)
        dash,_=self.m.update({self.source:state("unavailable")},now())
        self.assertEqual(dash[self.id]["state"],"unavailable")
        dash,_=self.m.update({self.source:state(122)},now())
        self.assertEqual(float(dash[self.id]["state"]),2)
        dash,_=self.m.update({self.source:state(130)},now(18,0))
        self.assertEqual(float(dash[self.id]["state"]),0)
        self.assertFalse(dash[self.id]["attributes"]["dagstand_volledig"])
        dash,_=self.m.update({self.source:state(130.2)},now(18,1))
        self.assertAlmostEqual(float(dash[self.id]["state"]),.2)
    def test_wh_and_reset(self):
        self.m.update({self.source:state(10000,"Wh")},now())
        dash,_=self.m.update({self.source:state(10500,"Wh")},now())
        self.assertAlmostEqual(float(dash[self.id]["state"]),500)
        self.assertEqual(dash[self.id]["attributes"]["unit_of_measurement"],"Wh")
        dash,_=self.m.update({self.source:state(100,"Wh")},now())
        self.assertAlmostEqual(float(dash[self.id]["state"]),600)
    def test_history_midnight(self):
        def history(*args,**kwargs):
            return [[{"state":"100","attributes":{"unit_of_measurement":"kWh"},"last_updated":"2026-12-17T00:00:00+01:00"},
                     {"state":"101","attributes":{"unit_of_measurement":"kWh"},"last_updated":"2026-12-17T12:00:00+01:00"}]]
        m=DailyMeters(self.cfg,history,self.path)
        dash,_=m.update({self.source:state(101.5)},now())
        self.assertAlmostEqual(float(dash[self.id]["state"]),1.5)
        self.assertTrue(dash[self.id]["attributes"]["dagstand_volledig"])
    def test_options(self):
        d=r.default_config();d["dagtellers"]["publiceer_mqtt"]=True
        d["dagtellers"][self.key]="sensor.custom_meter"
        restored=r.from_options(r.to_options(d),d)
        self.assertEqual(restored["dagtellers"],d["dagtellers"])

    def test_device_grouping(self):
        from energiecentrale.engine.mqtt_presentation import discovery_presentation
        cfg=r.default_config()["config"]
        meta=discovery_presentation(self.id,cfg)
        self.assertEqual(meta["device"]["identifiers"],["energiecentrale_accu_slot_1"])
        self.assertEqual(meta["name"],"Vandaag geladen (externe meter)")
        self.assertNotIn("entity_category",meta)
        pv=discovery_presentation(PREFIX+"pv_opwek_dag",cfg)
        self.assertEqual(pv["device"]["identifiers"],["energiecentrale_zonnepanelen"])
