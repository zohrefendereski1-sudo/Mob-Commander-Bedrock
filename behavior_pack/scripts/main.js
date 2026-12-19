import { world, EquipmentSlot, ItemStack } from "@minecraft/server";

const SELECTOR = "mobcommander:mob_selector";
const BATTLE = "mobcommander:battle_wand";
const EQUIPMENT = "mobcommander:equipment_wand";
const SELECTED = "mc_selected";
let nextTeam = "red";
let armorPreset = 0;
const armorSets = [
  ["minecraft:leather_helmet", "minecraft:leather_chestplate", "minecraft:leather_leggings", "minecraft:leather_boots"],
  ["minecraft:iron_helmet", "minecraft:iron_chestplate", "minecraft:iron_leggings", "minecraft:iron_boots"],
  ["minecraft:diamond_helmet", "minecraft:diamond_chestplate", "minecraft:diamond_leggings", "minecraft:diamond_boots"],
  []
];

world.afterEvents.entityHitEntity.subscribe((event) => {
  const player = event.damagingEntity;
  const target = event.hitEntity;
  if (player.typeId !== "minecraft:player" || target.typeId === "minecraft:player") return;
  const inventory = player.getComponent("minecraft:inventory");
  const held = inventory?.container?.getItem(player.selectedSlotIndex);
  if (!held) return;

  if (held.typeId === SELECTOR) {
    if (target.hasTag(SELECTED)) {
      target.removeTag(SELECTED);
      player.sendMessage("Mob Commander: selection cleared.");
    } else {
      target.addTag(SELECTED);
      player.sendMessage("Mob Commander: mob selected.");
    }
    return;
  }

  if (held.typeId === BATTLE) {
    if (!target.hasTag(SELECTED)) {
      player.sendMessage("Select a mob first with the Mob Selector.");
      return;
    }
    target.removeTag("mc_team_red");
    target.removeTag("mc_team_blue");
    target.addTag(nextTeam === "red" ? "mc_team_red" : "mc_team_blue");
    target.nameTag = (nextTeam === "red" ? "§c[RED]§r " : "§9[BLUE]§r ") + target.typeId;
    player.sendMessage("Assigned to " + nextTeam.toUpperCase() + " team.");
    nextTeam = nextTeam === "red" ? "blue" : "red";
    return;
  }

  if (held.typeId === EQUIPMENT) {
    if (!target.hasTag(SELECTED)) {
      player.sendMessage("Select a mob first with the Mob Selector.");
      return;
    }
    const equippable = target.getComponent("minecraft:equippable");
    if (!equippable) {
      player.sendMessage("This mob cannot wear equipment.");
      return;
    }
    const set = armorSets[armorPreset];
    const slots = [EquipmentSlot.Head, EquipmentSlot.Chest, EquipmentSlot.Legs, EquipmentSlot.Feet];
    for (let i = 0; i < slots.length; i++) {
      equippable.setEquipment(slots[i], set[i] ? new ItemStack(set[i]) : undefined);
    }
    player.sendMessage("Armor preset " + (armorPreset + 1) + " applied.");
    armorPreset = (armorPreset + 1) % armorSets.length;
  }
});
