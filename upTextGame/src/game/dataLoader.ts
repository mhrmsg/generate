import type { PartnerData, StoryEvent } from './types';
// 导入 JSON 数据
// 注意：在 tsconfig.json 中可能需要开启 resolveJsonModule，Vite 默认支持
import generatedPartners from '../assets/data/partners.json';
import generatedEvents from '../assets/data/events.json';

// 默认的基础数据 (保留南宫婉作为保底)
const DEFAULT_PARTNERS: PartnerData[] = [
    {
        id: 'nan_gong_wan',
        name: '南宫婉',
        title: '掩月仙子',
        personality: 'tsundere',
        desc: '掩月宗长老，性情高傲，实则外冷内热。',
        dialogues: {
            greeting: [
                { mood_threshold: 0, text: ["哼，你也在这里？", "别挡路。"] },
                { mood_threshold: 50, text: ["是你啊...今日修为可有精进？", "怎么，又想来讨打？"] },
                { mood_threshold: 80, text: ["一直在等你呢。", "看到你平安无事，我便安心了。"] }
            ],
            gift_received: {
                liked: ["这...算你有心了。", "既然你执意要送，本宫就勉为其难收下。"],
                disliked: ["拿走，这种垃圾也配入我眼？", "你是在羞辱我吗？"],
                neutral: ["多谢。", "放在那吧。"]
            },
            dual_cultivation: {
                success: ["闭上眼...不许乱看。", "今日便助你一臂之力。"],
                reject: ["登徒子，休得无礼！", "现在还不是时候。"]
            },
            idle: [
                "听说掩月宗最近又出了个天才...",
                "修仙界残酷，你可要好自为之。",
                "昨晚夜观天象，似乎有异宝出世。"
            ]
        },
        events: ['event_ngw_1']
    }
];

const DEFAULT_EVENTS: StoryEvent[] = [
    {
        id: 'event_ngw_1',
        category: 'romance',
        requirements: { min_realm: 1, required_partner: 'nan_gong_wan' },
        title: '月下独酌',
        content: '夜晚，你经过花园，发现南宫婉独自一人对着月亮发呆，手中拿着一壶清酒，神色似乎有些落寞。',
        choices: [
            {
                text: '上前共饮',
                outcome_text: '她有些惊讶，但没有拒绝。你们对月共饮，她向你吐露了些许心事，原来是想起了往昔的同门。',
                rewards: { partner_favor: 5, cultivation: 10 }
            },
            {
                text: '默默离开',
                outcome_text: '你不想打扰这份宁静，悄悄离开了。第二天她看你的眼神似乎柔和了一些。',
                rewards: { partner_favor: 2 }
            }
        ]
    }
];

// 合并数据
// 强制类型转换，因为直接导入的 JSON 可能被推断为具体的值类型而不是接口类型
const PARTNER_DB: Record<string, PartnerData> = {};
const EVENT_DB: Record<string, StoryEvent> = {};

// 初始化函数
function initDB() {
    // 加载默认数据
    DEFAULT_PARTNERS.forEach(p => PARTNER_DB[p.id] = p);
    DEFAULT_EVENTS.forEach(e => EVENT_DB[e.id] = e);

    // 加载生成的数据
    (generatedPartners as any[]).forEach((p: PartnerData) => {
        if (p.id) PARTNER_DB[p.id] = p;
    });

    (generatedEvents as any[]).forEach((e: StoryEvent) => {
        if (e.id) EVENT_DB[e.id] = e;
    });

    console.log(`Loaded ${Object.keys(PARTNER_DB).length} partners and ${Object.keys(EVENT_DB).length} events.`);
}

initDB();

export class DataLoader {
    static getPartner(id: string): PartnerData | null {
        return PARTNER_DB[id] || null;
    }

    static getEvent(id: string): StoryEvent | null {
        return EVENT_DB[id] || null;
    }

    static getRandomEvent(): StoryEvent | null {
        const keys = Object.keys(EVENT_DB);
        if (keys.length === 0) return null;
        const key = keys[Math.floor(Math.random() * keys.length)];
        return EVENT_DB[key];
    }

    static getAllPartners(): PartnerData[] {
        return Object.values(PARTNER_DB);
    }
}
