"""Per-physical-phase EV exclusion and legacy configuration checks."""
from test_manual_regulation import mod, Coordinator, NS, no_sleep
from energiecentrale.engine import configuration as cfg
import unittest,time
from unittest.mock import patch

class EVMappingTests(unittest.TestCase):
    def config(self):
        c=cfg.defaults()
        for i,row in enumerate(c["fasen"],1):
            row.update(host=f"192.168.0.{i+10}",accumeter=f"sensor.thuisaccu_{i}_actief_vermogen")
        # Swap physical L1 and L2 relative to internal battery slots.
        for key in ("p1_afname","p1_teruglevering"):
            c["fasen"][0][key],c["fasen"][1][key]=c["fasen"][1][key],c["fasen"][0][key]
        for i,key in enumerate(cfg.EV_KEYS,1):
            c[key]=f"sensor.elektrameter_laadpaal_actief_vermogen_l{i}"
        return c
    def test_physical_phase_not_slot(self):
        c=cfg.validate_config(self.config())
        self.assertEqual(c["fasen"][0]["laadpaalmeter_fase"],c["laadpaalmeter_l2"])
        self.assertEqual(c["fasen"][1]["laadpaalmeter_fase"],c["laadpaalmeter_l1"])
    def test_wrong_sensor_phase_rejected(self):
        c=self.config()
        c["laadpaalmeter_l1"],c["laadpaalmeter_l2"]=c["laadpaalmeter_l2"],c["laadpaalmeter_l1"]
        with self.assertRaises(ValueError):cfg.validate_config(c)
    def test_legacy_config_loads_no_ev_phase(self):
        c=self.config()
        for key in cfg.EV_KEYS:del c[key]
        validated=cfg.validate_config(c)
        self.assertTrue(all(not r["laadpaalmeter_fase"] for r in validated["fasen"]))

class EVCycleTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.c=Coordinator()
        self.p=mod.Phase(NS(),1,dict(coordinator=self.c,p1_afname="in",p1_teruglevering="out",accumeter="meter",accumeter_teken=1,laadpaalmeter="total",laadpaalmeter_fase="ev_l1"))
        self.values={}
    def set_values(self,net,ev,battery=0):
        self.values={"in":max(net,0),"out":max(-net,0),"meter":battery,"ev_l1":ev}
    def read(self,hass,key):
        return self.values[key],time.time()
    async def run_cycle(self):
        with patch.object(mod,"read_w",self.read),patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
    async def test_4100_minus_3500(self):
        self.set_values(4100,3500)
        self.p.settings["doel_netvermogen"]=0
        self.c.device.control.set_discharge_power=1000
        await self.run_cycle()
        self.assertEqual(self.c.writes,[("set_discharge_power",600),("force_mode",2)])
        self.assertIn("laadpaal 3500 W",self.p.status)
    async def test_3500_minus_3500(self):
        self.set_values(3500,3500)
        await self.run_cycle()
        self.assertEqual(self.c.writes,[])
    async def test_export_100_with_ev_3500(self):
        self.set_values(-100,3500)
        self.c.device.control.set_charge_power=1000
        await self.run_cycle()
        self.assertEqual(self.c.writes,[("set_charge_power",2500),("force_mode",1)])
    async def test_3000_minus_3500(self):
        self.set_values(3000,3500)
        await self.run_cycle()
        self.assertEqual(self.c.writes,[("set_charge_power",500),("force_mode",1)])
    async def test_active_discharge_only_household_load(self):
        self.set_values(3500,3500,-600)
        self.p.settings["doel_netvermogen"]=0
        self.c.device.control.force_mode=2
        self.c.device.control.set_discharge_power=600
        await self.run_cycle()
        self.assertEqual(self.c.writes,[])
    async def test_missing_ev_stops_auto(self):
        self.p.ev=""
        self.set_values(4100,3500)
        self.c.device.control.force_mode=2
        await self.run_cycle()
        self.assertEqual(self.c.writes,[("force_mode",0)])
        self.assertIn("Laadpaal-fasemeter niet ingesteld",self.p.status)

    async def test_apparent_surplus_is_existing_battery_discharge(self):
        self.set_values(3000,3500,-500)
        self.c.device.control.force_mode=2
        self.c.device.control.set_discharge_power=500
        await self.run_cycle()
        self.assertEqual(self.c.writes,[("set_discharge_power",0)])
        self.assertEqual(self.c.device.control.force_mode,2)
    async def test_ev_inactive_does_not_change_household_regulation(self):
        self.set_values(400,0)
        await self.run_cycle()
        self.assertEqual(self.c.writes,[("set_discharge_power",350),("force_mode",2)])
    def test_virtual_ev_surplus_is_not_cross_phase_grid_charging(self):
        result=mod.allocate([(-3600,2500,2500),(0,2500,2500),(0,2500,2500)],5,extra_load=3500)
        self.assertEqual(result,[2500,0,0])


class SharedEVFreshnessTests(unittest.TestCase):
    def setUp(self):
        self.phases=[mod.Phase(NS(),i,dict(coordinator=Coordinator(),p1_afname="in",p1_teruglevering="out",accumeter="meter",accumeter_teken=1,laadpaalmeter_fase=f"ev{i}")) for i in range(1,4)]
        for p in self.phases:p.peers=self.phases
        now=time.time()
        self.values={"ev1":(3500,now-100),"ev2":(0,now-100),"ev3":(2,now-1)}
    def test_one_report_refreshes_all_phases(self):
        with patch.object(mod,"read_w",lambda h,k:self.values[k]):
            self.assertEqual([p.ev_w()[0] for p in self.phases],[3500,0,2])
            self.assertEqual(self.phases[0].ev_w()[1],self.values["ev3"][1])
    def test_all_stale_blocks(self):
        self.values["ev3"]=(2,time.time()-1000)
        with patch.object(mod,"read_w",lambda h,k:self.values[k]):
            with self.assertRaises(ValueError):self.phases[0].ev_w()
    def test_invalid_own_value_blocks(self):
        self.values["ev1"]=(-1,time.time())
        with patch.object(mod,"read_w",lambda h,k:self.values[k]):
            with self.assertRaises(ValueError):self.phases[0].ev_w()

    def test_idle_heartbeat_allows_120_seconds(self):
        now=time.time()
        self.values={"ev1":(0,now-90),"ev2":(2,now-90),"ev3":(0,now-90)}
        with patch.object(mod,"read_w",lambda h,k:self.values[k]):
            self.assertEqual(self.phases[0].ev_w()[0],0)
            self.assertTrue(self.phases[0].ev_idle)

    def test_idle_heartbeat_expires(self):
        self.values={k:(0,time.time()-121) for k in self.values}
        with patch.object(mod,"read_w",lambda h,k:self.values[k]):
            with self.assertRaises(ValueError):self.phases[0].ev_w()

    def test_any_active_phase_uses_strict_age(self):
        now=time.time()
        self.values={"ev1":(0,now-90),"ev2":(3500,now-90),"ev3":(0,now-90)}
        with patch.object(mod,"read_w",lambda h,k:self.values[k]):
            with self.assertRaises(ValueError):self.phases[0].ev_w()

    def test_idle_does_not_require_five_second_ev_p1_sync(self):
        now=time.time()
        self.values={k:(0,now-90) for k in self.values}
        self.values.update({"in":(400,now),"out":(0,now),"meter":(0,now)})
        with patch.object(mod,"read_w",lambda h,k:self.values[k]):
            self.assertEqual(self.phases[0].measurements()[0],400)

