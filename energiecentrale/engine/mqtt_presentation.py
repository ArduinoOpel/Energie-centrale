"""Readable Dutch MQTT discovery metadata, without changing entity identity."""
import re
from .configuration import configured_phase
from .settings import SETTINGS

VERSION="2.0.4"
LABELS={
    "dag_geladen":"Vandaag geladen (externe meter)", "dag_ontladen":"Vandaag ontladen (externe meter)", "zonnepanelen_dag":"Vandaag opgewekt",
    "accunaam":"Accunaam", "status":"Regelstatus", "auto":"Automatisch bedrijf",
    "modus":"Bedrijfsmodus", "manual_charge_power":"Handmatig laadvermogen",
    "manual_discharge_power":"Handmatig ontlaadvermogen", "modbus_connection":"Modbus-verbinding",
    "battery_soc":"Acculading", "battery_power":"DC-accuvermogen", "battery_voltage":"DC-accuspanning",
    "battery_current":"DC-accustroom", "battery_total_energy":"Accucapaciteit",
    "stored_energy":"Opgeslagen energie", "battery_cycle_count":"Aantal laadcycli",
    "battery_cycle_count_calc":"Berekende laadcycli", "internal_temperature":"Interne temperatuur",
    "internal_mos1_temperature":"Temperatuur MOS1", "internal_mos2_temperature":"Temperatuur MOS2",
    "ac_voltage":"AC-netspanning", "ac_current":"AC-netstroom", "ac_power":"AC-vermogen omvormer",
    "ac_frequency":"AC-netfrequentie", "inverter_state":"Omvormerstatus",
    "meter_actief_vermogen":"AC-vermogen (externe meter)", "meter_spanning":"Spanning (externe meter)",
    "meter_stroom":"Stroom (externe meter)", "meter_frequentie":"Frequentie (externe meter)",
    "meter_afgenomen_energie":"Afgenomen energie (externe meter)",
    "meter_teruggeleverde_energie":"Teruggeleverde energie (externe meter)",
    "total_charging_energy":"Totaal geladen energie", "total_discharging_energy":"Totaal ontladen energie",
    "total_daily_charging_energy":"Vandaag geladen", "total_daily_discharging_energy":"Vandaag ontladen",
    "total_monthly_charging_energy":"Deze maand geladen", "total_monthly_discharging_energy":"Deze maand ontladen",
    "max_cell_temperature":"Hoogste celtemperatuur", "min_cell_temperature":"Laagste celtemperatuur",
    "max_cell_voltage":"Hoogste celspanning", "min_cell_voltage":"Laagste celspanning",
    "fault_status":"Storingsstatus", "alarm_status":"Alarmstatus", "modbus_address":"Modbus-adres",
    "ac_offgrid_voltage":"Noodstroomspanning", "ac_offgrid_current":"Noodstroomstroom", "ac_offgrid_power":"Noodstroomvermogen",
    "wifi_signal_strength":"Wifi-signaalsterkte", "bluetooth_status":"Bluetooth-status",
    "wifi_status":"Wifi-status", "cloud_status":"Cloudverbinding", "device_ip":"IP-adres accu",
    "gateway_ip":"IP-adres gateway", "device_name":"Apparaatnaam", "sn_code":"Serienummer",
    "software_version":"Softwareversie accu", "bms_version":"BMS-versie", "ems_version":"EMS-versie",
    "comm_module_firmware":"Firmware communicatiemodule", "ble_mac_address":"Bluetooth MAC-adres",
    "vms_version":"VMS-versie", "firmware_version":"Firmwareversie",
    "round_trip_efficiency_total":"Totaal laad-/ontlaadrendement",
    "round_trip_efficiency_monthly":"Maandrendement laad-/ontladen","conversion_efficiency":"Omvormerrendement",
    "solar_power_total":"Totaal PV-ingangsvermogen", "set_charge_power":"Modbus-register laadvermogen",
    "set_discharge_power":"Modbus-register ontlaadvermogen", "max_charge_power":"Maximaal laadvermogen accu",
    "max_discharge_power":"Maximaal ontlaadvermogen accu", "charging_cutoff_capacity":"Bovengrens acculading",
    "discharging_cutoff_capacity":"Ondergrens acculading","charge_to_soc":"Laden tot acculading",
    "discharge_limit_mode":"Ontlaadbegrenzing", "user_work_mode":"Gebruikersmodus (accu)",
    "force_mode":"Geforceerde modus (accu)", "grid_standard":"Netcode",
    "backup_function":"Noodstroomfunctie", "rs485_control_mode":"RS485-bediening",
    "reset_device":"Accu herstarten","factory_reset":"Fabrieksinstellingen herstellen",
    "softwareversie":"Softwareversie Energiecentrale","regelaar_opnieuw_starten":"Regelaar opnieuw starten",
}
# Everyday values stay in the main section. Extra and raw-register values
# go under Configuration/Diagnostics without deleting existing entities.
MAIN={"dag_geladen","dag_ontladen","status","auto","modus","manual_charge_power","manual_discharge_power","battery_soc","stored_energy",
      "battery_power","ac_power","meter_actief_vermogen","total_daily_charging_energy","total_daily_discharging_energy",
      "total_charging_energy","total_discharging_energy","inverter_state"}
