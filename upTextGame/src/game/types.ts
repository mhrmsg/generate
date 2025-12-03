// 定义离线剧情库的数据结构

// 1. 人物性格特质
export type PersonalityType = 'tsundere' | 'gentle' | 'heroic' | 'calculating' | 'innocent';

// 2. 互动响应模板
export interface InteractionResponse {
  mood_threshold: number; // 需要的心情/好感度门槛
  text: string[]; // 具体的文本列表（随机选一条）
}

// 3. 红颜数据结构 (扩展版)
export interface PartnerData {
  id: string;
  name: string;
  title: string;
  personality: PersonalityType;
  desc: string;
  
  // 专属对话库
  dialogues: {
    greeting: InteractionResponse[]; // 见面
    gift_received: { // 收到礼物
      liked: string[];
      disliked: string[];
      neutral: string[];
    };
    dual_cultivation: { // 双修
      success: string[];
      reject: string[];
    };
    idle: string[]; // 闲聊
  };

  // 专属剧情事件链
  events: string[]; // 关联的事件ID列表
}

// 4. 剧情事件结构 (扩展版)
export interface StoryEvent {
  id: string;
  category: 'adventure' | 'combat' | 'romance' | 'mystery';
  requirements: { // 触发条件
    min_realm?: number;
    min_reputation?: number;
    required_item?: string;
    required_partner?: string;
  };
  title: string;
  content: string; // 事件正文
  choices: {
    text: string;
    outcome_text: string; // 结果文本
    rewards?: {
      item?: string;
      cultivation?: number;
      reputation?: number;
      partner_favor?: number; // 关联红颜的好感度变化
    };
  }[];
}

