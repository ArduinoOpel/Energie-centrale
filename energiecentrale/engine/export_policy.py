"""Conservative 50 W setpoints; positive is charge/import, negative is discharge/export."""
import math

STEP=50

def net_text(net):
    if net>0:
        return f"Netafname {net:.0f} W"
    if net<0:
        return f"Netteruglevering {abs(net):.0f} W"
    return "Net in balans 0 W"

def quantize(target, charge_cap, discharge_cap):
    if target>0:
        return min(math.floor(charge_cap/STEP)*STEP,math.ceil(target/STEP)*STEP)
    return -min(math.floor(discharge_cap/STEP)*STEP,math.floor(abs(target)/STEP)*STEP)

def local_target(base,charge_cap,discharge_cap,margin):
    if base<0:
        return quantize(-base,charge_cap,discharge_cap)
    return quantize(min(0,margin-base),charge_cap,discharge_cap)

def allocate(rows, margin, extra_load=0):
    """Plan a steady-state net setpoint; never plan battery-driven local export.
    Cross-phase absorption offsets unavoidable *aggregate* export, not physical
    export on the surplus phase. Only called for fresh, unlocked auto phases.
    rows: (base load without battery, charge limit, discharge limit).
    """
    targets=[local_target(base,charge,discharge,margin) for base,charge,discharge in rows]
    residual=extra_load+sum(base+target for (base,_,_),target in zip(rows,targets))
    if residual>=0:
        return targets
    # Prefer using existing load instead of discharging a different battery.
    for i,target in enumerate(targets):
        extra=min(max(0,-target),math.ceil(-residual/STEP)*STEP)
        targets[i]+=extra
        residual+=extra
        if residual>=0:
            return targets
    # Use remaining charging headroom, including other phases.
    for i,(_,charge,_) in enumerate(rows):
        extra=min(max(0,math.floor(charge/STEP)*STEP-targets[i]),math.ceil(-residual/STEP)*STEP)
        targets[i]+=extra
        residual+=extra
        if residual>=0:
            break
    return targets
