import unittest
from energiecentrale.engine.mqtt_presentation import discovery_presentation
from energiecentrale.engine.runtime import default_config
class PresentationTests(unittest.TestCase):
    def setUp(self):
        self.cfg=default_config()["config"]
    def test_device_grouping(self):
        one=discovery_presentation("sensor.energie_balans_fase_1_battery_soc",self.cfg)
        two=discovery_presentation("sensor.energie_balans_fase_2_battery_soc",self.cfg)
        self.assertEqual(one["name"],"Acculading")
        self.assertEqual(one["device"]["name"],"Accu 1 · L2")
        self.assertEqual(two["device"]["name"],"Accu 2 · L1")
        self.assertNotEqual(one["device"]["identifiers"],two["device"]["identifiers"])
        self.assertNotIn("entity_category",one)
    def test_configured_name(self):
        self.cfg["fasen"][0]["accu_naam"]="Thuisaccu garage"
        v=discovery_presentation("number.energie_balans_fase_1_manual_charge_power",self.cfg)
        self.assertEqual(v["device"]["name"],"Thuisaccu garage · L2")
        self.assertEqual(v["name"],"Handmatig laadvermogen")
    def test_diagnostics_and_controller(self):
        v=discovery_presentation("sensor.energie_balans_fase_3_battery_2_cell_1_voltage",self.cfg)
        self.assertEqual(v["entity_category"],"diagnostic")
        self.assertFalse(v["enabled_by_default"])
        v=discovery_presentation("number.energie_balans_instelling_hysterese_laden",self.cfg)
        self.assertEqual(v["device"]["identifiers"],["energiecentrale_accuregeling"])
        self.assertEqual(v["entity_category"],"config")
    def test_pv(self):
        v=discovery_presentation("sensor.energie_balans_zonnepanelen_l3_vermogen",self.cfg)
        self.assertEqual(v["name"],"PV-vermogen fase L3")
        self.assertEqual(v["device"]["identifiers"],["energiecentrale_zonnepanelen"])
