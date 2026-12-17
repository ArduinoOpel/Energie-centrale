"""Original 1.3.28 entity definitions, without HA entity base classes."""
from __future__ import annotations
from dataclasses import dataclass, replace, field as dc_field
from typing import Any
from collections.abc import Iterable, Mapping, Callable
from .venus import VenusDevice, VenusA, VenusD, VenusEV3, VenusEV12
from .venus.components import ems_version_number
StateType=Any

@dataclass(frozen=True, kw_only=True)
class Description:
    key:str
    component:str=""
    field:str=""
    requires:tuple=()
    translation_key:str|None=None
    icon:str|None=None
    entity_category:str|None=None
    entity_registry_enabled_default:bool=True
    device_class:str|None=None
    state_class:str|None=None
    native_unit_of_measurement:str|None=None
    suggested_display_precision:int|None=None
    value_fn:Any=None
    device_value_fn:Any=None
    native_min_value:float=0
    native_max_value:float=2500
    native_step:float=50
    options_map:dict=dc_field(default_factory=dict)
    command_on:int=1
    command_off:int=0
    command:int=0
DASHBOARD_KEYS = {'battery_power', 'battery_cycle_count', 'battery_current', 'ac_current', 'battery_total_energy', 'inverter_state', 'stored_energy', 'user_work_mode', 'battery_soc', 'ac_power', 'battery_voltage', 'internal_temperature', 'rs485_control_mode', 'set_charge_power', 'set_discharge_power', 'conversion_efficiency', 'force_mode'}
DASHBOARD_KEYS.update({"max_charge_power", "max_discharge_power", "discharging_cutoff_capacity"})

def required_fields(
    description: Description,
) -> tuple[tuple[str, str], ...]:
    """Return the (component, field) pairs an entity reads."""
    return description.requires or (
        (description.component, description.field or description.key),
    )


def descriptions_for(
    device: VenusDevice,
    descriptions: Iterable[Description],
    overrides: Mapping[type[VenusDevice], Mapping[str, Mapping[str, Any]]] = {},
) -> list[Description]:
    """Return the descriptions this device model has fields for, with its overrides."""
    model_overrides = overrides.get(type(device), {})
    result = []
    for description in descriptions:
        if changes := model_overrides.get(description.key):
            description = replace(description, **changes)
        if all(
            (component := getattr(device, component_name, None)) is not None
            and (
                field in type(component).declared_fields
                or isinstance(getattr(type(component), field, None), property)
            )
            for component_name, field in required_fields(description)
        ):
            if description.key in DASHBOARD_KEYS:
                description = replace(description, entity_registry_enabled_default=True)
            result.append(description)
    return result



INVERTER_STATES = {
    0: "Sleep",
    1: "Standby",
    2: "Charge",
    3: "Discharge",
    4: "Backup Mode",
    5: "OTA Upgrade",
    6: "Bypass",
}


def _efficiency(numerator: float, denominator: float) -> float | None:
    if denominator == 0:
        return None
    return round(min(abs(numerator) / abs(denominator) * 100, 100.0), 1)


def _round_trip_efficiency(
    charge: float | None, discharge: float | None
) -> float | None:
    if charge is None or discharge is None:
        return None
    return _efficiency(discharge, charge)


def _conversion_efficiency(device: VenusDevice) -> float | None:
    """Output over input of the inverter, whichever way the power flows."""
    battery_power = device.battery.battery_power
    ac_power = device.grid.ac_power
    if battery_power is None or ac_power is None:
        return None
    if battery_power > 0:
        return _efficiency(battery_power, ac_power)
    return _efficiency(ac_power, battery_power)


def _stored_energy(device: VenusDevice) -> float | None:
    soc = device.battery.battery_soc
    capacity = device.battery_info.battery_total_energy
    if soc is None or capacity is None:
        return None
    return round(soc / 100 * capacity, 2)


def _battery_cycles(device: VenusDevice) -> float | None:
    discharge = device.energy.total_discharging_energy
    capacity = device.battery_info.battery_total_energy
    if discharge is None or not capacity:
        return None
    return round(discharge / capacity, 2)


