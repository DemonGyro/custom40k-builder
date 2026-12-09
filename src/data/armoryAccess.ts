import type { RosterEntry } from "../types/army";
import type { Armory, ArmoryAccess, FactionData, Unit } from "../types/data";

// Determines whether to show the armory access at the bottom of the unit card
export function unitHasArmoryAccess(unit: Unit): boolean {
    return hasDirectArmoryAccess(unit) || 
        (hasDirectArmoryAccess(unit.models[0]) && /\bCharacter\b/.test(unit.unit_type)) || 
        (unit.models.filter(model => hasDirectArmoryAccess(model)).length > 1 && unit.models.some(model => hasDirectArmoryAccess(model) && model.max > 1))
}

// Determines if an armory contains a specific category, or if no category is specified, whether it has any categories at all
export function armoryHasCategory(armory: ArmoryAccess[], category?: string): boolean {
    if (!armory || armory.length == 0) return false
    return (!category || armory.some(arm => (arm.categories.length > 0 && arm.categories.some(c => category?.toLowerCase().trim() == c.toLowerCase().trim()))))
}

// Determines if a model/unit has direct access to the armory (via its own armory property)
export function hasDirectArmoryAccess(accessor: {armory?: ArmoryAccess[]}, category?: string): boolean {
    return !!accessor.armory && armoryHasCategory(accessor.armory, category)
}

// Determines if a squad leader or champion has access to the armory, either directly or via a variant
export function championHasArmoryAccess(unit: Unit, category?: string): boolean {
    return variantHasArmoryAccess(unit, category) || squadLeaderHasArmoryAccess(unit, category)
}

export function squadLeaderHasArmoryAccess(unit: Unit, category?: string): boolean {
    return unit.models.length > 1 && unit.models.filter(m => m.min == m.max && m.min == 1 && hasDirectArmoryAccess(m, category)).length > 0
}

export function variantHasArmoryAccess(unit: Unit, category?: string): boolean {
    return unit.option_groups.some(o => !!o.variant_link && unit.variant_models.some(v => v.name == o.variant_link && hasDirectArmoryAccess(v, category)))
}

export function armoryAccessByModel(unit: Unit) {
  const armory_access: Record<string, ArmoryAccess[]> = {};
  // Models have unit armory access and their own
  const unit_armory = unit.armory ?? []
  unit.models.forEach(x => armory_access[x.name] = [...x.armory ?? [], ...unit_armory]);
  // Variant have additional options when selected (no need to include the unit armory again)
  unit.variant_models.forEach(x => armory_access[x.name] = x.armory ?? []);
  return armory_access;
}

export function effectiveArmory(item: RosterEntry, data: FactionData) {
    const fullArmory: Record<string, Armory> = {
        "-": data.armory_general,
        ...data.armory_marks,
        ...data.armory_legions
    }

    if (!!data.archetype_armory) {
        fullArmory["archetype"] = data.archetype_armory.general;
        for (const [k,v] of Object.entries(data.archetype_armory.marks)) {
            fullArmory["archetype_" + k] = v;
        }
    }
    if (!!data.allied) {
        for (const [af, afd] of Object.entries(data.allied)) {
            if (!!afd.armory_general) fullArmory["allied_" + af + "_general"] = afd.armory_general;
            for (const [k,v] of Object.entries(afd.armory_marks ?? {})) {
                fullArmory["allied_" + af + "_" + k] = v;
            }
            for (const [k,v] of Object.entries(afd.armory_legions ?? {})) {
                fullArmory["allied_" + af + "_" + k] = v;
            }
            
            if (!!afd.archetype_armory) {
                fullArmory["allied_" + af + "_archetype"] = afd.archetype_armory.general;
                for (const [k,v] of Object.entries(afd.archetype_armory.marks)) {
                    fullArmory["allied_" + af + "_archetype_" + k] = v;
                }
            }
        }
    }
    if (!!data.borrowable_armories) {
        for (const [k,v] of Object.entries(data.borrowable_armories)) {
            fullArmory["borrow_" + k] = v;
        }
    }
    return fullArmory;
}