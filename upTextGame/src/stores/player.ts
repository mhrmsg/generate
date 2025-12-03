import { defineStore } from 'pinia';
import { REALMS } from '../game/constants';

export interface Partner {
  id: string;
  name: string;
  desc: string;
  art: string;
  favorability: number; // 好感度 0-100
  isUnlocked: boolean;
}

export interface Spell {
  name: string;
  level: number;
  proficiency: number;
  maxProficiency: number;
  type: 'active' | 'passive';
  desc: string;
  power: number;
}

export interface PlayerState {
  name: string;
  realmIndex: number; // 对应 REALMS 的索引
  cultivation: number; // 当前修为
  maxCultivation: number; // 当前境界上限
  health: number;
  maxHealth: number;
  attributes: {
    body: number; // 体魄
    spirit: number; // 神识
    agility: number; // 身法
    luck: number; // 机缘
  };
  inventory: Record<string, number>;
  reputation: number; // 声望
  alignment: number; // 正邪值
  relationships: string[];
  partners: Partner[]; // 后宫列表
  spells: Spell[]; // 技能列表
  perks: string[]; // 肉鸽天赋
}

export const usePlayerStore = defineStore('player', {
  state: (): PlayerState => ({
    name: '韩立', // 默认名
    realmIndex: 0, // 凡人
    cultivation: 0,
    maxCultivation: 100,
    health: 100,
    maxHealth: 100,
    attributes: {
      body: 10,
      spirit: 10,
      agility: 10,
      luck: 10
    },
    inventory: {
      '灵石': 0
    },
    reputation: 0,
    alignment: 0,
    relationships: [],
    partners: [],
    spells: [],
    perks: []
  }),
  getters: {
    realmName: (state) => REALMS[state.realmIndex] || '未知',
    progressPercent: (state) => Math.min(100, Math.floor((state.cultivation / state.maxCultivation) * 100)),
    alignmentLabel: (state) => {
      if (state.alignment > 50) return '正道楷模';
      if (state.alignment > 10) return '侠义之士';
      if (state.alignment < -50) return '魔道巨擘';
      if (state.alignment < -10) return '心术不正';
      return '亦正亦邪';
    },
    // 计算总战力 (简单算法)
    combatPower: (state) => {
      let power = state.attributes.body * 2 + state.attributes.spirit * 2;
      state.spells.forEach(s => power += s.power * s.level);
      // 加上道侣加成
      state.partners.forEach(p => {
        if(p.isUnlocked) power += Math.floor(p.favorability / 10);
      });
      return power;
    }
  },
  actions: {
    gainCultivation(amount: number) {
      // 检查是否有修炼速度加成的天赋
      let multiplier = 1;
      if (this.perks.includes('天灵根')) multiplier += 0.5;
      if (this.spells.some(s => s.name === '长春功')) multiplier += 0.2;
      
      this.cultivation += Math.floor(amount * multiplier);
      if (this.cultivation >= this.maxCultivation) {
        this.cultivation = this.maxCultivation;
      }
    },
    heal(amount: number) {
      this.health = Math.min(this.maxHealth, this.health + amount);
    },
    damage(amount: number) {
      // 检查防御天赋
      if (this.perks.includes('金刚不坏') && Math.random() < 0.2) {
        return; // 20%概率免伤
      }
      this.health = Math.max(0, this.health - amount);
    },
    addItem(item: string, count: number = 1) {
      if (!this.inventory[item]) {
        this.inventory[item] = 0;
      }
      this.inventory[item] += count;
    },
    modifyAlignment(amount: number) {
      this.alignment = Math.max(-100, Math.min(100, this.alignment + amount));
    },
    addRelationship(note: string) {
      if (!this.relationships.includes(note)) {
        this.relationships.push(note);
      }
    },
    // 新增：添加法术
    addSpell(spellTemplate: Partial<Spell>) {
      const exists = this.spells.find(s => s.name === spellTemplate.name);
      if (!exists) {
        this.spells.push({
          name: spellTemplate.name || '未知功法',
          level: 1,
          proficiency: 0,
          maxProficiency: 100,
          type: spellTemplate.type || 'active',
          desc: spellTemplate.desc || '',
          power: spellTemplate.power || 10
        });
      } else {
        exists.level++; // 如果已有，升级
      }
    },
    // 新增：结识道侣
    addPartner(partnerTemplate: Partner) {
      if (!this.partners.find(p => p.id === partnerTemplate.id)) {
        this.partners.push({
          ...partnerTemplate,
          favorability: 10, // 初始好感
          isUnlocked: true
        });
      }
    },
    // 新增：添加天赋
    addPerk(perkName: string) {
      if (!this.perks.includes(perkName)) {
        this.perks.push(perkName);
        // 立即生效的属性
        if (perkName === '蛮荒圣体') this.maxHealth += 500;
      }
    },
    advanceRealm() {
      if (this.realmIndex < REALMS.length - 1) {
        this.realmIndex++;
        this.cultivation = 0;
        this.maxCultivation *= 2.5; // 简单的数值膨胀
        this.maxHealth *= 2;
        this.health = this.maxHealth;
        return true;
      }
      return false;
    }
  }
});