SENSORS: tuple[Description, ...] = (
    Description(
        key="device_name",
        component="identity",
        icon="mdi:package-variant-closed",
    ),
    Description(
        key="sn_code",
        component="identity",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="software_version",
        component="versions",
        entity_category="diagnostic",
        icon="mdi:ticket-confirmation-outline",
    ),
    Description(
        key="bms_version",
        component="versions",
        entity_category="diagnostic",
        icon="mdi:battery-check-outline",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="ems_version",
        component="versions",
        value_fn=ems_version_number,
        entity_category="diagnostic",
        icon="mdi:ticket-confirmation-outline",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="comm_module_firmware",
        component="comms",
        entity_category="diagnostic",
        icon="mdi:ticket-confirmation-outline",
    ),
    Description(
        key="ble_mac_address",
        component="comms",
        entity_category="diagnostic",
        icon="mdi:bluetooth",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="battery_soc",
        component="battery",
        device_class="battery",
        state_class="measurement",
        native_unit_of_measurement="%",
        suggested_display_precision=1,
    ),
    Description(
        key="battery_total_energy",
        component="battery_info",
        device_class="energy",
        state_class="total",
        native_unit_of_measurement="kWh",
        suggested_display_precision=3,
    ),
    Description(
        key="battery_voltage",
        component="battery",
        device_class="voltage",
        state_class="measurement",
        native_unit_of_measurement="V",
        suggested_display_precision=1,
    ),
    Description(
        key="battery_current",
        component="battery",
        device_class="current",
        state_class="measurement",
        native_unit_of_measurement="A",
        suggested_display_precision=1,
    ),
    Description(
        key="battery_power",
        component="battery",
        device_class="power",
        state_class="measurement",
        native_unit_of_measurement="W",
        suggested_display_precision=1,
    ),
    Description(
        key="internal_temperature",
        component="temperatures",
        device_class="temperature",
        state_class="measurement",
        native_unit_of_measurement="°C",
        suggested_display_precision=2,
    ),
    Description(
        key="internal_mos1_temperature",
        component="temperatures",
        device_class="temperature",
        state_class="measurement",
        native_unit_of_measurement="°C",
        suggested_display_precision=2,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="internal_mos2_temperature",
        component="temperatures",
        device_class="temperature",
        state_class="measurement",
        native_unit_of_measurement="°C",
        suggested_display_precision=2,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="ac_voltage",
        component="grid",
        device_class="voltage",
        state_class="measurement",
        native_unit_of_measurement="V",
        suggested_display_precision=1,
    ),
    Description(
        key="ac_current",
        component="grid",
        device_class="current",
        state_class="measurement",
        native_unit_of_measurement="A",
        suggested_display_precision=1,
    ),
    Description(
        key="ac_power",
        component="grid",
        device_class="power",
        state_class="measurement",
        native_unit_of_measurement="W",
        suggested_display_precision=0,
    ),
    Description(
        key="ac_frequency",
        component="grid",
        device_class="frequency",
        state_class="measurement",
        native_unit_of_measurement="Hz",
        suggested_display_precision=2,
    ),
    Description(
        key="total_charging_energy",
        component="energy",
        device_class="energy",
        state_class="total_increasing",
        native_unit_of_measurement="kWh",
        suggested_display_precision=2,
    ),
    Description(
        key="total_discharging_energy",
        component="energy",
        device_class="energy",
        state_class="total_increasing",
        native_unit_of_measurement="kWh",
        suggested_display_precision=2,
    ),
    Description(
        key="total_daily_charging_energy",
        component="energy",
        device_class="energy",
        state_class="total_increasing",
        native_unit_of_measurement="kWh",
        suggested_display_precision=2,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="total_daily_discharging_energy",
        component="energy",
        device_class="energy",
        state_class="total_increasing",
        native_unit_of_measurement="kWh",
        suggested_display_precision=2,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="total_monthly_charging_energy",
        component="energy",
        device_class="energy",
        state_class="total_increasing",
        native_unit_of_measurement="kWh",
        suggested_display_precision=2,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="total_monthly_discharging_energy",
        component="energy",
        device_class="energy",
        state_class="total_increasing",
        native_unit_of_measurement="kWh",
        suggested_display_precision=2,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="max_cell_temperature",
        component="temperatures",
        device_class="temperature",
        state_class="measurement",
        native_unit_of_measurement="°C",
        suggested_display_precision=1,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="min_cell_temperature",
        component="temperatures",
        device_class="temperature",
        state_class="measurement",
        native_unit_of_measurement="°C",
        suggested_display_precision=1,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="max_cell_voltage",
        component="cells",
        device_class="voltage",
        state_class="measurement",
        native_unit_of_measurement="V",
        suggested_display_precision=3,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="min_cell_voltage",
        component="cells",
        device_class="voltage",
        state_class="measurement",
        native_unit_of_measurement="V",
        suggested_display_precision=3,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="inverter_state",
        component="inverter",
        value_fn=INVERTER_STATES.get,
        icon="mdi:state-machine",
    ),
    Description(
        key="fault_status",
        component="alarms",
        entity_category="diagnostic",
        icon="mdi:alert",
    ),
    Description(
        key="alarm_status",
        component="alarms",
        entity_category="diagnostic",
        icon="mdi:alert",
    ),
    Description(
        key="modbus_address",
        component="identity",
        icon="mdi:home-automation",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="ac_offgrid_voltage",
        component="offgrid",
        device_class="voltage",
        state_class="measurement",
        native_unit_of_measurement="V",
        suggested_display_precision=1,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="ac_offgrid_current",
        component="offgrid",
        field="ac_offgrid_current",
        requires=(
            ("offgrid", "ac_offgrid_voltage"),
            ("offgrid", "ac_offgrid_power"),
        ),
        device_class="current",
        state_class="measurement",
        native_unit_of_measurement="A",
        suggested_display_precision=1,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="ac_offgrid_power",
        component="offgrid",
        device_class="power",
        state_class="measurement",
        native_unit_of_measurement="W",
        suggested_display_precision=0,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="wifi_signal_strength",
        component="network",
        entity_category="diagnostic",
        device_class="signal_strength",
        native_unit_of_measurement="dBm",
        suggested_display_precision=0,
        icon="mdi:wifi",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="bluetooth_status",
        component="network",
        entity_category="diagnostic",
        icon="mdi:bluetooth",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="vms_version",
        component="versions",
        entity_category="diagnostic",
        icon="mdi:battery-check-outline",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="battery_cycle_count",
        component="battery_info",
        entity_category="diagnostic",
        state_class="total_increasing",
        suggested_display_precision=0,
        icon="mdi:counter",
    ),
    Description(
        key="device_ip",
        component="comms",
        value_fn=str,
        entity_category="diagnostic",
        icon="mdi:ip-network",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="gateway_ip",
        component="comms",
        value_fn=str,
        entity_category="diagnostic",
        icon="mdi:ip-network-outline",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="mppt1_voltage",
        component="mppt",
        device_class="voltage",
        state_class="measurement",
        native_unit_of_measurement="V",
        suggested_display_precision=1,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="mppt1_current",
        component="mppt",
        device_class="current",
        state_class="measurement",
        native_unit_of_measurement="A",
        suggested_display_precision=1,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="mppt1_power",
        component="mppt",
        device_class="power",
        state_class="measurement",
        native_unit_of_measurement="W",
        suggested_display_precision=1,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="mppt2_voltage",
        component="mppt",
        device_class="voltage",
        state_class="measurement",
        native_unit_of_measurement="V",
        suggested_display_precision=1,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="mppt2_current",
        component="mppt",
        device_class="current",
        state_class="measurement",
        native_unit_of_measurement="A",
        suggested_display_precision=1,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="mppt2_power",
        component="mppt",
        device_class="power",
        state_class="measurement",
        native_unit_of_measurement="W",
        suggested_display_precision=1,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="mppt3_voltage",
        component="mppt",
        device_class="voltage",
        state_class="measurement",
        native_unit_of_measurement="V",
        suggested_display_precision=1,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="mppt3_current",
        component="mppt",
        device_class="current",
        state_class="measurement",
        native_unit_of_measurement="A",
        suggested_display_precision=1,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="mppt3_power",
        component="mppt",
        device_class="power",
        state_class="measurement",
        native_unit_of_measurement="W",
        suggested_display_precision=1,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="mppt4_voltage",
        component="mppt",
        device_class="voltage",
        state_class="measurement",
        native_unit_of_measurement="V",
        suggested_display_precision=1,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="mppt4_current",
        component="mppt",
        device_class="current",
        state_class="measurement",
        native_unit_of_measurement="A",
        suggested_display_precision=1,
        entity_registry_enabled_default=False,
    ),
    Description(
        key="mppt4_power",
        component="mppt",
        device_class="power",
        state_class="measurement",
        native_unit_of_measurement="W",
        suggested_display_precision=1,
        entity_registry_enabled_default=False,
    ),
    *(
        Description(
            key=f"battery_soc_{pack}",
            component=f"pack_{pack}",
            field="soc",
            state_class="measurement",
            native_unit_of_measurement="%",
            suggested_display_precision=1,
            entity_registry_enabled_default=False,
        )
        for pack in range(1, 7)
    ),
    *(
        Description(
            key=f"battery_{pack}_cell_{cell}_voltage",
            component=f"pack_{pack}",
            field=f"cell_{cell}_voltage",
            device_class="voltage",
            state_class="measurement",
            native_unit_of_measurement="V",
            suggested_display_precision=3,
            entity_registry_enabled_default=False,
        )
        for pack in range(1, 7)
        for cell in range(1, 17)
    ),
    Description(
        key="firmware_version",
        requires=(
            ("versions", "ems_version"),
            ("versions", "vms_version"),
            ("versions", "bms_version"),
        ),
        device_value_fn=lambda device: device.versions.firmware_version,
        entity_category="diagnostic",
        icon="mdi:chip",
    ),
    Description(
        key="round_trip_efficiency_total",
        requires=(
            ("energy", "total_charging_energy"),
            ("energy", "total_discharging_energy"),
        ),
        device_value_fn=lambda device: _round_trip_efficiency(
            device.energy.total_charging_energy, device.energy.total_discharging_energy
        ),
        entity_category="diagnostic",
        state_class="measurement",
        native_unit_of_measurement="%",
        icon="mdi:percent",
    ),
    Description(
        key="round_trip_efficiency_monthly",
        requires=(
            ("energy", "total_monthly_charging_energy"),
            ("energy", "total_monthly_discharging_energy"),
        ),
        device_value_fn=lambda device: _round_trip_efficiency(
            device.energy.total_monthly_charging_energy,
            device.energy.total_monthly_discharging_energy,
        ),
        entity_category="diagnostic",
        state_class="measurement",
        native_unit_of_measurement="%",
        icon="mdi:percent",
    ),
    Description(
        key="conversion_efficiency",
        requires=(("battery", "battery_power"), ("grid", "ac_power")),
        device_value_fn=_conversion_efficiency,
        entity_category="diagnostic",
        state_class="measurement",
        native_unit_of_measurement="%",
    ),
    Description(
        key="stored_energy",
        requires=(("battery", "battery_soc"), ("battery_info", "battery_total_energy")),
        device_value_fn=_stored_energy,
        device_class="energy",
        state_class="total",
        native_unit_of_measurement="kWh",
    ),
    Description(
        key="battery_cycle_count_calc",
        requires=(
            ("energy", "total_discharging_energy"),
            ("battery_info", "battery_total_energy"),
        ),
        device_value_fn=_battery_cycles,
        entity_category="diagnostic",
        state_class="measurement",
        icon="mdi:counter",
    ),
    Description(
        key="solar_power_total",
        requires=tuple(("mppt", f"mppt{index}_power") for index in range(1, 5)),
        device_value_fn=lambda device: (
            device.mppt.solar_power_total if device.mppt is not None else None
        ),
        device_class="power",
        state_class="measurement",
        native_unit_of_measurement="W",
        icon="mdi:solar-power",
    ),
)

