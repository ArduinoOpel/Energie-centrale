import unittest
from unittest.mock import patch
from tempfile import TemporaryDirectory
from pathlib import Path
import json
from energiecentrale.engine import runtime as r

class RuntimeTests(unittest.IsolatedAsyncioTestCase):
    async def test_device_setup_without_connecting(self):
        row=r.default_config()["config"]["fasen"][0]
        row["host"]="127.0.0.1"
        connection=r.ModbusConnection(r.ModbusTcpParams(host=row["host"],port=row["port"]))
        unit=connection.for_unit(row["unit_id"])
        device=r.MODELS[row["device_version"]](unit)
        coordinator=r.Coordinator(None,device,row,False)
        self.assertIn("control",coordinator.fast)
        self.assertIn("battery",coordinator.fast)
        self.assertIn(("switch","rs485_control_mode"),coordinator.descriptions)
    async def test_local_import_only_whitelisted(self):
        with TemporaryDirectory() as temp:
            path=Path(temp)
            (path/".storage").mkdir()
            cfg=r.default_config()["config"]
            cfg["fasen"][0]["host"]="battery-1.local"
            cfg["not_needed"]="do not import"
            (path/".storage"/"core.config_entries").write_text(json.dumps({"data":{"entries":[{"domain":"energie_balans","data":cfg}]}}))
            with patch.object(r,"CONFIG_ROOT",path):
                data,imported=r.import_existing()
                self.assertTrue(imported)
                self.assertFalse(data["active"])
                self.assertFalse(r.legacy_off())
                self.assertEqual(data["config"]["fasen"][0]["host"],"battery-1.local")
                self.assertNotIn("not_needed",data["config"])
