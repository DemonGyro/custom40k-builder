import type { ArmoryAccess, Model, Unit } from "../types/data";

export function armoryHasCategory(armory: ArmoryAccess[], category?: string) {
    if (!armory || armory.length == 0) return false
    return (!category || armory.some(arm => (arm.categories.length > 0 && arm.categories.some(c => category?.toLowerCase().trim() == c.toLowerCase().trim()))))
}

export function modelHasArmoryAccess(model: Model, category?: string) {
    return !!model.armory && armoryHasCategory(model.armory, category);
}

export function hasArmoryAccess(unit: Unit, category?: string) {
    return !!unit.armory && armoryHasCategory(unit.armory, category);
}

export function championHasArmoryAccess(unit: Unit, category?: string) {
    return hasArmoryAccess(unit) || unit.option_groups.some(o => !!o.variant_link && unit.variant_models.some(v => v.name == o.variant_link && modelHasArmoryAccess(v, category)));
}