_EFFICIENCY_WITHOUT_CATEGORY = {"entity_category": None}

SENSOR_OVERRIDES: dict[type[VenusDevice], dict[str, dict[str, Any]]] = {
    VenusEV12: {
        "bms_version": {"entity_registry_enabled_default": True},
        "ems_version": {"entity_registry_enabled_default": True},
        "firmware_version": {
            "requires": (("versions", "ems_version"), ("versions", "bms_version"))
        },
    },
    VenusEV3: {
        "battery_soc": {"suggested_display_precision": 2},
        "battery_voltage": {"suggested_display_precision": 2},
        "ac_voltage": {"entity_registry_enabled_default": False},
        "ac_frequency": {"entity_registry_enabled_default": False},
    },
    VenusD: {
        "alarm_status": {"entity_registry_enabled_default": False},
        "round_trip_efficiency_total": _EFFICIENCY_WITHOUT_CATEGORY,
        "round_trip_efficiency_monthly": _EFFICIENCY_WITHOUT_CATEGORY,
        "conversion_efficiency": _EFFICIENCY_WITHOUT_CATEGORY,
    },
}


def sensor_descriptions(device: VenusDevice) -> list[Description]:
    """Return the sensors this device model has."""
    return descriptions_for(device, SENSORS, SENSOR_OVERRIDES)



