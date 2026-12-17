import unittest
from unittest.mock import patch
from energiecentrale.engine.mqtt_bridge import broker_settings
from energiecentrale.engine.runtime import default_config,to_options,from_options
class MQTTSettingsTests(unittest.TestCase):
    def test_explicit_broker_does_not_call_supervisor(self):
        local={"host":"broker.local","port":8883,"username":"test","password":"dummy","tls":True}
        with patch("urllib.request.urlopen") as api:
            cfg=broker_settings(local)
            api.assert_not_called()
        self.assertEqual(cfg["host"],"broker.local")
        self.assertEqual(cfg["port"],8883)
        self.assertTrue(cfg["ssl"])
    def test_broker_options_roundtrip(self):
        data=default_config()
        data["mqtt"]={"host":"broker.local","port":1883,"username":"test","password":"dummy","tls":False}
        clean=from_options(to_options(data),data)
        self.assertEqual(clean["mqtt"],data["mqtt"])
