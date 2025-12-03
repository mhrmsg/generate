import { usePlayerStore } from '../stores/player';
import { useGameLogStore } from '../stores/gameLog';

export interface Choice {
  text: string;
  action: (player: any, log: any) => void;
  style?: string; // 'danger' | 'gold' | 'normal'
}

export interface GameEvent {
  id: string;
  title: string;
  description: string;
  choices: Choice[];
  condition?: (player: any) => boolean; // 触发条件
}

// 辅助函数：概率判断
const chance = (percent: number) => Math.random() * 100 < percent;

// ================== 事件库 ==================

export const EVENTS: GameEvent[] = [
  // --- 儿女情仇篇 ---
  {
    id: 'lover_meet_1',
    title: '坊市偶遇',
    description: '你在坊市闲逛，忽见前方一阵骚动。一名身着淡绿长裙的女修似乎正被几名轻浮散修纠缠，那女修眉目如画，却面带寒霜，似乎受了伤无法动用灵力。',
    choices: [
      {
        text: '路见不平，拔剑相助！',
        style: 'gold',
        action: (p, l) => {
          if (chance(70)) {
            l.addLog('你祭出法器，三两下便逼退了那几名宵小。女修感激地看了你一眼：“多谢道友解围，在下黄枫谷陈巧倩，日后必有重谢。”', 'gain');
            p.addRelationship('救助陈巧倩');
            p.modifyAlignment(5);
            p.reputation += 5;
          } else {
            l.addLog('你不敌对方人多势众，被打得鼻青脸肿，那女修趁乱逃走了。你只觉得不仅丢人，还丢了灵石。', 'danger');
            p.damage(15);
            p.reputation -= 2;
          }
        }
      },
      {
        text: '多一事不如少一事，悄悄溜走',
        action: (p, l) => {
          l.addLog('你压低斗笠，混入人群匆匆离去。身后隐约传来打斗声，你心中虽有一丝愧疚，但修仙界明哲保身才是硬道理。', 'normal');
          p.modifyAlignment(-2);
        }
      }
    ]
  },
  {
    id: 'lover_duel_1',
    title: '比武招亲',
    description: '路过燕翎堡，听闻燕家老祖正在为掌上明珠燕如嫣举办比武招亲。台下人山人海，台上那燕如嫣果然有倾国倾城之貌，且天资卓越。',
    choices: [
      {
        text: '一时技痒，上台一试！',
        style: 'gold',
        action: (p, l) => {
          if (p.cultivation > 50 || p.attributes.body > 20) {
            l.addLog('你力战群雄，技惊四座！燕如嫣对你美目流盼。可惜燕家老祖看你是一介散修，便推脱说需从长计议，赠你一瓶丹药作为补偿。', 'gain');
            p.addItem('合气丹', 1);
            p.reputation += 10;
            p.addRelationship('燕如嫣的青睐');
          } else {
            l.addLog('你刚上台就被一名筑基期的高手一脚踹了下来，引得台下哄堂大笑。', 'danger');
            p.damage(10);
            p.reputation -= 5;
          }
        }
      },
      {
        text: '看个热闹罢了',
        action: (p, l) => {
          l.addLog('你在台下嗑着瓜子看了一场好戏，感叹修仙界果然卧虎藏龙。', 'normal');
        }
      }
    ]
  },
  
  // --- 快意恩仇篇 ---
  {
    id: 'combat_revenge_1',
    title: '仇家上门',
    description: '正当你在野外打坐恢复法力时，突然感到一阵杀气！多年前你曾因争夺一株灵草而打伤的“黑煞教”弟子，竟然带着帮手找上门来了！',
    condition: (p) => p.alignment < 0 || p.reputation > 10, // 坏人或者有名气的人容易被找麻烦
    choices: [
      {
        text: '斩草除根，一个不留！',
        style: 'danger',
        action: (p, l) => {
          if (chance(60 + p.attributes.body)) {
            l.addLog('你手段尽出，经过一番苦战，终于将这两人斩杀于剑下！你在他们身上搜出了一些灵石。', 'combat');
            p.addItem('灵石', 5);
            p.damage(20);
            p.modifyAlignment(-5); // 杀戮增加魔性
          } else {
            l.addLog('对方人多势众，你双拳难敌四手，只能施展血遁之术狼狈逃窜，修为大损！', 'danger');
            p.damage(40);
            p.cultivation = Math.max(0, p.cultivation - 10);
          }
        }
      },
      {
        text: '赔礼道歉，破财免灾',
        action: (p, l) => {
          if (p.inventory['灵石'] >= 5) {
            p.inventory['灵石'] -= 5;
            l.addLog('你忍痛交出5块灵石，对方这才骂骂咧咧地离开了。这笔账，你记下了！', 'normal');
            p.addRelationship('受黑煞教勒索');
          } else {
            l.addLog('你想赔钱，奈何囊中羞涩！对方大怒，将你暴打一顿抢走了所有草药。', 'danger');
            p.damage(30);
            p.inventory['草药'] = 0;
          }
        }
      }
    ]
  },

  // --- 奇遇冒险篇 ---
  {
    id: 'adventure_cave_1',
    title: '荒山古洞',
    description: '你在一处荒山追逐妖兽时，意外发现藤蔓掩映后有一个隐秘的洞口，洞内隐隐传出灵气波动，但也似乎伴随着危险的低吼。',
    choices: [
      {
        text: '富贵险中求，进！',
        style: 'gold',
        action: (p, l) => {
          const roll = Math.random();
          if (roll > 0.7) {
            l.addLog('洞内竟然是坐化前辈的遗府！你在石床上发现了一本古旧的心法残篇和一些灵石。', 'gain');
            p.addItem('灵石', 10);
            p.addItem('不知名残卷', 1);
            p.gainCultivation(20);
          } else if (roll > 0.4) {
            l.addLog('洞里只有一只二阶妖兽“铁背熊”，你费了九牛二虎之力才将其击退，只采到几株伴妖草。', 'combat');
            p.damage(15);
            p.addItem('伴妖草', 2);
          } else {
            l.addLog('这是一个陷阱！刚踏入一步，洞口崩塌，你被困了三天三夜才挖洞逃出来，饿得头晕眼花。', 'danger');
            p.health = 1;
          }
        }
      },
      {
        text: '太危险了，标记一下以后再说',
        action: (p, l) => {
          l.addLog('你谨慎地在地图上做了个标记，决定等修为更高了再来探索。', 'normal');
        }
      }
    ]
  },
  {
    id: 'adventure_beggar',
    title: '神秘乞丐',
    description: '闹市之中，一个衣衫褴褛的老乞丐拦住了你的去路，说看你骨骼惊奇，是一块修仙的好材料，想把手中的《如来神掌》...哦不，《长春功》卖给你。',
    choices: [
      {
        text: '给他一块灵石看看',
        action: (p, l) => {
          if (p.inventory['灵石'] >= 1) {
            p.inventory['灵石'] -= 1;
            if (chance(50)) {
              l.addLog('老乞丐嘿嘿一笑，丢给你一本破书就消失了。你仔细一看，竟然真的是一本颇有见地的心法注解！', 'gain');
              p.gainCultivation(15);
              p.attributes.spirit += 1;
            } else {
              l.addLog('老乞丐拿了灵石转眼就跑没影了，留下的书里全是乱涂乱画的春宫图...你感觉受到了欺骗。', 'normal');
            }
          } else {
            l.addLog('你摸了摸口袋，尴尬地发现一块灵石都没有，老乞丐鄙视地看了你一眼走了。', 'normal');
          }
        }
      },
      {
        text: '滚开，骗子！',
        style: 'danger',
        action: (p, l) => {
          l.addLog('你恶语相向，老乞丐眼中精光一闪，突然释放出一丝恐怖的威压！原来是游戏红尘的高人，你被震得气血翻涌。', 'danger');
          p.damage(20);
          p.addRelationship('得罪神秘高人');
        }
      }
    ]
  }
];

// 获取随机事件
export function getRandomEvent(player: any) {
  // 过滤出符合条件的事件
  const validEvents = EVENTS.filter(e => !e.condition || e.condition(player));
  if (validEvents.length === 0) return null;
  
  const index = Math.floor(Math.random() * validEvents.length);
  return validEvents[index];
}