NUMBERS: tuple[Description, ...] = (
    Description(
        key="set_charge_power",
        component="control",
        native_unit_of_measurement="W",
        native_min_value=0,
        native_max_value=2500,
        native_step=50,
        icon="mdi:battery-arrow-up-outline",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="set_discharge_power",
        component="control",
        native_unit_of_measurement="W",
        native_min_value=0,
        native_max_value=2500,
        native_step=50,
        icon="mdi:battery-arrow-down-outline",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="max_charge_power",
        component="control",
        native_unit_of_measurement="W",
        native_min_value=0,
        native_max_value=2500,
        native_step=50,
        icon="mdi:battery-arrow-up-outline",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="max_discharge_power",
        component="control",
        native_unit_of_measurement="W",
        native_min_value=0,
        native_max_value=2500,
        native_step=50,
        icon="mdi:battery-arrow-down-outline",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="charging_cutoff_capacity",
        component="control",
        native_unit_of_measurement="%",
        native_min_value=80,
        native_max_value=100,
        native_step=1,
        icon="mdi:battery-arrow-up-outline",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="discharging_cutoff_capacity",
        component="control",
        native_unit_of_measurement="%",
        native_min_value=12,
        native_max_value=30,
        native_step=1,
        icon="mdi:battery-arrow-down-outline",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="charge_to_soc",
        component="control",
        native_unit_of_measurement="%",
        native_min_value=12,
        native_max_value=100,
        native_step=1,
        icon="mdi:battery-sync-outline",
        entity_registry_enabled_default=False,
    ),
    *(
        Description(
            key=f"schedule_{index}_start",
            component=f"schedule_{index}",
            field="start",
            entity_category="config",
            native_unit_of_measurement="min",
            native_min_value=0,
            native_max_value=2358,
            native_step=1,
            icon="mdi:clock-start",
            entity_registry_enabled_default=False,
        )
        for index in range(1, 7)
    ),
    *(
        Description(
            key=f"schedule_{index}_end",
            component=f"schedule_{index}",
            field="end",
            entity_category="config",
            native_unit_of_measurement="min",
            native_min_value=1,
            native_max_value=2359,
            native_step=1,
            icon="mdi:clock-end",
            entity_registry_enabled_default=False,
        )
        for index in range(1, 7)
    ),
    *(
        Description(
            key=f"schedule_{index}_mode",
            component=f"schedule_{index}",
            field="mode",
            entity_category="config",
            native_unit_of_measurement="W",
            native_min_value=-2500,
            native_max_value=2500,
            native_step=1,
            icon="mdi:cog",
            entity_registry_enabled_default=False,
        )
        for index in range(1, 7)
    ),
)

