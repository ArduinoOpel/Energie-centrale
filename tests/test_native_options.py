import unittest
from unittest.mock import patch
from pathlib import Path
from tempfile import TemporaryDirectory
import json
from energiecentrale.engine import runtime as r

class NativeOptionsTests(unittest.TestCase):
    def setUp(self):
        self.data=r.default_config()
        for i,row in enumerate(self.data["config"]["fasen"],1):
            row["host"]=f"battery-{i}.local"
        self.data["settings"]["hysterese_laden"]=27
        self.data["settings"]["hysterese_ontladen"]=13

    def test_live_settings_whitelist(self):
        rows=[{"entity_id":"number.energie_balans_instelling_hysterese_laden","state":"38"},{"entity_id":"number.energie_balans_fase_1_manual_charge_power","state":"1200"},{"entity_id":"number.energie_balans_instelling_max_laadvermogen","state":"9000"}]
        r.live_settings(self.data,lambda _:rows)
        self.assertEqual(self.data["settings"]["hysterese_laden"],38)
        self.assertEqual(self.data["manual"][0]["charge"],1200)
        self.assertEqual(self.data["settings"]["max_laadvermogen"],2500)

    def test_roundtrip(self):
        opts=r.to_options(self.data)
        self.assertFalse(opts["importeer_bestaande_configuratie"])
        self.assertEqual(opts["accu_1"]["host"],"battery-1.local")
        self.assertEqual(opts["hysterese_laden"],27)
        restored=r.from_options(opts,self.data)
        self.assertEqual(restored["settings"]["hysterese_ontladen"],13)
        self.assertEqual(restored["config"]["fasen"][1]["host"],"battery-2.local")

    def test_migration_then_native_settings(self):
        with TemporaryDirectory() as tmp:
            datafile=Path(tmp)/"old.json";optsfile=Path(tmp)/"options.json"
            datafile.write_text(json.dumps(self.data))
            optsfile.write_text(json.dumps({"importeer_bestaande_configuratie":True}))
            with patch.object(r,"DATA",datafile),patch.object(r,"OPTIONS",optsfile),patch.object(r,"persist_options") as persist:
                data,imported=r.load_data()
                self.assertTrue(imported)
                opts=persist.call_args.args[0]
                self.assertEqual(opts["accu_1"]["host"],"battery-1.local")
                self.assertEqual(opts["hysterese_laden"],27)
                opts["hysterese_laden"]=41
                optsfile.write_text(json.dumps(opts))
                data,imported=r.load_data()
                self.assertEqual(data["settings"]["hysterese_laden"],41)
                self.assertFalse(imported)
                persist.assert_called_once()

    def test_failed_migration_blocks_writes(self):
        with TemporaryDirectory() as tmp:
            datafile=Path(tmp)/"old.json";optsfile=Path(tmp)/"options.json"
            datafile.write_text(json.dumps(self.data))
            optsfile.write_text(json.dumps({"importeer_bestaande_configuratie":True}))
            with patch.object(r,"DATA",datafile),patch.object(r,"OPTIONS",optsfile),patch.object(r,"persist_options",side_effect=RuntimeError("test")):
                data,imported=r.load_data()
                self.assertFalse(data["active"])
                self.assertFalse(imported)
                self.assertEqual(json.loads(datafile.read_text()),self.data)
