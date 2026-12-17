import unittest
from energiecentrale.engine.settings import defaults,in_rest_zone,valid_value
from energiecentrale.engine.configuration import defaults as config_defaults,validate_config

class ConfigurationTests(unittest.TestCase):
    def test_independent_margins(self):
        s=defaults()
        s["hysterese_laden"]=30
        s["hysterese_ontladen"]=10
        self.assertTrue(in_rest_zone(25,s,"charge"))
        self.assertFalse(in_rest_zone(25,s,"discharge"))
        self.assertFalse(in_rest_zone(-1,s,"charge"))
        self.assertIsNone(valid_value("hysterese_laden",101))
    def test_phase_mapping(self):
        c=config_defaults()
        for i,r in enumerate(c["fasen"],1):
            r.update(host=f"battery-{i}.local",accumeter=f"sensor.battery_{i}")
            c[f"laadpaalmeter_l{i}"]=f"sensor.ev_l{i}"
        for k in ("p1_afname","p1_teruglevering"):
            c["fasen"][0][k],c["fasen"][1][k]=c["fasen"][1][k],c["fasen"][0][k]
        c=validate_config(c)
        self.assertEqual(c["fasen"][0]["laadpaalmeter_fase"],"sensor.ev_l2")
        self.assertEqual(c["fasen"][1]["laadpaalmeter_fase"],"sensor.ev_l1")