# The Venus A has a 1500 W inverter.
_VENUS_A_POWER = {"native_max_value": 1500}
_VENUS_A_SCHEDULE_POWER = {"native_min_value": -1500, "native_max_value": 1500}

NUMBER_OVERRIDES: dict[type[VenusDevice], dict[str, dict[str, Any]]] = {
    VenusA: {
        "set_charge_power": _VENUS_A_POWER,
        "set_discharge_power": _VENUS_A_POWER,
        "max_charge_power": _VENUS_A_POWER,
        "max_discharge_power": _VENUS_A_POWER,
        **{f"schedule_{index}_mode": _VENUS_A_SCHEDULE_POWER for index in range(1, 7)},
    },
}


def number_descriptions(device: VenusDevice) -> list[Description]:
    """Return the numbers this device model has."""
    return descriptions_for(device, NUMBERS, NUMBER_OVERRIDES)



BINARY_SENSORS: tuple[Description, ...] = (
    Description(
        key="wifi_status",
        component="network",
        entity_category="diagnostic",
        device_class="connectivity",
        icon="mdi:check-network-outline",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="cloud_status",
        component="network",
        entity_category="diagnostic",
        device_class="connectivity",
        icon="mdi:cloud-outline",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="discharge_limit_mode",
        component="control",
        icon="mdi:battery-arrow-down-outline",
        entity_registry_enabled_default=False,
    ),
)

