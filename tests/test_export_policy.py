"""No-export setpoints and status regression checks."""
from test_manual_regulation import mod, Coordinator, NS, no_sleep
import unittest,time
from unittest.mock import patch
local_target=mod.local_target
net_text=mod.net_text
allocate=local_target.__globals__["allocate"]

class PolicyTests(unittest.TestCase):
    def test_rounding(self):
        self.assertEqual(local_target(-4,2500,2500,5),50)
        self.assertEqual(local_target(-405,2500,2500,5),450)
        self.assertEqual(local_target(204,2500,2500,5),-150)
        self.assertEqual(local_target(0,2500,2500,5),0)
        self.assertEqual(local_target(-3000,2500,2500,5),2500)
    def test_full_phase_other_phases_absorb(self):
        rows=[(-1000,0,2500),(200,2500,2500),(100,2500,2500)]
        result=allocate(rows,5)
        self.assertGreaterEqual(sum(r[0]+t for r,t in zip(rows,result)),0)
        self.assertEqual(result[0],0)
        self.assertGreater(result[1]+result[2],0)
    def test_cross_phase_rounds_remaining_export_up(self):
        rows=[(-1,0,0),(0,2500,0),(0,2500,0)]
        self.assertEqual(allocate(rows,5),[0,50,0])
    def test_all_full_no_charging(self):
        self.assertTrue(all(x<=0 for x in allocate([(-1000,0,2500),(-500,0,2500),(-300,0,2500)],5)))
    def test_insufficient_capacity(self):
        self.assertEqual(allocate([(-4000,2500,2500)]*3,5),[2500]*3)
    def test_status(self):
        self.assertEqual(net_text(-5),"Netteruglevering 5 W")
        self.assertEqual(net_text(5),"Netafname 5 W")

class CycleTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.c=Coordinator()
        self.p=mod.Phase(NS(),1,dict(coordinator=self.c,p1_afname="in",p1_teruglevering="out",accumeter="meter",accumeter_teken=1,laadpaalmeter="ev"))
        self.p.allowed=lambda:True
    def measurements(self,net,c):
        stamp=time.time()
        self.p.measurements=lambda:(net,c,stamp,stamp,stamp,max(net,0),max(-net,0))
    async def test_export_not_deadband(self):
        self.measurements(-4,0)
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[("set_charge_power",50),("force_mode",1)])
        self.assertIn("Netteruglevering 4 W",self.p.status)
        self.assertNotIn("binnen rustzone",self.p.status)
    async def test_rest_status_shows_actual_setpoint(self):
        self.c.device.control.force_mode=2
        self.c.device.control.set_discharge_power=200
        self.measurements(5,-204)
        await self.p.cycle()
        self.assertEqual(self.c.writes,[])
        self.assertIn("ontladen · 200 W · Netafname 5 W · binnen rustzone",self.p.status)
    async def test_manual_discharge_at_selected_power(self):
        self.measurements(100,0)
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle("discharge")
        self.assertEqual(self.c.writes,[("set_discharge_power",2500),("force_mode",2)])
    async def test_manual_discharge_not_stopped_by_export(self):
        self.c.device.control.force_mode=2
        self.measurements(-4,0)
        self.p.mode="discharge"
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[("set_discharge_power",2500)])

    async def test_old_1000w_register_never_added_to_400w_load(self):
        self.c.device.control.set_discharge_power=1000
        self.measurements(400,0)
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[("set_discharge_power",350),("force_mode",2)])
    async def test_load_drops_before_start(self):
        self.c.device.control.set_discharge_power=1000
        self.measurements(400,0)
        old=self.c.async_write
        async def write(component,field,value,**kwargs):
            await old(component,field,value,**kwargs)
            if field=="set_discharge_power":
                self.measurements(100,0)
        self.c.async_write=write
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[("set_discharge_power",350)])
        self.assertEqual(self.c.device.control.force_mode,0)
    async def test_start_waits_for_standby_meter(self):
        self.measurements(400,-1000)
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[])
    async def test_old_register_overrides_rest_zone(self):
        self.c.device.control.force_mode=2
        self.c.device.control.set_discharge_power=1000
        self.measurements(5,-200)
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertIn(("set_discharge_power",200),self.c.writes)
    async def test_stale_discharge_measurement(self):
        self.c.device.control.force_mode=2
        self.c.device.control.set_discharge_power=200
        now=time.time()
        self.p.measurements=lambda:(5,-200,now,now,now-11,5,0)
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertIn(("force_mode",0),self.c.writes)

    async def test_old_charge_register_is_replaced_before_start(self):
        self.c.device.control.set_charge_power=1000
        self.measurements(-425,0)
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[("set_charge_power",450),("force_mode",1)])
    async def test_pv_drops_before_charge_start(self):
        self.c.device.control.set_charge_power=1000
        self.measurements(-425,0)
        old=self.c.async_write
        async def write(component,field,value,**kwargs):
            await old(component,field,value,**kwargs)
            if field=="set_charge_power":
                self.measurements(-100,0)
        self.c.async_write=write
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[("set_charge_power",450)])
        self.assertEqual(self.c.device.control.force_mode,0)
    async def test_manual_charge_uses_selected_power_without_surplus(self):
        self.c.device.control.set_charge_power=1000
        self.p.manual_power["charge"]=750
        self.measurements(400,0)
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle("charge")
        self.assertEqual(self.c.writes,[("set_charge_power",750),("force_mode",1)])
    async def test_manual_discharge_without_p1_data(self):
        self.p.manual_power["discharge"]=750
        self.c.device.control.set_discharge_power=1000
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle("discharge")
        self.assertEqual(self.c.writes,[("set_discharge_power",750),("force_mode",2)])
    async def test_running_charge_reduced_when_import_detected(self):
        self.c.device.control.force_mode=1
        self.c.device.control.set_charge_power=1000
        self.measurements(600,1000)
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[("set_charge_power",400)])
    async def test_running_charge_stopped_if_surplus_gone(self):
        self.c.device.control.force_mode=1
        self.c.device.control.set_charge_power=1000
        self.measurements(1200,1000)
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[("force_mode",0)])

    def test_import_while_charging_triggers_urgent_check(self):
        self.c.device.control.force_mode=1
        self.c.device.control.set_charge_power=1000
        self.measurements(600,1000)
        self.assertTrue(self.p.urgent_net_violation())


    async def test_rounding_import_is_not_corrected_away(self):
        self.c.device.control.force_mode=1
        self.c.device.control.set_charge_power=450
        self.measurements(25,450)
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[])
        self.assertIn("Netafname 25 W",self.p.status)
        self.assertFalse(self.p.urgent_net_violation())

    async def test_no_surplus_no_automatic_grid_charge(self):
        self.c.device.control.set_charge_power=1000
        self.measurements(0,0)
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[])
        self.assertEqual(self.c.device.control.force_mode,0)

    async def test_rounding_import_post_write_does_not_stop_charge(self):
        self.c.device.control.force_mode=1
        self.c.device.control.set_charge_power=450
        self.p.last=time.time()-0.5
        self.measurements(25,450)
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[])
        self.assertEqual(self.c.device.control.force_mode,1)

    async def test_actual_surplus_disappears_before_enable(self):
        self.measurements(-1,0)
        old=self.c.async_write
        async def write(component,field,value,**kwargs):
            await old(component,field,value,**kwargs)
            if field=="set_charge_power":
                self.measurements(0,0)
        self.c.async_write=write
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[("set_charge_power",50)])
        self.assertEqual(self.c.device.control.force_mode,0)

    def test_import_363w_from_standby_is_urgent(self):
        self.measurements(363,0)
        self.assertTrue(self.p.urgent_net_violation())
        self.assertFalse(self.p.urgent_net_violation())  # no duplicate correction on same samples

    async def test_active_discharge_holds_zero_not_standby(self):
        self.c.device.control.force_mode=2
        self.c.device.control.set_discharge_power=300
        self.measurements(-290,-300) # 10 W household load
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[("set_discharge_power",0)])
        self.assertEqual(self.c.device.control.force_mode,2)
        self.assertIn("Auto gereed",self.p.status)

    async def test_zero_discharge_resumes_at_new_power_without_mode_change(self):
        self.c.device.control.force_mode=2
        self.c.device.control.set_discharge_power=0
        self.measurements(363,0)
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[("set_discharge_power",350)])
        self.assertEqual(self.c.device.control.force_mode,2)

    async def test_ignored_zero_power_falls_back_to_standby(self):
        self.c.device.control.force_mode=2
        self.c.device.control.set_discharge_power=0
        self.measurements(-100,-100)
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[("force_mode",0)])
        self.assertIn("discharge",self.p.zero_hold_disabled)

    async def test_still_checks_absolute_register_from_real_standby(self):
        self.c.device.control.set_discharge_power=1000
        self.measurements(363,0)
        calls=[]
        original=self.c.device.async_poll
        async def poll(names):
            calls.append(names)
            return await original(names)
        self.c.device.async_poll=poll
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[("set_discharge_power",350),("force_mode",2)])
        self.assertEqual(len(calls),3) # initial read, absolute power readback, mode readback

    async def test_device_cutoff_stops_discharge(self):
        self.c.device.control.force_mode=2
        self.c.device.control.set_discharge_power=300
        self.c.device.battery.pack_protection_2=2
        self.measurements(400,0)
        await self.p.cycle()
        self.assertIn(("force_mode",0),self.c.writes)
    async def test_low_battery_charges_on_surplus(self):
        self.c.device.battery.pack_protection_2=2
        self.measurements(-425,0)
        await self.p.cycle()
        self.assertEqual(self.c.writes,[("set_charge_power",450),("force_mode",1)])
    async def test_low_battery_stays_standby_without_surplus(self):
        self.c.device.battery.pack_protection_2=2
        self.measurements(400,0)
        await self.p.cycle()
        self.assertEqual(self.c.writes,[])
        self.assertIn("ontlaadgrens",self.p.status)

    async def test_pv_wakes_empty_battery_at_zero_before_surplus(self):
        self.c.device.battery.pack_protection_2=2
        self.c.device.control.set_charge_power=1000
        self.p.pv_active=lambda:True
        self.measurements(400,0)
        self.assertTrue(self.p.urgent_net_violation())
        await self.p.cycle()
        self.assertEqual(self.c.writes,[("set_charge_power",0),("force_mode",1)])

    async def test_pv_keeps_empty_battery_ready(self):
        self.c.device.battery.pack_protection_2=2
        self.c.device.control.force_mode=1
        self.p.pv_active=lambda:True
        self.measurements(400,0)
        await self.p.cycle()
        self.assertEqual(self.c.writes,[])
        self.assertIn("0 W",self.p.status)

    async def test_pv_stops_empty_battery_returns_standby(self):
        self.c.device.battery.pack_protection_2=2
        self.c.device.control.force_mode=1
        self.p.pv_active=lambda:False
        self.measurements(400,0)
        await self.p.cycle()
        self.assertEqual(self.c.writes,[("force_mode",0)])

    async def test_pv_ready_charges_when_surplus_arrives(self):
        self.c.device.battery.pack_protection_2=2
        self.c.device.control.force_mode=1
        self.p.pv_active=lambda:True
        self.measurements(-425,0)
        await self.p.cycle()
        self.assertEqual(self.c.writes,[("set_charge_power",450)])

    async def test_no_second_increase_before_actual_output(self):
        self.c.device.control.force_mode=2
        self.c.device.control.set_discharge_power=350
        self.p.pending_output=("discharge",350,time.time()-2,None)
        self.measurements(400,-200)
        await self.p.cycle()
        self.assertEqual(self.c.writes,[])
        self.assertIn("volgende verhoging",self.p.status)

    async def test_increase_after_confirmed_output(self):
        self.c.device.control.force_mode=2
        self.c.device.control.set_discharge_power=350
        self.p.pending_output=("discharge",350,time.time()-2,None)
        self.measurements(400,-350)
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[("set_discharge_power",700)])
        self.assertEqual(self.p.pending_output[:2],("discharge",700))

    async def test_reduce_immediately_despite_pending_output(self):
        self.c.device.control.force_mode=2
        self.c.device.control.set_discharge_power=1000
        self.p.pending_output=("discharge",1000,time.time()-2,None)
        self.measurements(100,-300)
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle()
        self.assertEqual(self.c.writes,[("set_discharge_power",350)])

    async def test_charge_increase_waits_for_output(self):
        self.c.device.control.force_mode=1
        self.c.device.control.set_charge_power=400
        self.p.pending_output=("charge",400,time.time()-2,None)
        self.measurements(-500,100)
        await self.p.cycle()
        self.assertEqual(self.c.writes,[])
        self.assertIn("volgende verhoging",self.p.status)

    def test_p1_must_catch_up_after_output_confirmation(self):
        now=time.time()
        self.p.pending_output=("discharge",350,now-3,None)
        self.assertFalse(self.p.output_increase_ready("discharge",700,350,-350,now-1,now-1,now,400,0))
        self.assertTrue(self.p.output_increase_ready("discharge",700,350,-350,now+1,now,now,400,0))
        self.assertIsNone(self.p.pending_output)

    async def test_manual_ignores_pending_auto_output(self):
        self.c.device.control.force_mode=2
        self.c.device.control.set_discharge_power=350
        self.p.pending_output=("discharge",350,time.time()-2,None)
        self.p.manual_power["discharge"]=1500
        with patch.object(mod.asyncio,"sleep",no_sleep):
            await self.p.cycle("discharge")
        self.assertEqual(self.c.writes,[("set_discharge_power",1500)])