IMPORTANT_DIAGNOSTICS={"modbus_connection","fault_status","alarm_status","rs485_control_mode","internal_temperature",
                       "battery_total_energy","battery_cycle_count","conversion_efficiency"}

def display_name(key):
    if key in LABELS:return LABELS[key]
    if key.startswith("instelling_"):
        spec=SETTINGS.get(key.removeprefix("instelling_"))
        if spec:return spec.label
    if match:=re.fullmatch(r"zonnepanelen_l([123])_vermogen",key):
        return "PV-vermogen fase L"+match[1]
    if match:=re.fullmatch(r"battery_soc_(\d+)",key):
        return "Acculading batterijmodule "+match[1]
    if match:=re.fullmatch(r"battery_(\d+)_cell_(\d+)_voltage",key):
        return f"Celspanning · module {match[1]} · cel {match[2]}"
    if match:=re.fullmatch(r"mppt(\d+)_(voltage|current|power)",key):
        return "PV-ingang "+match[1]+" · "+{"voltage":"Spanning","current":"Stroom","power":"Vermogen"}[match[2]]
    if match:=re.fullmatch(r"schedule_(\d+)_(start|end|mode|days|enabled)",key):
        return "Tijdschema "+match[1]+" · "+{"start":"Begintijd","end":"Eindtijd","mode":"Modus","days":"Dagen","enabled":"Ingeschakeld"}[match[2]]
    return key.replace("_"," ").capitalize()

def discovery_presentation(eid,config):
    domain,obj=eid.split(".",1)
    key=obj.removeprefix("energie_balans_")
    daily=re.fullmatch(r"energiecentrale_accu_([123])_(geladen|ontladen)_dag",key)
    if daily:key=f"fase_{daily[1]}_dag_{daily[2]}"
    elif key=="energiecentrale_pv_opwek_dag":key="zonnepanelen_dag"
    match=re.fullmatch(r"fase_([123])_(.+)",key)
    if match:
        slot=int(match[1]);key=match[2]
        rows=config.get("fasen",[])
        row=rows[slot-1] if len(rows)>=slot else {}
        physical=configured_phase(row)
        name=str(row.get("accu_naam") or f"Accu {slot}").strip() or f"Accu {slot}"
        label=f"{name} · {physical}" if physical else name
        device={"identifiers":[f"energiecentrale_accu_slot_{slot}"],"name":label,
                "manufacturer":"Marstek","model":row.get("device_version") or "Venus",
                "via_device":"energiecentrale_accuregeling","sw_version":VERSION}
    elif key.startswith("zonnepanelen_"):
        device={"identifiers":["energiecentrale_zonnepanelen"],"name":"Energiecentrale · Zonnepanelen",
                "via_device":"energiecentrale_accuregeling","manufacturer":"Energiecentrale","model":"PV-meters","sw_version":VERSION}
    else:
        device={"identifiers":["energiecentrale_accuregeling"],"name":"Energiecentrale · Regeling",
                "manufacturer":"Energiecentrale","model":"Accuregelaar","sw_version":VERSION}
    result={"name":display_name(key),"device":device}
    if match and key not in MAIN:
        result["entity_category"]="config" if domain in ("number","switch","select","button") else "diagnostic"
        if key not in IMPORTANT_DIAGNOSTICS and ((key.startswith(("battery_soc_","mppt","schedule_")) or re.fullmatch(r"battery_\d+_cell_\d+_voltage",key)) or key in {
            "device_name","sn_code","ble_mac_address","gateway_ip","device_ip","vms_version","bms_version","ems_version",
            "comm_module_firmware","firmware_version","wifi_signal_strength","bluetooth_status","wifi_status","cloud_status",
            "internal_mos1_temperature","internal_mos2_temperature","modbus_address"}):
            result["enabled_by_default"]=False
    elif key.startswith("instelling_"):
        result["entity_category"]="config"
        result["enabled_by_default"]=False
    elif key=="softwareversie":
        result["entity_category"]="diagnostic"
    return result