CONNECTION = Description(
    key="modbus_connection",
    entity_category="diagnostic",
    device_class="connectivity",
)


def binary_sensor_descriptions(device: VenusDevice) -> list[Description]:
    """Return the binary sensors this device model has."""
    return descriptions_for(device, BINARY_SENSORS)



_WEEKDAYS = {
    "sunday": 64,
    "monday": 1,
    "tuesday": 2,
    "wednesday": 4,
    "thursday": 8,
    "friday": 16,
    "saturday": 32,
}

SELECTS: tuple[Description, ...] = (
    Description(
        key="user_work_mode",
        component="control",
        options_map={"manual": 0, "anti_feed": 1, "trade_mode": 2},
    ),
    Description(
        key="force_mode",
        component="control",
        options_map={"standby": 0, "charge": 1, "discharge": 2},
        entity_registry_enabled_default=False,
    ),
    Description(
        key="grid_standard",
        component="control",
        options_map={
            "Auto": 0,
            "EN50549": 1,
            "Netherlands": 2,
            "Germany": 3,
            "Austria": 4,
            "United Kingdom": 5,
            "Spain": 6,
            "Poland": 7,
            "Italy": 8,
            "China": 9,
        },
    ),
    *(
        Description(
            key=f"schedule_{index}_days",
            component=f"schedule_{index}",
            field="days",
            entity_category="config",
            options_map=_WEEKDAYS,
            entity_registry_enabled_default=False,
        )
        for index in range(1, 7)
    ),
)


def select_descriptions(device: VenusDevice) -> list[Description]:
    """Return the selects this device model has."""
    return descriptions_for(device, SELECTS)



SWITCHES: tuple[Description, ...] = (
    Description(
        key="backup_function",
        component="control",
        command_on=0,
        command_off=1,
    ),
    Description(
        key="rs485_control_mode",
        component="control",
        command_on=21930,
        command_off=21947,
        entity_registry_enabled_default=False,
    ),
    *(
        Description(
            key=f"schedule_{index}_enabled",
            component=f"schedule_{index}",
            field="enabled",
            entity_category="config",
            command_on=1,
            command_off=0,
            icon="mdi:power",
            entity_registry_enabled_default=False,
        )
        for index in range(1, 7)
    ),
)


def switch_descriptions(device: VenusDevice) -> list[Description]:
    """Return the switches this device model has."""
    return descriptions_for(device, SWITCHES)



BUTTONS: tuple[Description, ...] = (
    Description(
        key="reset_device",
        component="commands",
        entity_category="diagnostic",
        command=21930,
        icon="mdi:restart",
        entity_registry_enabled_default=False,
    ),
    Description(
        key="factory_reset",
        component="commands",
        entity_category="diagnostic",
        command=21930,
        icon="mdi:factory",
        entity_registry_enabled_default=False,
    ),
)


def button_descriptions(device: VenusDevice) -> list[Description]:
    """Return the buttons this device model has."""
    return descriptions_for(device, BUTTONS)



DESCRIPTIONS={"sensor":sensor_descriptions,"number":number_descriptions,"binary_sensor":binary_sensor_descriptions,"select":select_descriptions,"switch":switch_descriptions,"button":button_descriptions}
