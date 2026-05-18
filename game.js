/**
 * 社交反刍 - 剧情小游戏核心逻辑
 * 不使用框架，纯原生 JavaScript 实现
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- DOM 元素引用 ---
    const startScreen = document.getElementById('start-screen');
    const startBtn = document.getElementById('start-btn');
    const scene1 = document.getElementById('scene-1');
    
    // 检查是否是从“重新开始”跳过来的
    const isRestarting = sessionStorage.getItem('restarting') === 'true';
    if (isRestarting) {
        sessionStorage.removeItem('restarting');
        startScreen.classList.add('end-screen-fade-in');
    }
    
    // 模式选择与输入界面元素
    const modeSelectScreen = document.getElementById('mode-select-screen');
    const customTopicScreen = document.getElementById('custom-topic-screen');
    const customTopicInput = document.getElementById('custom-topic-input');
    const confirmCustomTopicBtn = document.getElementById('confirm-custom-topic-btn');
    const backToModeBtn = document.getElementById('back-to-mode-btn');
    
    // 续写模式界面元素
    const continueChatScreen = document.getElementById('continue-chat-screen');
    const continueChatInput = document.getElementById('continue-chat-input');
    const confirmContinueChatBtn = document.getElementById('confirm-continue-chat-btn');
    const backToModeBtn2 = document.getElementById('back-to-mode-btn-2');
    
    // 自定义回复相关元素
    const customReplyModal = document.getElementById('custom-reply-modal');
    const customReplyTextarea = document.getElementById('custom-reply-textarea');
    const sendCustomReplyBtn = document.getElementById('send-custom-reply-btn');
    const cancelCustomReplyBtn = document.getElementById('cancel-custom-reply-btn');
    
    // 通用选择框元素
    const genericChoiceModal = document.getElementById('generic-choice-modal');
    const genericChoiceTitle = document.getElementById('generic-choice-title');
    const genericChoiceButtons = document.getElementById('generic-choice-buttons');
    
    const modeCards = document.querySelectorAll('.new-mode-card');

    const scene2 = document.getElementById('scene-2');
    const dialogueBox = document.getElementById('dialogue-box');
    const dialogueText = document.getElementById('dialogue-text');
    const nextIndicator = document.querySelector('.next-indicator');
    
    // NPC 分支对话 UI 元素
    const npcDialogueUI = document.getElementById('npc-dialogue-ui');
    const npcSpeechText = document.getElementById('npc-speech-text');
    const playerOptionsList = document.getElementById('player-options-list');
    const moodSelector = document.getElementById('mood-selector');
    const moodBtns = document.querySelectorAll('.vn-mood-btn');
    const closeNpcBtn = document.getElementById('close-npc-dialogue-btn');

    // 结算页面元素
    const endScreen = document.getElementById('end-screen');
    const summaryContainer = document.getElementById('summary-container');
    const restartBtn = document.getElementById('restart-btn');

    const player = document.getElementById('player');
    const interactTooltip = document.getElementById('interact-tooltip');
    const phoneUI = document.getElementById('phone-ui');
    const closePhoneBtn = document.getElementById('close-phone-btn');
    const startChatBtn = document.getElementById('start-chat-btn');
    const sharedElements = document.getElementById('shared-elements');

    // 考虑时间计时器元素与变量
    const thinkTimerUI = document.getElementById('think-timer-ui');
    const timerValue = document.getElementById('timer-value');
    let thinkTimerInterval = null;
    let thinkTimeSeconds = 0;

    // 思维急停相关元素与文案
    const thoughtStopModal = document.getElementById('thought-stop-modal');
    const thoughtStopText = document.getElementById('thought-stop-text');
    const thoughtStopRestartBtn = document.getElementById('thought-stop-restart-btn');
    const thoughtStopContinueBtn = document.getElementById('thought-stop-continue-btn');
    
    // 测试工具相关元素
    const timerMinusBtn = document.getElementById('timer-minus-btn');
    const timerPlusBtn = document.getElementById('timer-plus-btn');
    
    const thoughtStopMessages = [
        "你已经想了很久啦。<br>也许可以先休息一下，不必急着得出结论。<br>有时候，别人并不会像我们想象中那样在意这些细节。",
        "其实，你已经做得很好了。<br>现在的焦虑，很多都是大脑在为了保护你而过度警报。<br>试着放下完美的执念吧。",
        "不用把所有的责任都扛在自己肩上。<br>允许事情暂时没有答案，也是一种勇敢。<br>深呼吸，看看周围真实的物品吧。",
        "你是不是又在心里预演那些糟糕的结果了？<br>那只是想象，并不是现实。<br>此刻，你很安全。",
        "时间一点点过去，你的心弦绷得太紧了。<br>不用立刻回复也没有关系的，<br>世界不会因为你慢了一点而崩塌。",
        "很多时候，我们其实是在和脑海里的幻影战斗。<br>先停下来吧，不要再苛责自己了。<br>你值得被温柔以待。"
    ];

    // 玩家移动速度相对屏幕宽度的百分比，适当减小以适应大屏幕
    // === 移动端检测与支持 ===
    function isMobileDevice() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }

    const state = {
        currentScene: 'start',
        dialogueIndex: 0,
        isTyping: false, // 是否正在打字机动画中
        keys: {
            left: false,
            right: false
        },
        playerPos: 50, // 玩家位置（百分比，相对于场景宽度）
        playerSpeed: 0.3, // 移动速度
        activeInteractable: null, // 当前可交互的物品
        isPhoneUIOpen: false, // 手机UI是否打开
        isNpcDialogueOpen: false, // NPC对话是否打开
        moodLog: [], // 记录玩家的心情选择
        sessionLog: [], // 游戏会话记录系统
        currentRoundData: null, // 当前这一轮对话的临时记录对象
        currentTopic: null, // 记录玩家选择的当前话题
        chatMode: 'preset', // 记录玩家选择的聊天模式
        mentorStyle: 'neutral', // 导师风格
        discipline: 'not-sure', // 学科
        isEndingConversation: false, // 标记是否正在强制结束对话
        isAnimating: false, // 标记是否正在播放过场动画
        ruminationLevel: 0, // 隐藏的“反刍状态”系统
        mobileMode: false, // 移动端模式标识
        sessionStartedAt: null,
        sessionEndedAt: null,
        conversationEndedAt: null,
        conversationEndMethod: null
    };

    // 初始化移动端模式
    state.mobileMode = isMobileDevice();
    if (state.mobileMode) {
        document.body.classList.add('mobile-mode');
        // 移动端由于屏幕小，稍微增加移动速度以改善体验
        state.playerSpeed = 0.5;
        
        // 动态修改 viewport，缩小移动端（特别是横屏时）的全局渲染比例
        // 相当于调整了 DPI，让所有元素视觉上变小，防止在小屏幕挤在一起或被裁切
        const viewportMeta = document.querySelector('meta[name="viewport"]');
        if (viewportMeta) {
            function updateViewportScale() {
                // 如果是横屏，缩小比例更严重一些以适应高度
                const isLandscape = window.innerWidth > window.innerHeight;
                const scale = isLandscape ? 0.6 : 0.75;
                viewportMeta.setAttribute('content', `width=device-width, initial-scale=${scale}, maximum-scale=${scale}, user-scalable=no`);
            }
            
            updateViewportScale();
            window.addEventListener('resize', updateViewportScale);
            window.addEventListener('orientationchange', updateViewportScale);
        }
    }

    // --- 大模型 API 配置 ---
    const LLM_CONFIG = {
        useApi: true, // 是否开启 API 模式。如果设为 true 且请求失败，会自动回退到 mock 模式
        apiUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', // 填写阿里云 API 地址，必须包含 /chat/completions
        apiKey: 'sk-18efc3c315184617ab1b9763902d9b38', // 填写你的阿里云 API Key
        model: 'qwen-plus' // 填入你想使用的模型名称
    };

    // --- 模拟 NPC 分支对话数据 (Mock 模式) ---
    // 每个节点包含：mentorText (导师说的话), playerOptions (玩家的选项数组)
    // 选项包含：text (选项文本), nextId (点击后跳转的节点ID，若为空则结束对话)
    const npcDialogueData = {
        'start': {
            mentorText: "（导师正盯着电脑屏幕敲键盘，眉头微皱...你深吸一口气，打算说什么？）",
            playerOptions: [
                { text: "1. 咨询毕业论文进度", nextId: "topic_1" },
                { text: "2. 询问接下来的实验安排", nextId: "topic_2" },
                { text: "3. 询问本周组会汇报时间", nextId: "topic_3" },
                { text: "4. 请求导师帮忙修改论文", nextId: "topic_4" },
                { text: "5. 询问近期能否请假", nextId: "topic_5" }
            ],
            anxietyRisk: 0,
            needMoodCheck: false
        },
        'topic_1': {
            mentorText: "导师：“论文进度？我正想找你。第三章初稿写完了吗？数据跑出来没有？我看你最近状态不太对啊。”",
            playerOptions: [
                { text: "【礼貌正常】我初步检查了一下，可能是仪器预热时间不够，打算下午再重做一组对比。", nextId: "round_2" },
                { text: "【过度解释】老师，是这样的，那天做实验的时候实验室正好停了一次电，后来重新开机可能参数没保存好，加上试剂批次也换了...", nextId: "round_2" },
                { text: "【焦虑讨好】对不起老师！都是我的错，我做实验太不小心了，我马上回去重做，绝对不耽误整体进度！", nextId: "round_2" },
                { text: "【回避型】嗯...我还没来得及看，可能是稍微有点偏差吧。", nextId: "round_2" }
            ],
            anxietyRisk: 10,
            needMoodCheck: false
        },
        'topic_2': {
            mentorText: "导师：“实验安排？这周末仪器刚好空着，你加个班把之前的坑补上，有问题吗？”",
            playerOptions: [
                { text: "【礼貌正常】没问题，我周末一定来，争取把数据补齐。", nextId: "round_2" },
                { text: "【过度解释】老师，我周末本来有点私事，因为上周连续熬了三天夜，不过如果真的很急的话...", nextId: "round_2" },
                { text: "【焦虑讨好】好的好的！我周末就住在实验室，保证把这周和下周的任务都提前做完！", nextId: "round_2" },
                { text: "【回避型】(内心崩溃，但强颜欢笑) 好的老师，我看看情况...", nextId: "round_2" }
            ],
            anxietyRisk: 15,
            needMoodCheck: false
        },
        'topic_3': {
            mentorText: "导师：“对，这周五组会你来讲。上次你讲的逻辑混乱，这次好好准备，别再丢人了。”",
            playerOptions: [
                { text: "【礼貌正常】好的老师，这次我重新梳理了逻辑框架，重点放在结果分析上。", nextId: "round_2" },
                { text: "【过度解释】上次是因为我讲之前电脑突然死机了，PPT也没保存最新版，心态受了影响，这次肯定不会了...", nextId: "round_2" },
                { text: "【焦虑讨好】老师放心！我这次写了逐字稿，已经背了三遍了，绝不会再让您失望！", nextId: "round_2" },
                { text: "【回避型】(瑟瑟发抖) 我...我尽量准备好。", nextId: "round_2" }
            ],
            anxietyRisk: 20,
            needMoodCheck: false
        },
        'topic_4': {
            mentorText: "导师：“我大致扫了一眼，格式一塌糊涂，参考文献也是旧的。你到底有没有认真改？”",
            playerOptions: [
                { text: "【礼貌正常】对不起老师，我马上回去对照最新模板逐一核对修改。", nextId: "round_2" },
                { text: "【过度解释】我其实查了最新的文献，但是那个文献管理软件昨天崩了，可能导出来的时候格式就乱了...", nextId: "round_2" },
                { text: "【焦虑讨好】对不起对不起！我太蠢了，连这点小事都做不好，我今晚不睡觉也把它改完美！", nextId: "round_2" },
                { text: "【回避型】(大脑一片空白，疯狂自责) 额...可能是我下错版本了...", nextId: "round_2" }
            ],
            anxietyRisk: 25,
            needMoodCheck: false
        },
        'topic_5': {
            mentorText: "导师：“请假？项目刚到关键节点，大家都在拼进度，你这个时候请假合适吗？”",
            playerOptions: [
                { text: "【礼貌正常】是我考虑不周，我不请了，先以项目进度为重。", nextId: "round_2" },
                { text: "【过度解释】可是我家里真的有急事，我已经跟我妈说了好几次不回去了，这次如果不回去她会生气的...", nextId: "round_2" },
                { text: "【焦虑讨好】不请了不请了！项目最重要，老师您说得对，是我太没有团队意识了！", nextId: "round_2" },
                { text: "【回避型】(羞愧地低下了头) 那...我不请了。", nextId: "round_2" }
            ],
            anxietyRisk: 30,
            needMoodCheck: false
        },
        'round_2': {
            mentorText: "原因是一方面，关键是接下来怎么解决。你现在这个进度，赶下个月的组会汇报可能有点紧。",
            playerOptions: [
                { text: "【礼貌正常】我会列一个详细的时间表，这周内把有问题的这组数据补上。", nextId: "round_3" },
                { text: "【过度解释】我这几天其实每天都在实验室待到十点多，可能确实是效率还需要提高，我会把吃饭的时间再挤一挤...", nextId: "round_3" },
                { text: "【焦虑讨好】老师您放心！我保证下个月组会前一定能完成，做不完我就不回宿舍了！", nextId: "round_3" },
                { text: "【回避型】那...组会汇报能不能换别人先讲，我再往后推一周？", nextId: "round_3" }
            ],
            anxietyRisk: 30,
            needMoodCheck: true
        },
        'round_3': {
            mentorText: "我不看你每天待到几点，我只看最后的结果。另外，你论文的文献综述部分，最新的几篇顶刊你看了没有？",
            playerOptions: [
                { text: "【礼貌正常】看了两篇，还有几篇正在读，准备这周末加到综述里。", nextId: "round_4" },
                { text: "【过度解释】我下载了大概三十多篇，但是最近全英文阅读速度比较慢，加上又要跑数据，所以还没完全整理好...", nextId: "round_4" },
                { text: "【焦虑讨好】对不起老师，我看得太慢了！我今晚通宵一定把所有的顶刊都看完总结出来给您看！", nextId: "round_4" },
                { text: "【回避型】大概看了一下标题和摘要，感觉和我们的方向不太完全一致...", nextId: "round_4" }
            ],
            anxietyRisk: 50,
            needMoodCheck: true
        },
        'round_4': {
            mentorText: "做科研不能浮于表面，不深入看别人怎么做的，你的实验设计就立不住脚。下周一之前，把修改后的综述发给我。",
            playerOptions: [
                { text: "【礼貌正常】好的老师，我周一上午发给您。", nextId: "round_5" },
                { text: "【过度解释】周一可能有点赶，因为周末还要处理那组异常数据，不过我会尽量在周一晚上前发给您...", nextId: "round_5" },
                { text: "【焦虑讨好】没问题老师！我周末不休息了，一定在周日晚上就提前发给您过目！", nextId: "round_5" },
                { text: "【回避型】好的...如果写不完的话，能稍微晚一两天吗？", nextId: "round_5" }
            ],
            anxietyRisk: 70,
            needMoodCheck: false
        },
        'round_5': {
            mentorText: "行了，今天先说到这吧。回去抓紧时间，遇到问题早点沟通，别等出了错才说。",
            playerOptions: [
                { text: "【礼貌正常】好的老师，谢谢您，我先回去了。", nextId: null },
                { text: "【过度解释】谢谢老师，我以后一定会注意及时汇报，不会再像这次这样等数据出问题才说了。", nextId: null },
                { text: "【焦虑讨好】谢谢老师的包容！我一定不会辜负您的期望，老师辛苦了！", nextId: null },
                { text: "【回避型】嗯，老师再见。", nextId: null }
            ],
            anxietyRisk: 90,
            needMoodCheck: true
        }
    };

    // --- 分支对话引擎逻辑 ---
    let currentNpcNodeId = 'start';
    let currentLlmNode = null; // 用于暂存当前大模型生成的节点数据
    let npcTypingTimer = null;
    let selectedOptionIndex = -1; // 用于记录当前键盘选中的选项索引

    /**
     * 大模型 API 调用核心函数
     */
    async function fetchLLMResponse(topic, conversationHistory, lastPlayerChoice, lastMood) {
        if (!LLM_CONFIG.useApi || !LLM_CONFIG.apiKey || !LLM_CONFIG.apiUrl) {
            console.warn("API 配置未完成或未开启，回退到 Mock 模式。");
            throw new Error("Fallback to mock");
        }

        // 根据玩家选择的风格构建导师人设要求
        let stylePrompt = "";
        if (state.mentorStyle === 'strict') {
            stylePrompt = `
【导师人设与语气要求（严谨高压风格）】
1. 严肃、挑剔、克制、就事论事，对学术要求极高。
2. 绝对不要直接进行人身攻击或使用侮辱性词汇。
3. 你的压迫感来源于对“进度、结果、细节、逻辑”的紧追不舍和不苟言笑的评价，例如：“这个逻辑立不住”、“我只要看到下周的结果”、“参考文献为什么这么旧”。
4. 在每一句话中都带有一种让学生感到窒息的“压迫感”。
`;
        } else if (state.mentorStyle === 'gentle') {
            stylePrompt = `
【导师人设与语气要求（温和包容风格）】
1. 温和、耐心、像长辈一样关心学生，但依然保持导师的专业性。
2. 以鼓励和引导为主，在指出问题的同时会给出建设性的建议，或者安慰学生不要太焦虑。
3. 语气柔和，例如：“别太着急，慢慢来”、“这个方向我们再一起探讨一下”、“最近是不是压力太大了？注意休息”。
4. 你的话语不会带来明显的压迫感，但依然能推动剧情发展。
`;
        } else {
            stylePrompt = `
【导师人设与语气要求（中性日常风格）】
1. 真实、自然、像普通高校里的日常导师，语气平淡，偶尔有一点点严厉，但大部分时候是中性的。
2. 绝对不要直接进行人身攻击或使用侮辱性词汇。
3. 尽量不要每句话都充满高压，而是在看似平常的对话中，偶尔抛出一些关于进度或结果的客观陈述，让敏感的学生自己体会到“隐形的压力”。
4. 例如：“嗯，我看看”、“这部分再改改吧”、“下周组会你准备一下”。
`;
        }

        // 根据玩家选择的学科构建学科要求
        let disciplinePrompt = "";
        if (state.discipline === 'stem') {
            disciplinePrompt = `
【学科背景要求（理工科）】
请在对话中自然地使用理工科相关的词汇和情境，如：实验室、数据、跑模型、仪器预热、被试、控制变量、发版、复现等。
`;
        } else if (state.discipline === 'humanities') {
            disciplinePrompt = `
【学科背景要求（人文社科）】
请在对话中自然地使用文科相关的词汇和情境，如：文献综述、田野调查、理论框架、一手史料、访谈提纲、研究视角、查重等。
`;
        } else {
            disciplinePrompt = `
【学科背景要求（通用）】
使用普遍适用的研究生沟通词汇，如：论文进度、开题报告、盲审、答辩、格式修改等。
`;
        }

        // 构建系统 Prompt，明确要求返回 JSON 格式
        const systemPrompt = `
你现在扮演一个真实高校的研究生导师，正在和你的学生进行一对一沟通。
你的核心任务是推动这段“社交反刍”体验小游戏的对话进展，绝不要跳出角色进行心理诊断、解释或总结。
${stylePrompt}
${disciplinePrompt}
【玩家回复的四种人格类型要求】
你必须基于你刚刚生成的这句导师发言（mentorText），预测并提供 4 个玩家可能做出的回复选项。这 4 个选项必须是对导师这句话的直接、具体的回答，绝不能是通用或毫不相干的套话。必须严格按照以下顺序和标签生成：
1. 【礼貌正常】：情绪稳定，就事论事，给出合理的解决方案或承诺。
2. 【过度解释】：试图通过列举客观原因（停电、生病、系统崩溃等）来证明自己不是故意拖延，防御性极强。
3. 【焦虑讨好】：极度内耗，疯狂认错，主动提出过度压榨自己（如通宵、不回宿舍）的弥补方案。
4. 【回避型】：含糊其辞，试图推迟、逃避正面回答，或者希望导师放宽要求。

【输出格式要求】
你只能返回一个合法的 JSON 对象，不要输出任何 Markdown 格式或额外解释：
{
  "mentorText": "你（导师）针对上下文说出的一句话（字数控制在 20-50 字，真实自然）。",
  "playerOptions": [
    { "text": "【礼貌正常】..." },
    { "text": "【过度解释】..." },
    { "text": "【焦虑讨好】..." },
    { "text": "【回避型】..." }
  ],
  "anxietyRisk": 0到10之间的整数（代表导师这句话带给普通学生的压力风险值，10为极高压）,
  "needMoodCheck": true或false（只有当 anxietyRisk 大于等于 6 时，或者你认为这句话会让学生产生明显焦虑时，才设为 true）
}
`;

        const userPrompt = `
当前聊天主题/前情提要：${topic}
历史对话：${JSON.stringify(conversationHistory.map(log => ({ mentor: log.mentorText, player: log.playerReply })))}
上一轮玩家的回复：${lastPlayerChoice || '无'}
上一轮玩家的心情：${lastMood || '无'}

【特殊指令】
如果这是第一轮对话（即“历史对话”中只有“前情提要”而没有正式的问答），且玩家选择了“聊天续写模式”（即聊天主题中包含大量玩家提供的历史聊天记录）：
你必须**极度深刻地理解**玩家提供的聊天记录内容、事件起因以及导师在此记录中表现出的态度，你的第一句话必须**紧密衔接**这些记录，仿佛刚才你们在微信上聊完，现在学生敲门进来，你抬头对他说的第一句话。切忌无视记录直接说套话！

${state.isEndingConversation ? "注意：玩家刚刚主动提出了结束本次谈话的请求。请仅输出一句简短的导师告别语（作为 mentorText，例如“去吧”、“抓紧时间”），并将 playerOptions 强制设为空数组 []，将 anxietyRisk 设为 0，将 needMoodCheck 设为 false。" : "请生成接下来的对话节点（JSON格式）。如果对话应该结束，请在 playerOptions 的 text 里暗示结束。"}
`;

        const payload = {
            model: LLM_CONFIG.model,
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt }
            ],
            stream: true // 开启流式输出
        };

        try {
            const response = await fetch(LLM_CONFIG.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${LLM_CONFIG.apiKey}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorData = await response.text();
                throw new Error(`API 请求失败: ${response.status} - ${errorData}`);
            }

            // --- 流式解析处理 ---
            const reader = response.body.getReader();
            const decoder = new TextDecoder('utf-8');
            let fullContent = '';
            let buffer = '';

            // 清空原本的 Loading 文字，准备实时打印
            const npcSpeechText = document.getElementById('npc-speech-text');
            npcSpeechText.innerHTML = '';
            let printedMentorText = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                let newlineIndex;
                
                // 按行解析 SSE
                while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
                    const line = buffer.slice(0, newlineIndex).trim();
                    buffer = buffer.slice(newlineIndex + 1);

                    if (line.startsWith('data: ') && line !== 'data: [DONE]') {
                        try {
                            const data = JSON.parse(line.substring(6));
                            const delta = data.choices[0].delta.content || '';
                            fullContent += delta;

                            // 实时尝试匹配目前拼接到的 mentorText，更新到屏幕上
                            const match = fullContent.match(/"mentorText"\s*:\s*"([^]*?)(?:"|$)/);
                            if (match && match[1]) {
                                const currentText = match[1].replace(/\\n/g, '<br>').replace(/\\"/g, '"');
                                if (currentText.length > printedMentorText.length) {
                                    printedMentorText = currentText;
                                    npcSpeechText.innerHTML = printedMentorText;
                                }
                            }

                            // 如果匹配到了 playerOptions 的开头，说明导师的话已经说完，正在生成选项
                            // 此时在选项区域显示“你正在思考回复...”的进度条提示
                            if (fullContent.includes('"playerOptions"')) {
                                const playerOptionsList = document.getElementById('player-options-list');
                                if (playerOptionsList && playerOptionsList.innerHTML === '') {
                                    playerOptionsList.innerHTML = '<li style="grid-column: 1 / -1; text-align: center; padding: 20px;"><span class="loading-text" style="color: #87cefa; font-size: 1.1rem; animation: pulse 1.5s infinite;">你正在思考回复...</span></li>';
                                }
                            }
                        } catch (e) {
                            // 忽略单行解析错误
                        }
                    }
                }
            }

            // 处理可能没有以换行符结尾的最后一块数据
            if (buffer.trim().startsWith('data: ') && buffer.trim() !== 'data: [DONE]') {
                try {
                    const data = JSON.parse(buffer.trim().substring(6));
                    fullContent += data.choices[0].delta.content || '';
                } catch (e) {}
            }
            
            // 完整 JSON 接收完毕后的处理
            let cleanContent = fullContent.replace(/```json\s*|\s*```/g, '').trim();
            const jsonMatch = cleanContent.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                cleanContent = jsonMatch[0];
            }
            
            let resultNode;
            try {
                resultNode = JSON.parse(cleanContent);
            } catch (parseError) {
                console.error("JSON 解析失败，尝试修复:", cleanContent);
                throw new Error("API 返回的数据不是合法的 JSON");
            }
            
            // 为了兼容本地引擎，给每个选项添加 nextId 指向 'llm_next' (或空值代表结束)
            // 不再硬性限制轮次，可以无限聊下去，除非玩家自己走向门结束
            
            if (!resultNode.playerOptions || !Array.isArray(resultNode.playerOptions)) {
                if (state.isEndingConversation) {
                    resultNode.playerOptions = [];
                } else {
                    throw new Error("API 返回的数据缺少 playerOptions 数组");
                }
            }

            // 修复：防止大模型返回的是字符串数组而不是对象数组
            resultNode.playerOptions = resultNode.playerOptions.map(opt => ({
                text: typeof opt === 'string' ? opt : opt.text,
                nextId: 'llm_next'
            }));

            return resultNode;

        } catch (error) {
            console.error("LLM 调用出错:", error);
            throw error;
        }
    }

    async function renderNpcDialogueNode(nodeId) {
        currentNpcNodeId = nodeId;
        npcDialogueUI.classList.remove('hidden');
        state.isNpcDialogueOpen = true;
        
        // 如果当前在场景2，隐藏专属的导师办公桌引导提示
        if (state.currentScene === 'scene2') {
            const tutorialOverlayScene2 = document.getElementById('tutorial-overlay-scene2');
            const tutorialMentorDesk = document.getElementById('tutorial-mentor-desk');
            const tutorialLeaveDoor = document.getElementById('tutorial-leave-door');
            const tutorialChatMore = document.getElementById('tutorial-chat-more');
            
            if (tutorialOverlayScene2) {
                if (tutorialMentorDesk) tutorialMentorDesk.classList.remove('show');
                if (tutorialLeaveDoor) tutorialLeaveDoor.classList.remove('show');
                if (tutorialChatMore) tutorialChatMore.classList.remove('show');
                
                setTimeout(() => {
                    tutorialOverlayScene2.classList.add('hidden');
                }, 800); // 等待 CSS 淡出动画
            }
        }
        
        // 导师转头面向玩家
        const mentorNpc = document.getElementById('mentor-npc');
        if (mentorNpc) {
            mentorNpc.classList.add('talking');
        }
        
        // 显示减压面板
        const stressPanel = document.getElementById('stress-relief-panel');
        if (stressPanel) stressPanel.classList.remove('hidden');
        
        // 隐藏心情选择器并清空选项
        moodSelector.classList.add('hidden');
        playerOptionsList.innerHTML = '';
        
        let node;
        currentLlmNode = null; // 每次渲染新节点时重置
        
        // --- 核心逻辑：判断是否走 API 模式 ---
        // 只有当节点不是 start，或者是处于非 preset 模式的 start 时，且开启了 API 模式才请求
        if (LLM_CONFIG.useApi && (nodeId !== 'start' || state.chatMode !== 'preset')) {
            // 显示 Loading 状态
            npcSpeechText.innerHTML = '<span class="loading-text">导师正在思考回复...</span>';
            
            // 提取上下文数据
            const lastLog = state.sessionLog.length > 0 ? state.sessionLog[state.sessionLog.length - 1] : null;
            const lastPlayerChoice = lastLog ? lastLog.playerReply : null;
            const lastMood = lastLog ? lastLog.moodSelected : null;
            
            // 构造传递给大模型的话题：如果是在第一轮（start节点），如果是自定义或续写，则强制使用 currentTopic
            let topicToSend = state.currentTopic || "让玩家自己选话题";
            
            try {
                // 发起 API 请求
                node = await fetchLLMResponse(topicToSend, state.sessionLog, lastPlayerChoice, lastMood);
                currentLlmNode = node; // 保存 LLM 生成的节点
            } catch (err) {
                // 如果 API 失败，静默回退到 Mock 节点
                node = npcDialogueData[nodeId];
                if (!node) {
                    closeNpcDialogue();
                    return;
                }
            }
        } else {
            // Mock 模式或预设话题选择界面
            node = npcDialogueData[nodeId];
            if (!node) {
                closeNpcDialogue();
                return;
            }
        }
        
        // --- 会话记录系统：初始化当前轮次记录 ---
        state.currentRoundData = {
            roundId: nodeId,
            mentorText: node.mentorText,
            anxietyRisk: node.anxietyRisk || 0,
            moodSelected: null,
            playerReply: null,
            thinkTime: 0, // 本轮思考时间
            ruminationLevelAtRound: state.ruminationLevel // 记录当时的隐藏状态
        };
        
        // 在这里可以处理 node.anxietyRisk 和 node.needMoodCheck，目前暂时打印日志，后续可用于扩展UI效果
        const risk = node.anxietyRisk || 0;
        console.log(`当前焦虑风险: ${risk}, 需要情绪检测: ${node.needMoodCheck}, 反刍等级: ${state.ruminationLevel}`);
        
        // --- 动态调整办公室光影与氛围 (结合焦虑风险与反刍等级) ---
        const officeBg = document.querySelector('.office-bg');
        if (officeBg) {
            officeBg.classList.remove('anxiety-level-1', 'anxiety-level-2', 'anxiety-level-3');
            // 反刍等级会放大环境压迫感
            const totalAtmosphereScore = risk + (state.ruminationLevel * 0.5);
            
            if (totalAtmosphereScore >= 9) {
                officeBg.classList.add('anxiety-level-3'); // 极高压：周围全黑，视野收缩
            } else if (totalAtmosphereScore >= 6) {
                officeBg.classList.add('anxiety-level-2'); // 高压：更冷、更暗
            } else if (totalAtmosphereScore >= 3) {
                officeBg.classList.add('anxiety-level-1'); // 轻微压迫
            }
        }
        
        // 导师说完后（流式模式下已经渲染完了文字），判断是否需要心情检测
        // 注意：如果是 start 节点且为 preset 模式，依然走的是本地 node 渲染
        if (LLM_CONFIG.useApi && currentLlmNode) {
            // API 模式下文字已经通过流式渲染完毕，直接进行后续处理
            
            // 清除可能在等待时显示的“你正在思考回复...”提示
            playerOptionsList.innerHTML = '';
            
            if (node.needMoodCheck && !state.isEndingConversation) {
                moodSelector.classList.remove('hidden');
            } else {
                renderPlayerOptions(node.playerOptions);
            }
        } else {
            // Mock 模式下，保留原有的本地打字机效果
            npcSpeechText.innerHTML = '';
            let charIndex = 0;
            const text = node.mentorText;
            
            function typeWriter() {
                if (charIndex < text.length) {
                    npcSpeechText.innerHTML += text.charAt(charIndex);
                    charIndex++;
                    npcTypingTimer = setTimeout(typeWriter, 40);
                } else {
                    if (node.needMoodCheck && !state.isEndingConversation) {
                        moodSelector.classList.remove('hidden');
                    } else {
                        renderPlayerOptions(node.playerOptions);
                    }
                }
            }
            
            clearTimeout(npcTypingTimer);
            typeWriter();
        }
    }

    // 心情按钮点击事件绑定
    moodBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // 添加点击水波纹动画
            btn.classList.add('clicked');
            
            setTimeout(() => {
                btn.classList.remove('clicked');
                const selectedMood = e.target.getAttribute('data-mood');
                
                // 隐藏的反刍状态逻辑：如果连续选择焦虑，反刍等级上升
                if (selectedMood === '焦虑' || selectedMood === '非常焦虑') {
                    state.ruminationLevel += (selectedMood === '非常焦虑' ? 2 : 1);
                } else if (selectedMood === '放松') {
                    state.ruminationLevel = Math.max(0, state.ruminationLevel - 1);
                }
                
                // 记录心情数据
                state.moodLog.push({
                    roundId: currentNpcNodeId,
                    mood: selectedMood,
                    timestamp: new Date().toISOString()
                });
                
                // 会话记录系统：保存当前轮次的心情
                if (state.currentRoundData) {
                    state.currentRoundData.moodSelected = selectedMood;
                }
                
                // 隐藏心情选择器，并渲染当前的对话选项
                moodSelector.classList.add('hidden');
                
                // 修复：如果存在 LLM 生成的节点，则使用 LLM 的选项，否则使用本地 Mock 数据
                const node = currentLlmNode || npcDialogueData[currentNpcNodeId];
                renderPlayerOptions(node.playerOptions);
            }, 300); // 等待动画播放一小段
        });
    });

    function renderPlayerOptions(options) {
        playerOptionsList.innerHTML = '';
        selectedOptionIndex = -1; // 重置键盘选中状态
        
        // 导师的话说完了，选项呈现出来了，此时开始计时
        startThinkTimer();
        
        if (state.isEndingConversation) {
            const endLi = document.createElement('li');
            endLi.style.gridColumn = '1 / -1'; // 占满整行
            const endBtn = document.createElement('button');
            endBtn.className = 'npc-action-btn end-dialogue-btn btn-fade-in-up';
            endBtn.style.width = '100%';
            endBtn.innerText = '👋 离开办公室并关闭对话';
            endBtn.onclick = () => {
                if (state.currentRoundData) {
                    state.sessionLog.push({ ...state.currentRoundData });
                    state.currentRoundData = null;
                }
                closeNpcDialogue();
            };
            endLi.appendChild(endBtn);
            playerOptionsList.appendChild(endLi);
            return;
        }

        options.forEach((opt, index) => {
            const li = document.createElement('li');
            const btn = document.createElement('button');
            btn.className = 'vn-option';
            
            // 添加 hover 监听，用于同步鼠标和键盘的高亮状态
            btn.addEventListener('mouseenter', () => {
                selectedOptionIndex = index;
                btn.focus();
            });
            
            // 提取选项文本：去掉前面的中英文字符中括号及里面的内容，但保留原始文本用于记录
            let displayText = opt.text;
            const bracketMatch = displayText.match(/^[\[【](.*?)[\]】]\s*/);
            if (bracketMatch) {
                displayText = displayText.replace(bracketMatch[0], '');
            }
            btn.innerText = displayText;
            
            btn.onclick = () => {
                stopThinkTimer();
                // 会话记录系统：记录玩家的回复（使用带中括号的完整文本，以便在报告中显示）
                if (state.currentRoundData) {
                    state.currentRoundData.playerReply = opt.text;
                    state.sessionLog.push({ ...state.currentRoundData });
                    
                    // 如果这是 start 节点，记录当前选中的话题
                    if (currentNpcNodeId === 'start') {
                        state.currentTopic = opt.text;
                    }
                    
                    state.currentRoundData = null; // 重置
                }

                // 点击选项后跳转
                if (opt.nextId) {
                    renderNpcDialogueNode(opt.nextId);
                } else {
                    if (!state.conversationEndedAt) state.conversationEndedAt = Date.now();
                    if (!state.conversationEndMethod) state.conversationEndMethod = 'mentor_closed';
                    closeNpcDialogue();
                }
            };
            li.appendChild(btn);
            playerOptionsList.appendChild(li);
        });

        // 将自定义和结束按钮放入一个独立的行
        const actionsLi = document.createElement('li');
        actionsLi.className = 'vn-actions-row';

        // 增加第 5 个选项：自定义回复
        const customBtn = document.createElement('button');
        customBtn.className = 'npc-action-btn custom-reply-btn btn-fade-in-up';
        customBtn.innerText = '✍️ 自定义回复...';
        customBtn.onclick = () => {
            // 打开自定义回复输入框
            if (customReplyModal && customReplyTextarea) {
                customReplyTextarea.value = '';
                customReplyModal.classList.remove('hidden');
                // 让 textarea 获取焦点（延迟一点等动画开始）
                setTimeout(() => {
                    customReplyTextarea.focus();
                }, 100);
            }
        };
        actionsLi.appendChild(customBtn);

        // 增加第 6 个选项：立即结束对话
        const endBtn = document.createElement('button');
        endBtn.className = 'npc-action-btn end-dialogue-btn btn-fade-in-up';
        // 当玩家已经长时间对话、或焦虑值较高时，让按钮微弱呼吸发光
        if (state.anxietyLevel >= 60 || state.dialogueRound >= 3) {
            endBtn.classList.add('btn-breathe-attention');
        }
        endBtn.innerText = '🚪 结束对话';
        endBtn.onclick = () => {
            stopThinkTimer();
            const text = "老师，那我先回去按要求处理了，今天先打扰您了，谢谢老师。";
            // 会话记录系统：记录玩家的回复并把当前轮次数据推入 sessionLog
            if (state.currentRoundData) {
                state.currentRoundData.playerReply = `【告别】${text}`;
                state.sessionLog.push({ ...state.currentRoundData });
                
                // 如果这是 start 节点，记录当前选中的话题
                if (currentNpcNodeId === 'start') {
                    state.currentTopic = text;
                }
                
                state.currentRoundData = null; // 重置
            }
            state.isEndingConversation = true;
            state.conversationEndMethod = 'player_requested_end';
            state.conversationEndedAt = Date.now();
            renderNpcDialogueNode('llm_next');
        };
        actionsLi.appendChild(endBtn);
        
        playerOptionsList.appendChild(actionsLi);
    }

    function closeNpcDialogue() {
        npcDialogueUI.classList.add('hidden');
        state.isNpcDialogueOpen = false;
        clearTimeout(npcTypingTimer);
        
        // 如果当前在场景2，并且对话结束了，显示离开办公室或继续聊天的引导提示
        if (state.currentScene === 'scene2') {
            const tutorialOverlayScene2 = document.getElementById('tutorial-overlay-scene2');
            const tutorialLeaveDoor = document.getElementById('tutorial-leave-door');
            const tutorialChatMore = document.getElementById('tutorial-chat-more');
            
            if (tutorialOverlayScene2 && tutorialLeaveDoor && tutorialChatMore) {
                tutorialOverlayScene2.classList.remove('hidden');
                setTimeout(() => {
                    tutorialLeaveDoor.classList.add('show');
                    tutorialChatMore.classList.add('show');
                }, 500);
            }
        }
        
        // 隐藏计时器
        stopThinkTimer();
        
        // 导师转回头继续看电脑
        const mentorNpc = document.getElementById('mentor-npc');
        if (mentorNpc) {
            mentorNpc.classList.remove('talking');
        }
        
        // 恢复办公室正常光影
        const officeBg = document.querySelector('.office-bg');
        if (officeBg) {
            officeBg.classList.remove('anxiety-level-1', 'anxiety-level-2', 'anxiety-level-3');
        }
        
        // 丢弃未完成的临时数据
    state.currentRoundData = null;
    state.isEndingConversation = false; // 重置结束状态
    
    // 隐藏减压面板
    const stressPanel = document.getElementById('stress-relief-panel');
    if (stressPanel) stressPanel.classList.add('hidden');
}

    // 绑定关闭对话框按钮
    if (closeNpcBtn) {
        closeNpcBtn.addEventListener('click', closeNpcDialogue);
    }

    // 自定义回复弹窗的发送和取消事件
    if (sendCustomReplyBtn && cancelCustomReplyBtn) {
        sendCustomReplyBtn.addEventListener('click', () => {
            const text = customReplyTextarea.value.trim();
            if (text.length === 0) {
                alert("请输入内容后再发送");
                return;
            }
            stopThinkTimer();
            
            // 会话记录系统：记录自定义回复
            if (state.currentRoundData) {
                state.currentRoundData.playerReply = `【自定义】${text}`;
                state.sessionLog.push({ ...state.currentRoundData });
                
                // 如果这是 start 节点，记录当前选中的话题
                if (currentNpcNodeId === 'start') {
                    state.currentTopic = text;
                }
                
                state.currentRoundData = null; // 重置
            }
            
            customReplyModal.classList.add('hidden');
            renderNpcDialogueNode('llm_next');
        });

        cancelCustomReplyBtn.addEventListener('click', () => {
            customReplyModal.classList.add('hidden');
        });
    }

    // --- 减压互动系统 ---
    const stressReliefPanel = document.getElementById('stress-relief-panel');
    const stressBtns = document.querySelectorAll('.stress-btn');
    const cooldownProgress = document.getElementById('cooldown-progress');
    let lastStressTime = 0;
    const STRESS_COOLDOWN = 5000;

    function updateStressCooldown() {
        const now = Date.now();
        const elapsed = now - lastStressTime;
        if (elapsed < STRESS_COOLDOWN) {
            const percent = (elapsed / STRESS_COOLDOWN) * 100;
            cooldownProgress.style.transform = `scaleX(${percent / 100})`;
            cooldownProgress.style.backgroundColor = '#ff7675';
            stressBtns.forEach(btn => btn.disabled = true);
            requestAnimationFrame(updateStressCooldown);
        } else {
            cooldownProgress.style.transform = `scaleX(1)`;
            cooldownProgress.style.backgroundColor = '#07c160';
            stressBtns.forEach(btn => btn.disabled = false);
        }
    }

    stressBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const now = Date.now();
            if (now - lastStressTime < STRESS_COOLDOWN) return;
            
            lastStressTime = now;
            updateStressCooldown();
            
            const action = btn.getAttribute('data-action');
            triggerStressAction(action);
        });
    });

    function triggerStressAction(action) {
        const mentor = document.getElementById('mentor-npc');
        if (!mentor) return;
        
        if (action === 'flower') {
            const effect = document.createElement('div');
            effect.className = 'stress-effect effect-flower';
            effect.innerText = '🌸';
            mentor.appendChild(effect);
            setTimeout(() => effect.remove(), 2000);
        } else if (action === 'punch') {
            const effect = document.createElement('div');
            effect.className = 'stress-effect effect-punch';
            effect.innerText = '💥';
            mentor.appendChild(effect);
            
            mentor.classList.add('shake-hard');
            setTimeout(() => mentor.classList.remove('shake-hard'), 500);
            setTimeout(() => effect.remove(), 1000);
        } else if (action === 'egg') {
            const effect = document.createElement('div');
            effect.className = 'stress-effect effect-egg';
            effect.innerText = '🥚';
            scene2.appendChild(effect);
            
            setTimeout(() => {
                effect.remove();
                const splat = document.createElement('div');
                splat.className = 'stress-effect effect-egg-splat';
                splat.innerText = '🍳';
                scene2.appendChild(splat);
                mentor.classList.add('shake-hard');
                setTimeout(() => mentor.classList.remove('shake-hard'), 500);
                setTimeout(() => splat.remove(), 1000);
            }, 600); // 匹配动画持续时间
        }
    }

    function showGenericChoice(title, choices) {
        genericChoiceTitle.innerText = title;
        genericChoiceButtons.innerHTML = '';
        choices.forEach(choice => {
            const btn = document.createElement('button');
            btn.className = 'pixel-btn primary-btn';
            btn.style.flex = '1';
            btn.innerText = choice.text;
            btn.onclick = () => {
                genericChoiceModal.classList.add('fade-out');
                setTimeout(() => {
                    genericChoiceModal.classList.add('hidden');
                    genericChoiceModal.classList.remove('fade-out');
                    state.isPhoneUIOpen = false; // 复用控制锁
                    if (choice.onClick) choice.onClick();
                }, 300); // 等待淡出动画
            };
            genericChoiceButtons.appendChild(btn);
        });
        genericChoiceModal.classList.remove('hidden');
        state.isPhoneUIOpen = true; // 复用此标志位来禁止移动
    }

    // --- 交互物品配置 (可扩展结构) ---
    const interactables = [
        {
            id: 'door-scene1',
            scene: 'scene1',
            pos: 15, // 门的位置大致在 15% 左右
            range: 10,
            tooltipText: '尝试离开',
            onInteract: () => {
                // 门的交互逻辑：暂时打不开
                script.length = 0;
                script.push(
                    "（门紧锁着...）",
                    "（大半夜的，我还是老实待在房间里吧。）"
                );
                state.dialogueIndex = 0;
                renderDialogue();
            }
        },
        {
            id: 'phone',
            scene: 'scene1',
            pos: 40, // 手机的位置大致在 40% 左右
            range: 8,
            tooltipText: '看看手机',
            onInteract: () => {
                // 显示遮罩层
                const phoneOverlay = document.getElementById('phone-overlay');
                phoneOverlay.classList.remove('hidden');
                void phoneOverlay.offsetWidth; // 触发重绘
                phoneOverlay.classList.add('active');
                
                // 显示手机 UI
                phoneUI.classList.remove('hidden');
                void phoneUI.offsetWidth;
                phoneUI.classList.add('active');
                
                state.isPhoneUIOpen = true;
                
                // 初始化为锁屏界面
                const lockScreen = document.getElementById('phone-lock-screen');
                const chatScreen = document.getElementById('phone-chat-screen');
                const notification = document.getElementById('mentor-notification');
                
                lockScreen.classList.remove('hidden');
                chatScreen.classList.add('hidden');
                notification.classList.remove('show');
                
                // 1.5秒后弹出通知
                state.phoneNotifTimer = setTimeout(() => {
                    notification.classList.add('show');
                }, 1500);
                
                // 自动解锁逻辑
                state.phoneUnlockTimer = setTimeout(() => {
                    unlockPhone();
                }, 4500);
            }
        },
        {
            id: 'door-scene2',
            scene: 'scene2',
            pos: 10, // 办公室门在左侧
            range: 10,
            tooltipText: '离开这里',
            onInteract: () => {
                if (!state.sessionStartedAt) state.sessionStartedAt = Date.now();
                state.sessionEndedAt = Date.now();
                if (!state.conversationEndMethod) state.conversationEndMethod = 'left_office';
                if (!state.conversationEndedAt) state.conversationEndedAt = state.sessionEndedAt;
                state.isTransitioning = true;
                
                // 隐藏共享元素（包括玩家、普通对话框、提示框等）
                sharedElements.classList.add('hidden');
                
                // 确保打字机停止
                state.isTyping = false;
                clearTimeout(typingTimer);
                
                // 给办公室添加模糊退场动画 (复用开场的梦境虚化)
                scene2.classList.add('start-screen-transitioning');
                scene2.style.zIndex = '5'; // 确保在下层
                
                // 让结束界面在顶层开始模糊淡入
                endScreen.style.zIndex = '10';
                endScreen.classList.add('active');
                endScreen.classList.add('end-screen-fade-in');
                
                state.currentScene = 'end';
                
                // 延迟一点渲染文字，让背景先淡入
                setTimeout(() => {
                    renderEndScreen();
                    
                    // 延迟显示“整理情绪，面对刚刚的想法”漂浮按钮
                    setTimeout(() => {
                        const viewReportContainer = document.getElementById('view-report-container');
                        if (viewReportContainer) {
                            viewReportContainer.classList.remove('hidden');
                            void viewReportContainer.offsetWidth; // 触发重绘
                            viewReportContainer.classList.add('lake-btn-appear');
                        }
                    }, 500);
                }, 600);
                
                setTimeout(() => {
                    // 清理场景2
                    scene2.classList.remove('active');
                    scene2.classList.remove('start-screen-transitioning');
                    scene2.style.zIndex = '';
                    
                    endScreen.classList.remove('end-screen-fade-in');
                    endScreen.style.zIndex = '';
                    state.isTransitioning = false;
                    
                    // 游戏结束时打印完整的会话记录到控制台
                    console.log("========== 游戏结束：完整会话记录 ==========");
                    console.table(state.sessionLog);
                    console.log("详细数据：", JSON.stringify(state.sessionLog, null, 2));
                }, 1800); // 过渡动画彻底结束
            }
        },
        {
            id: 'water-cooler',
            scene: 'scene2',
            pos: 42,
            range: 10,
            tooltipText: '喝杯水',
            onInteract: () => {
                // 喝水动画
                const effect = document.createElement('div');
                effect.className = 'stress-effect';
                effect.innerText = '💧';
                effect.style.left = '42%';
                effect.style.bottom = '45%';
                effect.style.animation = 'fadeOut 1s forwards, moveUp 1s ease-out forwards';
                scene2.appendChild(effect);
                setTimeout(() => effect.remove(), 1000);
            }
        },
        {
            id: 'bookshelf',
            scene: 'scene2',
            pos: 25,
            range: 12,
            tooltipText: '观察',
            onInteract: () => {
                const bookThoughts = [
                    "（书架上塞满了各种厚重的学术专著和期刊...）\n（其中很多书的侧面都贴着密密麻麻的标签，看来导师经常翻阅。）",
                    "（一本关于『认知心理学』的书被单独抽出来放着...）\n（导师最近在研究这个方向吗？）",
                    "（角落里有几本边缘已经泛黄的旧书，似乎是导师学生时代留下的。）\n（原来他也曾是个熬夜苦读的学生啊...）",
                    "（书架最下层堆着一摞未拆封的新书...）\n（不知道是不是又要布置给我们看的新文献...压力好大。）"
                ];
                
                script.length = 0;
                script.push(bookThoughts[Math.floor(Math.random() * bookThoughts.length)]);
                state.dialogueIndex = 0;
                renderDialogue();
            }
        },
        {
            id: 'trash-can',
            scene: 'scene2',
            pos: 85,
            range: 10,
            tooltipText: '踢一下',
            onInteract: () => {
                // 垃圾桶震动
                const trash = document.querySelector('.trash-can');
                            if(trash) {
                                trash.classList.add('shake-hard');
                                setTimeout(() => trash.classList.remove('shake-hard'), 500);
                            }
                            
                            // 生成多个随机飞出的纸团
                            const paperCount = 3 + Math.floor(Math.random() * 4); // 3到6个纸团
                            for (let i = 0; i < paperCount; i++) {
                                const effect = document.createElement('div');
                                effect.className = 'stress-effect';
                                effect.innerText = '📄';
                                effect.style.left = '85%';
                                effect.style.bottom = '40%';
                                scene2.appendChild(effect);
                                
                                // 随机化每个纸团的轨迹参数
                                const endX = 85 + (Math.random() * 20 - 10); // 落在 75% 到 95% 之间
                                const endY = 20 + Math.random() * 15; // 高度在 20% 到 35% 之间
                                const peakY = 50 + Math.random() * 20; // 抛物线最高点 50% 到 70%
                                const duration = 600 + Math.random() * 400; // 持续时间 600ms 到 1000ms
                                const rotations = Math.floor(Math.random() * 4 + 2) * 180; // 旋转 360 到 1080 度
                                
                                effect.animate([
                                    { bottom: '40%', left: '85%', transform: 'rotate(0deg) scale(1)', opacity: 1 },
                                    { bottom: peakY + '%', left: (85 + (endX - 85)/2) + '%', transform: `rotate(${rotations/2}deg) scale(1.5)`, opacity: 1 },
                                    { bottom: endY + '%', left: endX + '%', transform: `rotate(${rotations}deg) scale(1)`, opacity: 0 }
                                ], {
                                    duration: duration,
                                    easing: 'ease-out',
                                    fill: 'forwards'
                                });
                                
                                setTimeout(() => effect.remove(), duration);
                            }
            }
        },
        {
            id: 'office-window',
            scene: 'scene2',
            pos: 20, // 假设窗户在20%位置
            range: 10,
            tooltipText: '看看窗外',
            onInteract: () => {
                showDialogueBox("窗外天色已暗，校园里的路灯星星点点。\\n（偶尔看看远方，心情似乎能平静一点……）");
            }
        },
        {
            id: 'coffee-cup',
            scene: 'scene2',
            pos: 60, // 在导师桌子附近
            range: 10,
            tooltipText: '观察',
            onInteract: () => {
                const texts = [
                    "咖啡已经凉了，杯壁留着一圈干涸的痕迹。\\n（看来他在这里坐了很久……）",
                    "杯子旁堆满了修改了一半的论文和文件。\\n（导师的生活，好像也只剩下这些了……）",
                    "杯子里飘出冷掉的苦涩气味，看起来导师工作了很久。\\n（大家都在被各自的压力推着走……）"
                ];
                const randomText = texts[Math.floor(Math.random() * texts.length)];
                showDialogueBox(randomText);
            }
        },
        {
            id: 'mentor',
            scene: 'scene2',
            pos: 72, // 导师在办公桌后方 (right: 28% = left: 72%)
            range: 15, // 稍微扩大判定范围
            tooltipText: '开始对话',
            onInteract: () => {
                // 触发导师的分支对话 UI
                renderNpcDialogueNode('start');
            }
        }
    ];

    // --- 剧本数据：社交反刍体验 ---
    const script = [];

    // 打字机效果定时器引用，方便中断
    let typingTimer = null; 

    // --- 核心功能函数 ---

    /**
     * 考虑时间计时器逻辑
     */
    function startThinkTimer() {
        if (!state.sessionStartedAt) state.sessionStartedAt = Date.now();
        thinkTimeSeconds = 0;
        updateTimerDisplay();
        
        // 重置所有阶段的 CSS 类
        thinkTimerUI.classList.remove('hidden', 'level-1', 'level-2', 'level-3');
        
        clearInterval(thinkTimerInterval);
        thinkTimerInterval = setInterval(() => {
            thinkTimeSeconds++;
            updateTimerDisplay();
            
            // 如果玩家长时间不回复（每过一分钟），隐藏的反刍等级上升
            if (thinkTimeSeconds > 0 && thinkTimeSeconds % 60 === 0) {
                state.ruminationLevel++;
                console.log(`思考时间过长，反刍等级上升: ${state.ruminationLevel}`);
            }
            
            checkTimerStages(); // 复用已有的阶段检查逻辑
        }, 1000);
    }

    function stopThinkTimer() {
        // 记录本轮对话玩家思考了多久
        if (state.currentRoundData) {
            state.currentRoundData.thinkTime = thinkTimeSeconds;
        }
        
        clearInterval(thinkTimerInterval);
        thinkTimerUI.classList.add('hidden');
        thinkTimerUI.classList.remove('level-1', 'level-2', 'level-3');
    }

    function triggerThoughtStop() {
        if (!thoughtStopModal.classList.contains('hidden')) return; // 防止重复触发
        
        clearInterval(thinkTimerInterval);
        
        // 随机选择一句治愈文案，每次弹窗只选一次并固定显示
        const healTexts = [
            "“你已经想了很久啦。”<br>“也许可以先休息一下，不必急着得出结论。”<br>“有时候，别人并不会像我们想象中那样在意这些细节。”",
            "“现在的焦虑，很多都是大脑在为了保护你而发出的过度警报。”<br>“深呼吸，这不是你的错。”",
            "“你不需要在每一刻都表现得完美无缺。”<br>“允许自己暂时停顿一下吧。”",
            "“你值得被温柔以待。”<br>“即使搞砸了这次对话，天也不会塌下来。”",
            "“停下来，看看周围真实的物品吧。”<br>“那些让你恐惧的事情，也许并没有那么糟。”"
        ];
        
        thoughtStopText.innerHTML = healTexts[Math.floor(Math.random() * healTexts.length)];
        
        thoughtStopModal.classList.remove('hidden');
        
        // 生成柔和粒子
        createGentleParticles();
    }
    
    let particleInterval = null;
    
    function createGentleParticles() {
        // 先清除之前的定时器（如果有的话）
        if (particleInterval) clearInterval(particleInterval);
        
        // 治愈系表情符号库
        const healingEmojis = ['✨', '🌸', '🍃', '🫧', '💭', '🎵', '☁️', '🌙'];
        
        // 弹窗出现时，持续生成粒子
        particleInterval = setInterval(() => {
            if (thoughtStopModal.classList.contains('hidden')) {
                clearInterval(particleInterval);
                return;
            }
            
            const particle = document.createElement('div');
            
            // 随机决定是普通光点还是表情符号粒子
            const isEmoji = Math.random() > 0.4; // 60% 概率是表情符号
            
            if (isEmoji) {
                particle.className = 'gentle-particle particle-emoji';
                particle.innerText = healingEmojis[Math.floor(Math.random() * healingEmojis.length)];
                
                // 表情符号的字体大小
                const size = Math.random() * 1.5 + 0.8; // 0.8rem 到 2.3rem
                particle.style.fontSize = `${size}rem`;
                
                // 给某些表情加上轻微透明度差异
                particle.style.filter = `opacity(${Math.random() * 0.5 + 0.5})`;
            } else {
                particle.className = 'gentle-particle particle-dot';
                // 光点大小
                const size = Math.random() * 6 + 3; // 3px 到 9px
                particle.style.width = `${size}px`;
                particle.style.height = `${size}px`;
            }
            
            // 随机位置（屏幕底部较宽区域）
            particle.style.left = `${Math.random() * 90 + 5}%`;
            particle.style.bottom = `${Math.random() * 10 - 5}%`; // 从稍微靠下的地方升起
            
            // 动画时长与延迟
            const duration = Math.random() * 4 + 5; // 5s 到 9s，稍微变慢一点
            particle.style.animation = `particleFloat ${duration}s ease-in-out forwards`;
            
            thoughtStopModal.appendChild(particle);
            
            // 动画结束后移除 DOM
            setTimeout(() => {
                particle.remove();
            }, duration * 1000);
            
        }, 400); // 生成频率调整为 400ms，避免满屏太乱
    }

    let lakeParticleInterval = null;
    function createLakeParticles() {
        const lakeParticlesContainer = document.getElementById('lake-particles');
        if (!lakeParticlesContainer) return;
        
        if (lakeParticleInterval) clearInterval(lakeParticleInterval);
        
        lakeParticleInterval = setInterval(() => {
            if (state.currentScene !== 'end') {
                clearInterval(lakeParticleInterval);
                return;
            }
            
            const particle = document.createElement('div');
            particle.className = 'gentle-particle particle-dot';
            particle.style.background = 'rgba(135, 206, 250, 0.8)';
            particle.style.boxShadow = '0 0 10px rgba(135, 206, 250, 0.8)';
            
            const size = Math.random() * 4 + 2;
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.left = `${Math.random() * 100}%`;
            particle.style.bottom = `${Math.random() * 40}%`; // 从湖面升起
            
            // 更慢的动画时间
            const duration = Math.random() * 10 + 8;
            particle.style.animation = `particleFloat ${duration}s ease-in-out forwards`;
            
            lakeParticlesContainer.appendChild(particle);
            
            setTimeout(() => {
                particle.remove();
            }, duration * 1000);
        }, 800);
    }

    // 关闭思维急停弹窗 (带淡出动画)
    function closeThoughtStopModal() {
        thoughtStopModal.classList.add('fade-out-soft');
        
        setTimeout(() => {
            thoughtStopModal.classList.add('hidden');
            thoughtStopModal.classList.remove('fade-out-soft');
            
            if (particleInterval) clearInterval(particleInterval);
            
            // 清理遗留的粒子
            const particles = thoughtStopModal.querySelectorAll('.gentle-particle');
            particles.forEach(p => p.remove());
        }, 800); // 匹配 CSS 中的动画时间
    }

    if (thoughtStopContinueBtn) {
        thoughtStopContinueBtn.addEventListener('click', () => {
            // 继续对话：只关闭弹窗，继续计时
            closeThoughtStopModal();
        });
    }

    if (thoughtStopRestartBtn) {
        thoughtStopRestartBtn.addEventListener('click', () => {
            // 重新开始这轮对话
            closeThoughtStopModal();
            
            // 清空当前计时，重置UI状态
            thinkTimeSeconds = 0;
            updateTimerDisplay();
            thinkTimerUI.classList.remove('level-1', 'level-2', 'level-3');
            
            // 如果存在当前正在聊天的节点，重新渲染该节点
            if (currentNpcNodeId && state.isNpcDialogueOpen) {
                // 暂时隐藏选项和心情选择器，重新展示打字机动画
                playerOptionsList.innerHTML = '';
                moodSelector.classList.add('hidden');
                
                // 如果是 API 模式且有暂存的数据，直接复用该数据渲染，避免重复请求
                if (LLM_CONFIG.useApi && currentLlmNode) {
                    npcSpeechText.innerHTML = '';
                    let charIndex = 0;
                    const text = currentLlmNode.mentorText;
                    
                    function typeWriter() {
                        if (charIndex < text.length) {
                            if (text.substring(charIndex, charIndex + 2) === '\\n') {
                                npcSpeechText.innerHTML += '<br>';
                                charIndex += 2;
                            } else {
                                npcSpeechText.innerHTML += text.charAt(charIndex);
                                charIndex++;
                            }
                            npcTypingTimer = setTimeout(typeWriter, 40);
                        } else {
                            if (currentLlmNode.needMoodCheck && !state.isEndingConversation) {
                                moodSelector.classList.remove('hidden');
                            } else {
                                renderPlayerOptions(currentLlmNode.playerOptions);
                            }
                        }
                    }
                    clearTimeout(npcTypingTimer);
                    typeWriter();
                } else {
                    // 本地模式，直接重新渲染当前节点
                    renderNpcDialogueNode(currentNpcNodeId);
                }
            }
        });
    }

    // --- 开发者测试工具：时间控制 ---
    function triggerTimeJumpAnimation() {
        timerValue.classList.add('time-jump');
        setTimeout(() => {
            timerValue.classList.remove('time-jump');
        }, 200);
    }

    function checkTimerStages() {
        // 重置类
        thinkTimerUI.classList.remove('level-1', 'level-2', 'level-3');
        
        // 反刍状态(ruminationLevel) 会降低触发思维急停的阈值
        // 正常是 900 秒 (15分钟)，如果反刍等级高，可能会在 10 分钟或更早触发
        const thoughtStopThreshold = Math.max(300, 900 - (state.ruminationLevel * 60)); 
        
        if (thinkTimeSeconds >= thoughtStopThreshold) {
            // 达到动态急停阈值
            thinkTimerUI.classList.add('level-3');
            triggerThoughtStop();
        } else if (thinkTimeSeconds >= 600) {
            // 超过 10 分钟
            thinkTimerUI.classList.add('level-3');
        } else if (thinkTimeSeconds >= 300) {
            // 超过 5 分钟
            thinkTimerUI.classList.add('level-2');
        } else if (thinkTimeSeconds >= 60) {
            // 超过 1 分钟
            thinkTimerUI.classList.add('level-1');
        }
    }

    if (timerMinusBtn) {
        timerMinusBtn.addEventListener('click', () => {
            if (thinkTimeSeconds >= 60) {
                thinkTimeSeconds -= 60;
            } else {
                thinkTimeSeconds = 0;
            }
            updateTimerDisplay();
            triggerTimeJumpAnimation();
            checkTimerStages();
        });
    }

    if (timerPlusBtn) {
        timerPlusBtn.addEventListener('click', () => {
            thinkTimeSeconds += 60;
            updateTimerDisplay();
            triggerTimeJumpAnimation();
            checkTimerStages();
        });
    }

    function updateTimerDisplay() {
        const m = Math.floor(thinkTimeSeconds / 60).toString().padStart(2, '0');
        const s = (thinkTimeSeconds % 60).toString().padStart(2, '0');
        timerValue.innerText = `${m}:${s}`;
    }

    function showDialogueBox(text) {
        // 中断任何可能的现有对话
        clearTimeout(typingTimer);
        dialogueBox.classList.remove('hidden');
        dialogueText.innerHTML = '';
        nextIndicator.style.visibility = 'hidden';
        state.isTyping = true;
        
        // 覆盖 script 并重置索引，以便支持点击推进
        script.length = 0;
        script.push(text);
        state.dialogueIndex = 0;
        
        let charIndex = 0;
        function typeWriter() {
            if (charIndex < text.length) {
                // 处理换行符 \n
                if (text.substring(charIndex, charIndex + 2) === '\\n') {
                    dialogueText.innerHTML += '<br>';
                    charIndex += 2;
                } else {
                    dialogueText.innerHTML += text.charAt(charIndex);
                    charIndex++;
                }
                typingTimer = setTimeout(typeWriter, 50);
            } else {
                state.isTyping = false;
                nextIndicator.style.visibility = 'visible';
            }
        }
        typeWriter();
    }

    /**
     * 场景切换逻辑（带淡入淡出动画）
     * @param {HTMLElement} fromScreen - 离开的场景
     * @param {HTMLElement} toScreen - 进入的场景
     * @param {Function} callback - 切换后的回调函数
     */
    function switchScene(fromScreen, toScreen, callback) {
        let overlay = document.getElementById('scene-transition-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'scene-transition-overlay';
            document.getElementById('game-container').appendChild(overlay);
        }
        
        overlay.classList.add('active');
        
        setTimeout(() => {
            fromScreen.classList.remove('active');
            toScreen.classList.add('active');
            if(callback) callback();
            
            setTimeout(() => {
                overlay.classList.remove('active');
            }, 100); // 稍微延迟一下确保DOM已经渲染
        }, 500); // 等待黑屏动画完成
    }

    /**
     * 渲染当前对话内容，带有打字机效果
     */
    function renderDialogue() {
        if (state.dialogueIndex >= script.length) {
            // 对话结束
            dialogueBox.classList.add('hidden');
            console.log("场景 1 对话结束");
            // 这里可以继续触发下一个场景或事件
            return;
        }

        const currentText = script[state.dialogueIndex];
        dialogueText.innerHTML = '';
        dialogueBox.classList.remove('hidden');
        nextIndicator.style.visibility = 'hidden'; // 打字时隐藏“下一步”箭头
        state.isTyping = true;
        
        let charIndex = 0;
        
        // 打字机递归函数
        function typeWriter() {
            if (charIndex < currentText.length) {
                dialogueText.innerHTML += currentText.charAt(charIndex);
                charIndex++;
                typingTimer = setTimeout(typeWriter, 50); // 控制打字速度
            } else {
                // 打字完成
                state.isTyping = false;
                nextIndicator.style.visibility = 'visible';
            }
        }
        
        typeWriter();
    }

    /**
     * 处理点击对话框或屏幕推进对话
     */
    function handleNextDialogue() {
        if (state.isTyping) {
            // 如果正在打字，点击则瞬间显示全部文字
            clearTimeout(typingTimer);
            dialogueText.innerHTML = script[state.dialogueIndex].replace(/\\n/g, '<br>');
            state.isTyping = false;
            nextIndicator.style.visibility = 'visible';
        } else {
            // 如果打字完成，点击则进入下一句
            state.dialogueIndex++;
            renderDialogue();
        }
    }

    // 移动端触控事件绑定
    const mobBtnLeft = document.getElementById('mob-btn-left');
    const mobBtnRight = document.getElementById('mob-btn-right');
    const mobBtnInteract = document.getElementById('mob-btn-interact');

    if (mobBtnLeft && mobBtnRight && mobBtnInteract) {
        // 防止长按出现菜单或双击缩放
        const preventDefaultTouch = (e) => { e.preventDefault(); };

        // 向左
        mobBtnLeft.addEventListener('touchstart', (e) => {
            preventDefaultTouch(e);
            if (!state.isAnimating && !state.isNpcDialogueOpen && !state.isPhoneUIOpen) {
                state.keys.left = true;
                dismissTutorialMove();
            }
        }, { passive: false });
        mobBtnLeft.addEventListener('touchend', (e) => {
            preventDefaultTouch(e);
            state.keys.left = false;
        }, { passive: false });
        mobBtnLeft.addEventListener('touchcancel', (e) => {
            preventDefaultTouch(e);
            state.keys.left = false;
        }, { passive: false });

        // 向右
        mobBtnRight.addEventListener('touchstart', (e) => {
            preventDefaultTouch(e);
            if (!state.isAnimating && !state.isNpcDialogueOpen && !state.isPhoneUIOpen) {
                state.keys.right = true;
                dismissTutorialMove();
            }
        }, { passive: false });
        mobBtnRight.addEventListener('touchend', (e) => {
            preventDefaultTouch(e);
            state.keys.right = false;
        }, { passive: false });
        mobBtnRight.addEventListener('touchcancel', (e) => {
            preventDefaultTouch(e);
            state.keys.right = false;
        }, { passive: false });

        // 互动 (E)
        mobBtnInteract.addEventListener('touchstart', (e) => {
            preventDefaultTouch(e);
            dismissTutorialInteract();
            if (!state.isAnimating && !state.isNpcDialogueOpen && !state.isPhoneUIOpen) {
                if (state.activeInteractable) {
                    state.activeInteractable.onInteract();
                    if (state.activeInteractable.id === 'phone-item') {
                        closeTutorial(); // 调查手机后自动关闭引导
                    }
                }
            }
        }, { passive: false });
    }

    /**
     * 玩家移动逻辑，使用 requestAnimationFrame 进行平滑移动
     */
    function updatePlayerMovement() {
        if (state.currentScene === 'start' || state.currentScene === 'end') return; // 在开始和结算界面不更新移动
        if (state.isAnimating) {
            requestAnimationFrame(updatePlayerMovement);
            return;
        }

        let moved = false;

        // 向左移动
        if (state.keys.left && state.playerPos > 5) { // 限制左边界
            state.playerPos -= state.playerSpeed;
            player.classList.add('facing-left');
            moved = true;
        }
        
        // 向右移动
        if (state.keys.right && state.playerPos < 95) { // 限制右边界
            state.playerPos += state.playerSpeed;
            player.classList.remove('facing-left');
            moved = true;
        }

        // 添加或移除走路动画
        if (moved) {
            player.classList.add('walking');
            player.style.left = `${state.playerPos}%`;
            
            // 增加场景视差移动 (只在场景1生效)
            if (state.currentScene === 'scene1') {
                const bgTranslateX = -(state.playerPos - 50) * 0.1; // 玩家向右，背景向左，系数0.1
                document.documentElement.style.setProperty('--bg-parallax-x', `${bgTranslateX}%`);
            }
        } else {
            player.classList.remove('walking');
        }

        // --- 通用交互检测系统 ---
        let closest = null;
        let minDistance = Infinity;
        const phoneDom = document.getElementById('phone-item');

        // 遍历当前场景的所有可交互物品，找到范围内最近的一个
        interactables.forEach(item => {
            if (item.scene !== state.currentScene) return;

            const dist = Math.abs(state.playerPos - item.pos);
            if (dist <= item.range) {
                // 如果靠近了手机且收到了消息，增强手机的特效
                if (item.id === 'phone' && isPhoneMessageArrived && phoneDom) {
                    phoneDom.classList.add('glow-active');
                }
                if (dist < minDistance) {
                    closest = item;
                    minDistance = dist;
                }
            } else {
                // 如果离开了手机范围，移除增强特效
                if (item.id === 'phone' && phoneDom) {
                    phoneDom.classList.remove('glow-active');
                }
            }
        });

        // 更新交互状态和提示框
        // 确保当手机UI、导师对话UI或普通物品对话框打开时，以及场景过渡时，隐藏提示
        if (closest && !state.isPhoneUIOpen && !state.isNpcDialogueOpen && dialogueBox.classList.contains('hidden') && !state.isTransitioning) {
            if (state.activeInteractable !== closest) {
                state.activeInteractable = closest;
                state.interactHoverTime = Date.now();
                interactTooltip.classList.remove('tooltip-focus');
                
                let keycap = state.mobileMode ? '<kbd class="keycap">👆</kbd>' : '<kbd class="keycap">E</kbd>';
                
                // 如果当前提示框是隐藏状态（刚进范围），直接显示
                if (interactTooltip.classList.contains('hidden')) {
                    interactTooltip.innerHTML = `${keycap}&nbsp;<span class="tooltip-text">${closest.tooltipText}</span>`;
                    interactTooltip.style.left = `${closest.pos}%`;
                    
                    // 强制重绘以确保 CSS 过渡动画能够被触发
                    void interactTooltip.offsetWidth;
                    
                    interactTooltip.classList.remove('hidden');
                } else {
                    // 如果提示框已经显示（在两个相邻物品间快速切换），则平滑过渡内容和位置
                    interactTooltip.classList.add('hidden'); // 先触发隐藏动画
                    
                    clearTimeout(state.tooltipSwitchTimer);
                    state.tooltipSwitchTimer = setTimeout(() => {
                        if (state.activeInteractable === closest) {
                            interactTooltip.innerHTML = `${keycap}&nbsp;<span class="tooltip-text">${closest.tooltipText}</span>`;
                            interactTooltip.style.left = `${closest.pos}%`;
                            interactTooltip.classList.remove('hidden');
                        }
                    }, 200); // 稍微缩短等待时间，让切换更敏捷
                }
            } else {
                // 长时间停留强化动画
                if (Date.now() - state.interactHoverTime > 2000 && !interactTooltip.classList.contains('hidden')) {
                    interactTooltip.classList.add('tooltip-focus');
                }
            }
        } else {
            if (state.activeInteractable !== null) {
                state.activeInteractable = null;
                interactTooltip.classList.add('hidden');
                interactTooltip.classList.remove('tooltip-focus');
                clearTimeout(state.tooltipSwitchTimer);
            }
        }

        // 持续循环更新
        requestAnimationFrame(updatePlayerMovement);
    }

    // 玩家进场动画
    function playEnterAnimation(doorSelector, startPos, endPos) {
        const door = document.querySelector(doorSelector);
        if (door) {
            door.classList.add('open');
        }
        
        state.isAnimating = true; // 锁定移动控制
        
        // 初始状态
        state.playerPos = startPos;
        player.style.left = `${startPos}%`;
        player.style.opacity = '0';
        player.style.transform = 'translateX(-50%) scale(0.5)';
        player.classList.remove('facing-left');
        player.classList.add('walking');
        
        // 动画过程
        setTimeout(() => {
            player.style.transition = 'left 1s linear, opacity 0.5s ease, transform 0.5s ease';
            player.style.opacity = '1';
            player.style.transform = 'translateX(-50%) scale(1)';
            state.playerPos = endPos;
            player.style.left = `${endPos}%`;
            
            setTimeout(() => {
                player.classList.remove('walking');
                player.style.transition = ''; // 清除 inline transition，恢复 CSS 控制
                player.style.transform = ''; // 清除 inline transform，让 CSS 的 facing-left 类生效
                if (door) {
                    door.classList.remove('open');
                }
                state.isAnimating = false; // 解除移动控制锁定
                
                // 如果是场景 2 并且没有在对话，显示场景 2 专属的新手引导
                if (state.currentScene === 'scene2' && !state.isNpcDialogueOpen) {
                    const tutorialOverlayScene2 = document.getElementById('tutorial-overlay-scene2');
                    const tutorialMentorDesk = document.getElementById('tutorial-mentor-desk');
                    if (tutorialOverlayScene2 && tutorialMentorDesk) {
                        tutorialOverlayScene2.classList.remove('hidden');
                        setTimeout(() => {
                            tutorialMentorDesk.classList.add('show');
                        }, 500);
                    }
                }
                
            }, 1000);
        }, 100);
    }

    // --- 引导系统状态 ---
    let tutorialTimeouts = [];
    let isTutorialActive = false;

    // --- 手机待机提示与动态逻辑 ---
    let phoneIdleTimer = null;
    let isPhoneMessageArrived = false;
    const PHONE_IDLE_TIMEOUT = 3000; // 3秒不理手机触发强提示

    function triggerPhoneMessage() {
        if (state.isPhoneOpen || state.currentScene !== 'scene1') return;
        isPhoneMessageArrived = true;

        const phoneItem = document.getElementById('phone-item');
        const phoneMessageEcho = document.getElementById('phone-message-echo');

        if (phoneItem) {
            // 移除普通待机状态，添加消息到达状态
            phoneItem.classList.remove('idle-attracting');
            phoneItem.classList.add('message-arrived');
            
            // 触发文本残影特效
            if (phoneMessageEcho) {
                phoneMessageEcho.classList.remove('show-echo');
                void phoneMessageEcho.offsetWidth; // reflow
                phoneMessageEcho.classList.add('show-echo');
            }
        }
    }

    function resetPhoneIdleState() {
        clearTimeout(phoneIdleTimer);
        isPhoneMessageArrived = false;
        
        const phoneItem = document.getElementById('phone-item');
        
        if (phoneItem) {
            phoneItem.classList.remove('message-arrived');
            // 如果没打开手机，恢复普通的弱呼吸状态
            if (!state.isPhoneOpen && state.currentScene === 'scene1') {
                phoneItem.classList.add('idle-attracting');
            } else {
                phoneItem.classList.remove('idle-attracting');
            }
        }

        // 重新开始计时
        if (!state.isPhoneOpen && state.currentScene === 'scene1') {
            phoneIdleTimer = setTimeout(triggerPhoneMessage, PHONE_IDLE_TIMEOUT);
        }
    }

    // --- 卧室环境系统 ---
    function initBedroomAtmosphere() {
        resetPhoneIdleState(); // 启动手机待机逻辑
        // 生成漂浮粒子
        const particleContainer = document.getElementById('room-particles');
        if (particleContainer) {
            particleContainer.innerHTML = '';
            for (let i = 0; i < 60; i++) { // 增加粒子数量
                const p = document.createElement('div');
                p.className = 'dust-particle';
                const size = Math.random() * 6 + 3; // 粒子稍微变大一点
                p.style.width = `${size}px`;
                p.style.height = `${size}px`;
                p.style.left = `${Math.random() * 100}%`;
                p.style.top = `${Math.random() * 100}%`;
                p.style.animationDuration = `${Math.random() * 15 + 10}s`; // 随机浮动速度
                p.style.animationDelay = `-${Math.random() * 20}s`; // 使用负数延迟，让粒子在一开始就处于运动状态，避免静止等待
                particleContainer.appendChild(p);
            }
        }
        
        // 播放环境音效 (如果有源文件的话)
        const acAudio = document.getElementById('ambient-ac');
        const rainAudio = document.getElementById('ambient-rain');
        if (acAudio) acAudio.play().catch(e => console.log("等待用户交互后播放环境音"));
        if (rainAudio) rainAudio.play().catch(e => console.log("等待用户交互后播放环境音"));
        
        // 初始视差对齐
        document.documentElement.style.setProperty('--bg-parallax-x', `0%`);
    }

    // 动态调整卧室氛围 (供后续情绪系统调用)
    window.updateBedroomAtmosphere = function(anxietyLevel) {
        const vignette = document.querySelector('.room-vignette');
        const particles = document.getElementById('room-particles');
        const clock = document.querySelector('.wall-clock::before');
        
        if (anxietyLevel > 5) {
            // 高焦虑：光线变冷变暗，粒子减少，时钟变快
            if (vignette) vignette.style.background = 'radial-gradient(circle at 40% 60%, rgba(200, 200, 255, 0.15) 0%, transparent 40%), radial-gradient(circle at 15% 40%, rgba(100, 150, 255, 0.2) 0%, transparent 30%), radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(5, 5, 10, 0.95) 100%)';
            if (particles) particles.style.opacity = '0.3';
        } else {
            // 放松：光线温暖，粒子明显
            if (vignette) vignette.style.background = 'radial-gradient(circle at 40% 60%, rgba(255, 200, 120, 0.25) 0%, transparent 40%), radial-gradient(circle at 15% 40%, rgba(100, 150, 255, 0.1) 0%, transparent 30%), radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(10, 8, 5, 0.85) 100%)';
            if (particles) particles.style.opacity = '1';
        }
    };

    // --- 事件监听绑定 ---

    // 1. 开始游戏按钮点击
    startBtn.addEventListener('click', () => {
        // 播放按钮音效
        const startSfx = document.getElementById('sfx-start-click');
        const dreamSfx = document.getElementById('sfx-dream-transition');
        if(startSfx) startSfx.play().catch(e=>console.log(e));
        if(dreamSfx) {
            setTimeout(() => dreamSfx.play().catch(e=>console.log(e)), 500);
        }

        // 给开始界面添加虚化退场类
        startScreen.classList.add('start-screen-transitioning');
        
        // 准备卧室的进场 (确保它是 active 的但透明且模糊)
        scene1.classList.add('active');
        scene1.classList.add('bedroom-fade-in');
        
        setTimeout(() => {
            // 彻底隐藏开始界面
            startScreen.classList.remove('active');
            startScreen.classList.remove('start-screen-transitioning');
            
            state.currentScene = 'scene1';
            
            // 初始化卧室环境表现
            initBedroomAtmosphere();
            
            // 移动端：显示触屏按键
            if (state.mobileMode) {
                const mobControls = document.getElementById('mobile-controls');
                if (mobControls) mobControls.classList.remove('hidden');
            }
            
            // 延迟等待卧室模糊进场完全结束再渲染角色
            setTimeout(() => {
                scene1.classList.remove('bedroom-fade-in');
                
                // 显示共享的 UI 和角色层
                sharedElements.classList.remove('hidden');
                
                // 播放进场动画 (卧室门在 8%，走到 20%)
                playEnterAnimation('.door', 8, 20);
                
                // 启动玩家移动循环
                requestAnimationFrame(updatePlayerMovement);

                // 触发新手引导
                startTutorialIfNeeded();
            }, 1200);
            
        }, 1500); // 这里的延迟匹配开始界面 FadeOut 动画时间
    });

    function startTutorialIfNeeded() {
        // 注释掉这里的判断逻辑，强制每次进入都触发引导
        // if (localStorage.getItem('tutorialCompleted') === 'true') return;
        
        isTutorialActive = true;
        const tutorialOverlay = document.getElementById('tutorial-overlay');
        const tutorialMove = document.getElementById('tutorial-move');
        const tutorialInteract = document.getElementById('tutorial-interact');
        const phoneBubble = document.getElementById('phone-tutorial-bubble');
        const phoneItem = document.getElementById('phone-item');
        
        if (state.mobileMode) {
            tutorialMove.innerText = '使用左下角 ◀ / ▶ 移动';
            tutorialInteract.innerText = '点击右下角 E 按钮互动';
        }

        tutorialOverlay.classList.remove('hidden');

        // 步骤1：淡入移动提示与交互提示（同时出现）
        tutorialTimeouts.push(setTimeout(() => {
            if (tutorialMove) tutorialMove.classList.add('show');
            if (tutorialInteract) tutorialInteract.classList.add('show');
        }, 500));

        // 步骤2：手机高亮与提示泡泡（稍后出现，引导去拿手机）
        tutorialTimeouts.push(setTimeout(() => {
            if (phoneItem) phoneItem.classList.add('highlight-pulse');
            if (phoneBubble) phoneBubble.classList.add('show');
        }, 3000));
    }

    function dismissTutorialMove() {
        if (!isTutorialActive) return;
        const tutorialMove = document.getElementById('tutorial-move');
        if (tutorialMove && tutorialMove.classList.contains('show')) {
            tutorialMove.classList.remove('show');
        }
    }

    function dismissTutorialInteract() {
        if (!isTutorialActive) return;
        const tutorialInteract = document.getElementById('tutorial-interact');
        if (tutorialInteract && tutorialInteract.classList.contains('show')) {
            tutorialInteract.classList.remove('show');
        }
    }

    function closeTutorial() {
        if (!isTutorialActive) return;
        isTutorialActive = false;
        localStorage.setItem('tutorialCompleted', 'true');
        
        tutorialTimeouts.forEach(clearTimeout);
        tutorialTimeouts = [];

        const tutorialOverlay = document.getElementById('tutorial-overlay');
        const tutorialMove = document.getElementById('tutorial-move');
        const tutorialInteract = document.getElementById('tutorial-interact');
        const phoneBubble = document.getElementById('phone-tutorial-bubble');
        const phoneItem = document.getElementById('phone-item');

        if (tutorialMove) tutorialMove.classList.remove('show');
        if (tutorialInteract) tutorialInteract.classList.remove('show');
        if (phoneBubble) phoneBubble.classList.remove('show');
        
        setTimeout(() => {
            if (tutorialOverlay) tutorialOverlay.classList.add('hidden');
        }, 1500); // 等待淡出动画

        // 手机高亮保留一小段时间后移除
        setTimeout(() => {
            if (phoneItem) phoneItem.classList.remove('highlight-pulse');
        }, 5000);
    }

    // 绑定关闭引导事件
    // (不再需要右上角的叉号)
    
    // 增加清除 localStorage 的测试代码，方便你测试
    // localStorage.removeItem('tutorialCompleted');

    // 2. 点击推进剧情 (适用于所有有对话的场景)
    document.addEventListener('click', (e) => {
        // 如果点击的不是特殊按钮，且在游戏场景中，且普通对话框显示着
        const isSpecialBtn = e.target.id === 'close-phone-btn' || e.target.id === 'start-chat-btn' || e.target.id === 'close-npc-dialogue-btn';
        if (state.currentScene !== 'start' && state.currentScene !== 'end' && !dialogueBox.classList.contains('hidden') && !isSpecialBtn) {
            handleNextDialogue();
        }
    });

    // 3. 也可以支持空格键或回车键推进对话，以及键盘控制移动
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Escape') {
            closeTutorial(); // 按 ESC 也可以关闭引导
        }
        
        if (state.currentScene === 'start' || state.currentScene === 'end') return;

        // 对话推进
        if (e.code === 'Space' || e.code === 'Enter') {
            if (!dialogueBox.classList.contains('hidden')) {
                handleNextDialogue();
            } else if (state.isNpcDialogueOpen && selectedOptionIndex >= 0) {
                // 回车键选中当前的高亮选项
                const optionBtns = playerOptionsList.querySelectorAll('.vn-option');
                if (optionBtns[selectedOptionIndex]) {
                    optionBtns[selectedOptionIndex].click();
                }
            }
        }
        
        // NPC 选项的键盘切换 (上下左右)
        if (state.isNpcDialogueOpen && playerOptionsList.children.length > 0) {
            const optionBtns = playerOptionsList.querySelectorAll('.vn-option');
            if (optionBtns.length > 0) {
                if (e.code === 'ArrowDown' || e.code === 'KeyS' || e.code === 'ArrowRight' || e.code === 'KeyD') {
                    selectedOptionIndex = (selectedOptionIndex + 1) % optionBtns.length;
                    optionBtns[selectedOptionIndex].focus();
                    e.preventDefault(); // 阻止页面滚动
                } else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'ArrowLeft' || e.code === 'KeyA') {
                    selectedOptionIndex = (selectedOptionIndex - 1 + optionBtns.length) % optionBtns.length;
                    optionBtns[selectedOptionIndex].focus();
                    e.preventDefault();
                }
            }
        }

        // 玩家移动控制 (仅当手机UI和NPC对话关闭时可移动)
        if (!state.isPhoneUIOpen && !state.isNpcDialogueOpen) {
            if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
                state.keys.left = true;
                dismissTutorialMove(); // 按下移动键后关闭移动提示
            }
            if (e.code === 'ArrowRight' || e.code === 'KeyD') {
                state.keys.right = true;
                dismissTutorialMove(); // 按下移动键后关闭移动提示
            }
        }

        // 通用物品交互
        if (e.code === 'KeyE') {
            dismissTutorialInteract(); // 按下E键后关闭交互提示
        }
        
        if (e.code === 'KeyE' && state.activeInteractable) {
            // 只有当当前没有对话显示且没有打开其他UI时才能触发新交互
            if (dialogueBox.classList.contains('hidden') && !state.isPhoneUIOpen && !state.isNpcDialogueOpen) {
                state.activeInteractable.onInteract();
                if (state.activeInteractable.id === 'phone-item') {
                    closeTutorial(); // 调查手机后自动关闭引导
                }
            }
        }
    });

    // 4. 键盘松开时停止移动
    document.addEventListener('keyup', (e) => {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
            state.keys.left = false;
        }
        if (e.code === 'ArrowRight' || e.code === 'KeyD') {
            state.keys.right = false;
        }
    });

    // 手机解锁动画与状态流转
    function unlockPhone() {
        const lockScreen = document.getElementById('phone-lock-screen');
        const chatScreen = document.getElementById('phone-chat-screen');
        const notification = document.getElementById('mentor-notification');
        
        if (!lockScreen.classList.contains('hidden')) {
            // 1. 触发通知卡片的放大消散
            notification.classList.add('unlocking');
            
            // 2. 触发锁屏背景的模糊淡出
            lockScreen.classList.add('unlocking');
            
            // 3. 准备聊天界面的进场
            chatScreen.classList.remove('hidden');
            chatScreen.classList.add('animating-in');
            
            // 4. 等待锁屏动画结束后，彻底隐藏锁屏
            setTimeout(() => {
                lockScreen.classList.add('hidden');
                // 清理动画类名以便下次重新打开时能重新触发
                notification.classList.remove('unlocking', 'show');
                lockScreen.classList.remove('unlocking');
                chatScreen.classList.remove('animating-in');
            }, 800);
        }
    }

    // 监听通知点击
    const mentorNotification = document.getElementById('mentor-notification');
    if (mentorNotification) {
        mentorNotification.addEventListener('click', () => {
            clearTimeout(state.phoneUnlockTimer);
            unlockPhone();
        });
    }

    // 5. 手机UI：点击按钮收起手机
    function closePhoneUI() {
        phoneUI.classList.remove('active');
        const phoneOverlay = document.getElementById('phone-overlay');
        if (phoneOverlay) phoneOverlay.classList.remove('active');
        
        // 如果当前在聊天界面，触发退出动画
        const chatScreen = document.getElementById('phone-chat-screen');
        if (!chatScreen.classList.contains('hidden')) {
            chatScreen.classList.add('animating-out');
        }
        
        clearTimeout(state.phoneNotifTimer);
        clearTimeout(state.phoneUnlockTimer);
        
        // 玩家调查了手机，自动完成引导（如果还在运行的话）
        closeTutorial();
        
        setTimeout(() => {
            phoneUI.classList.add('hidden');
            if (phoneOverlay) phoneOverlay.classList.add('hidden');
            state.isPhoneUIOpen = false;
            
            // 彻底收起后，清理状态，重置为锁屏
            if (!chatScreen.classList.contains('hidden')) {
                chatScreen.classList.add('hidden');
                chatScreen.classList.remove('animating-out');
                const lockScreen = document.getElementById('phone-lock-screen');
                lockScreen.classList.remove('hidden');
            }
        }, 600); // 等待滑出屏幕的动画完成
    }

    closePhoneBtn.addEventListener('click', () => {
        closePhoneUI();
    });

    // 在进入模式选择界面时生成背景粒子
    function createModeParticles() {
        const container = document.getElementById('mode-particles');
        if (!container) return;
        container.innerHTML = '';
        const particleCount = 20;
        for (let i = 0; i < particleCount; i++) {
            const p = document.createElement('div');
            p.style.position = 'absolute';
            p.style.width = Math.random() * 4 + 2 + 'px';
            p.style.height = p.style.width;
            p.style.background = 'rgba(255, 255, 255, ' + (Math.random() * 0.4 + 0.1) + ')';
            p.style.borderRadius = '50%';
            p.style.left = Math.random() * 100 + '%';
            p.style.bottom = Math.random() * 100 + '%'; // 初始分布在全屏
            p.style.filter = 'blur(1px)';
            p.style.boxShadow = '0 0 5px rgba(255, 255, 255, 0.5)';
            
            const duration = Math.random() * 15 + 10;
            const delay = Math.random() * -15; // 负延迟使其一开始就处于运动状态
            
            p.style.animation = `particleFloat ${duration}s ${delay}s infinite linear`;
            container.appendChild(p);
        }
    }

    // 6. 手机UI：点击“陷入想象”，触发梦境渐变转场到模式选择界面
    startChatBtn.addEventListener('click', () => {
        closePhoneUI();
        
        // 隐藏所有交互提示
        const tooltip = document.getElementById('interact-tooltip');
        if (tooltip) {
            tooltip.classList.add('hidden');
        }
        state.isTransitioning = true; // 标记正在转场，阻止新的提示框弹出
        
        // 移除旧的 switchScene 逻辑，改为直接添加动画类
        const bedroomBg = document.querySelector('.bedroom-bg');
        if (bedroomBg) {
            bedroomBg.classList.add('dream-transitioning-fast');
        }
        
        // 同时让模式选择界面快速浮现
        setTimeout(() => {
            // 隐藏可能正在显示的普通对话框，停止打字机
            dialogueBox.classList.add('hidden');
            state.isTyping = false;
            clearTimeout(typingTimer);
            
            // 隐藏共享UI层（如移动端按钮）
            sharedElements.classList.add('hidden');
            
            // 创建背景粒子
            createModeParticles();
            
            // 保持 scene1 active，作为背景
            modeSelectScreen.classList.add('active');
            // 移除可能存在的退出动画类
            modeSelectScreen.classList.remove('animating-out');
            // 强制重绘以确保进场动画生效
            void modeSelectScreen.offsetWidth;
            modeSelectScreen.classList.add('animating-in');
            state.currentScene = 'mode-select';
            
            // 动画结束后清理类名
            setTimeout(() => {
                modeSelectScreen.classList.remove('animating-in');
            }, 2000);
            
        }, 500); // 手机收起后开始快速浮现
    });

    // --- 模式选择与输入流转 ---
    
    // 绑定导师风格卡片点击事件
    const styleCards = document.querySelectorAll('.style-card');
    styleCards.forEach(card => {
        card.addEventListener('click', () => {
            styleCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            card.classList.remove('ripple-active');
            void card.offsetWidth;
            card.classList.add('ripple-active');
            state.mentorStyle = card.getAttribute('data-style');
        });
    });

    // 绑定专业方向卡片点击事件
    const disciplineCards = document.querySelectorAll('.discipline-card');
    disciplineCards.forEach(card => {
        card.addEventListener('click', () => {
            disciplineCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            card.classList.remove('ripple-active');
            void card.offsetWidth;
            card.classList.add('ripple-active');
            state.discipline = card.getAttribute('data-discipline');
        });
    });
    
    // 绑定话题模式卡片点击事件
    modeCards.forEach(card => {
        card.addEventListener('click', () => {
            // 仅选中，不直接跳转
            modeCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            
            // 播放涟漪效果
            card.classList.remove('ripple-active');
            void card.offsetWidth;
            card.classList.add('ripple-active');
            
            const mode = card.getAttribute('data-mode');
            state.chatMode = mode;
        });
    });
    
    // 绑定底部确认区域的事件
    const startThoughtBtn = document.getElementById('start-thought-btn');

    startThoughtBtn.addEventListener('click', () => {
        if (!state.chatMode) {
            // 如果没有选择，默认预设模式
            state.chatMode = 'preset';
        }

        // 按钮点击反馈
        startThoughtBtn.style.transform = 'scale(0.95)';
        setTimeout(() => startThoughtBtn.style.transform = '', 150);

        // 触发深度进入的模糊过渡动画
        modeSelectScreen.classList.add('thought-transitioning');
        
        // 确保已经获取了当前激活的风格和方向（防错）
        const activeStyle = document.querySelector('.style-card.active');
        if (activeStyle) state.mentorStyle = activeStyle.getAttribute('data-style');
        
        // 等待过渡动画完成 (2.5s)
        setTimeout(() => {
            modeSelectScreen.classList.remove('thought-transitioning');
            
            if (state.chatMode === 'preset') {
                // 预设模式：直接进入场景2，由 NPC 生成选项
                enterOfficeScene(true); // 传入 true 表示跳过重复的淡出动画
            } else if (state.chatMode === 'custom') {
                // 自定义模式：进入输入界面
                modeSelectScreen.classList.remove('active');
                customTopicScreen.classList.add('active');
                customTopicScreen.classList.add('animating-in');
                state.currentScene = 'custom-topic';
                customTopicInput.value = ''; // 清空输入框
                customTopicInput.focus();
                
                setTimeout(() => {
                    customTopicScreen.classList.remove('animating-in');
                }, 2000);
            } else if (state.chatMode === 'continue_chat') {
                // 续写模式：进入免责提示界面
                modeSelectScreen.classList.remove('active');
                const disclaimerScreen = document.getElementById('disclaimer-screen');
                disclaimerScreen.classList.add('active');
                state.currentScene = 'disclaimer-screen';
            }
        }, 2450); 
    });

    // 免责声明已知晓，继续进入续写输入界面
    document.addEventListener('click', (e) => {
        if (e.target && e.target.id === 'accept-disclaimer-btn') {
            const disclaimerScreen = document.getElementById('disclaimer-screen');
            switchScene(disclaimerScreen, continueChatScreen);
            state.currentScene = 'continue-chat';
            continueChatInput.value = ''; // 清空输入框
            continueChatInput.focus();
        }
    });

    // 从自定义输入返回模式选择
    backToModeBtn.addEventListener('click', () => {
        switchScene(customTopicScreen, modeSelectScreen, () => {
            modeSelectScreen.classList.remove('animating-out');
            void modeSelectScreen.offsetWidth;
            modeSelectScreen.classList.add('animating-in');
            setTimeout(() => {
                modeSelectScreen.classList.remove('animating-in');
            }, 2000);
        });
        state.currentScene = 'mode-select';
    });

    // 从续写输入返回模式选择
    backToModeBtn2.addEventListener('click', () => {
        switchScene(continueChatScreen, modeSelectScreen, () => {
            modeSelectScreen.classList.remove('animating-out');
            void modeSelectScreen.offsetWidth;
            modeSelectScreen.classList.add('animating-in');
            setTimeout(() => {
                modeSelectScreen.classList.remove('animating-in');
            }, 2000);
        });
        state.currentScene = 'mode-select';
    });

    // 辅助函数：梦境渐变进入办公室
    function dreamTransitionToOffice(currentScreen) {
        // 先让当前输入界面淡出
        currentScreen.classList.add('fade-out');
        
        const bedroomBg = document.querySelector('.bedroom-bg');
        if (bedroomBg) {
            bedroomBg.classList.add('dream-transitioning');
        }
        
        // 让办公室场景直接淡入
        scene2.classList.add('active');
        scene2.classList.add('dream-fade-in');
        
        state.currentScene = 'scene2';
        player.style.opacity = '0'; // 暂时隐藏玩家角色
        
        setTimeout(() => {
            // 清理旧场景和过渡类
            currentScreen.classList.remove('active', 'fade-out');
            scene1.classList.remove('active'); // 彻底隐藏卧室背景
            if (bedroomBg) {
                bedroomBg.classList.remove('dream-transitioning-fast');
                bedroomBg.classList.remove('dream-transitioning');
            }
            
            scene2.classList.remove('dream-fade-in');
            
            // 整个场景淡入结束后，再恢复 UI 显示
            sharedElements.classList.remove('hidden'); 
            state.isEndingConversation = false; // 确保进入办公室时重置状态
            
            // 再显示玩家并播放进场动画
            player.style.opacity = '1';
            playEnterAnimation('.office-door', 5, 20);
            
            // 取消自动触发对话，让玩家自己走过去互动
            // renderNpcDialogueNode('start');
        }, 5000);
    }

    // 确认自定义输入并进入办公室
    confirmCustomTopicBtn.addEventListener('click', () => {
        const text = customTopicInput.value.trim();
        if (text.length === 0) {
            alert("深呼吸，哪怕说一句简单的开场白也好...");
            return;
        }
        state.currentTopic = text;
        enterOfficeScene();
    });

    // 确认续写输入并进入办公室
    confirmContinueChatBtn.addEventListener('click', () => {
        const text = continueChatInput.value.trim();
        if (text.length === 0) {
            alert("请至少输入一点聊天记录...");
            return;
        }
        
        // 解析聊天记录
        const lines = text.split('\n');
        let currentLog = null;
        
        lines.forEach(line => {
            const trimmedLine = line.trim();
            if (!trimmedLine) return;
            
            if (trimmedLine.startsWith('导师：') || trimmedLine.startsWith('导师:')) {
                const mentorContent = trimmedLine.replace(/^导师[：:]\s*/, '').trim();
                if (currentLog && currentLog.mentorText && !currentLog.playerReply) {
                    // 如果上一个也是导师，直接拼接
                    currentLog.mentorText += '\n' + mentorContent;
                } else {
                    if (currentLog) state.sessionLog.push(currentLog);
                    currentLog = {
                        roundId: 'history_' + Date.now() + Math.random(),
                        mentorText: mentorContent,
                        anxietyRisk: 0, // 历史记录不计算压力值
                        playerReply: null,
                        moodSelected: null,
                        isHistory: true // 标记为前情提要
                    };
                }
            } else if (trimmedLine.startsWith('我：') || trimmedLine.startsWith('我:')) {
                const playerContent = trimmedLine.replace(/^我[：:]\s*/, '').trim();
                if (currentLog) {
                    currentLog.playerReply = playerContent;
                    state.sessionLog.push(currentLog);
                    currentLog = null;
                } else {
                    // 异常情况：以“我：”开头
                    currentLog = {
                        roundId: 'history_' + Date.now() + Math.random(),
                        mentorText: "...", // 占位
                        anxietyRisk: 0,
                        playerReply: playerContent,
                        moodSelected: null,
                        isHistory: true
                    };
                    state.sessionLog.push(currentLog);
                    currentLog = null;
                }
            } else {
                // 没有前缀的行，作为上一行的延续
                if (currentLog) {
                    if (!currentLog.playerReply) {
                        currentLog.mentorText += '\n' + trimmedLine;
                    } else {
                        currentLog.playerReply += '\n' + trimmedLine;
                    }
                } else {
                    // 完全没有前缀的开头
                    currentLog = {
                        roundId: 'history_' + Date.now() + Math.random(),
                        mentorText: trimmedLine,
                        anxietyRisk: 0,
                        playerReply: null,
                        moodSelected: null,
                        isHistory: true
                    };
                }
            }
        });
        
        if (currentLog) {
            state.sessionLog.push(currentLog);
        }
        
        state.currentTopic = "承接上述历史聊天记录进行线下当面对峙，必须紧密贴合上述聊天记录的具体内容和情绪";
        enterOfficeScene();
    });

    // 封装进入办公室的通用逻辑
    function enterOfficeScene(skipFadeOut = false) {
        let currentScreen = modeSelectScreen;
        if (state.currentScene === 'custom-topic') currentScreen = customTopicScreen;
        if (state.currentScene === 'continue-chat') currentScreen = continueChatScreen;
        if (state.currentScene === 'disclaimer-screen') currentScreen = document.getElementById('disclaimer-screen');
        
        if (!skipFadeOut) {
            // 梦境转场：让当前界面先淡出 (使用不带位移的纯透明度淡出)
            currentScreen.classList.add('screen-fade-out');
        } else {
            // 保持因为 thought-transitioning 带来的透明状态
            currentScreen.style.opacity = '0';
        }
        currentScreen.style.zIndex = '15'; // 确保在办公室渐变层上方
        
        // 移除先前的 office-dream-fade-in 类（如果存在），以便重新触发动画
        scene2.classList.remove('office-dream-fade-in');
        // 强制重绘
        void scene2.offsetWidth;
        
        scene2.classList.add('active');
        scene2.classList.add('office-dream-fade-in');
        state.currentScene = 'scene2';
        
        // 暂时隐藏玩家角色和全局UI
        player.style.opacity = '0'; 
        
        setTimeout(() => {
            // 清理旧场景和过渡类
            if (!skipFadeOut) {
                currentScreen.classList.remove('screen-fade-out');
            }
            currentScreen.classList.remove('active');
            currentScreen.style.opacity = ''; // 恢复透明度以备下次使用
            currentScreen.style.zIndex = '';
            
            scene1.classList.remove('active'); // 彻底隐藏卧室背景
            
            const bedroomBg = document.querySelector('.bedroom-bg');
            if (bedroomBg) {
                bedroomBg.classList.remove('dream-transitioning-fast');
                bedroomBg.classList.remove('dream-transitioning');
            }
            
            // 清理动画相关的类
            scene2.classList.remove('office-dream-fade-in');
            
            // 整个场景淡入结束后，再恢复 UI 显示
            sharedElements.classList.remove('hidden');
            state.isEndingConversation = false; // 确保进入办公室时重置状态
            
            // 再显示玩家并播放进场动画
            player.style.opacity = '1';
            playEnterAnimation('.office-door', 5, 20);
            
            // 转场彻底结束，允许新的提示框弹出
            setTimeout(() => {
                state.isTransitioning = false;
            }, 800); // 留出进场动画的时间
            
        }, 1800); // 等待 CSS 动画完全结束
    }

    function typeWriterHTML(element, htmlStr, speed = 15) {
        return new Promise((resolve) => {
            element.innerHTML = htmlStr;
            const textNodes = [];
            function getTextNodes(node) {
                if (node.nodeType === 3) {
                    if (node.nodeValue.trim() !== '') {
                        textNodes.push(node);
                    }
                } else {
                    for (let child of node.childNodes) {
                        getTextNodes(child);
                    }
                }
            }
            getTextNodes(element);
            
            const originalTexts = textNodes.map(n => n.nodeValue);
            textNodes.forEach(n => n.nodeValue = '');
            
            let nodeIndex = 0;
            let charIndex = 0;
            
            function type() {
                if (nodeIndex < textNodes.length) {
                    let node = textNodes[nodeIndex];
                    let origText = originalTexts[nodeIndex];
                    
                    if (charIndex < origText.length) {
                        node.nodeValue += origText.charAt(charIndex);
                        charIndex++;
                        // 稍微随机的打字速度增加真实感
                        setTimeout(type, speed + Math.random() * 10);
                    } else {
                        nodeIndex++;
                        charIndex = 0;
                        setTimeout(type, speed);
                    }
                } else {
                    resolve();
                }
            }
            type();
        });
    }

    // 7. 渲染结算页面
    async function renderEndScreen() {
        summaryContainer.innerHTML = '';
        
        // 启动星空湖面场景的漂浮粒子
        createLakeParticles();
        
        if (state.sessionLog.length === 0) {
            summaryContainer.innerHTML = '<p style="font-size: 1.5rem; text-align: center; margin-top: 50px;">本次似乎没有任何实质性的交流...</p>';
            return;
        }

        // 渲染进度条容器
        const progressContainer = document.createElement('div');
        progressContainer.id = 'report-progress-container';
        progressContainer.innerHTML = `
            <div style="width: 100%; max-width: 500px; margin: 30px auto; text-align: center;">
                <p style="color: #fff; margin-bottom: 10px; font-size: 1.2rem;">湖面在慢慢收起回声…</p>
                <div style="width: 100%; height: 20px; background: #222; border: 3px solid #fff; border-radius: 10px; overflow: hidden; position: relative;">
                    <div id="report-progress-bar" style="width: 0%; height: 100%; background: #2ed573; transition: width 0.3s ease;"></div>
                </div>
            </div>
        `;
        summaryContainer.appendChild(progressContainer);

        const meta = buildFinalReportMeta();

        // 生成最终分析报告
        if (LLM_CONFIG.useApi) {
            // 模拟进度条缓慢增长到 90%
            let progress = 0;
            const progressBar = document.getElementById('report-progress-bar');
            const progressInterval = setInterval(() => {
                if (progress < 90) {
                    // 越往后走得越慢
                    const increment = Math.max(0.5, (90 - progress) / 20);
                    progress += increment;
                    progressBar.style.width = `${progress}%`;
                }
            }, 100);

            try {
                const llmReportHTML = await fetchCBTReportFromLLM(state.sessionLog, state.chatMode, meta);
                
                // 加载完毕，进度拉满
                clearInterval(progressInterval);
                progressBar.style.width = '100%';
                
                setTimeout(() => {
                    progressContainer.remove();
                    typeWriterHTML(summaryContainer, llmReportHTML, 18).then(() => setupFinalReportTabs(summaryContainer));
                }, 500); // 稍微停顿展示 100% 状态
                
            } catch (error) {
                console.error("LLM CBT 报告生成失败，回退到本地逻辑:", error);
                clearInterval(progressInterval);
                progressContainer.remove();
                renderLocalCBTReport();
            }
        } else {
            // Mock 模式：使用本地逻辑
            progressContainer.remove();
            renderLocalCBTReport();
        }

        function renderLocalCBTReport() {
            const reportHTML = generateCBTReport(state.sessionLog, state.chatMode, meta);
            if (!reportHTML) return;
            typeWriterHTML(summaryContainer, reportHTML, 18).then(() => setupFinalReportTabs(summaryContainer));
        }
    }

    // --- CBT 社交反刍报告生成逻辑 ---

    /**
     * 大模型 API：生成深度的 CBT 社交反刍分析报告
     */
    async function fetchCBTReportFromLLM(logs, chatMode, meta) {
        if (!LLM_CONFIG.useApi || !LLM_CONFIG.apiKey || !LLM_CONFIG.apiUrl) {
            throw new Error("Fallback to mock report");
        }

        const systemPrompt = `
你是独立剧情游戏《社交反刍》的深夜旁白。玩家刚结束一段与导师的对话，站在星空湖面前，想把刚刚反复思考的内容慢慢放下。

【整体目标】
不要做聊天总结、不要做心理测试报告。更像“夜里替玩家整理思绪”的结尾旁白。

【风格】
温柔、安静、有陪伴感。不说教、不鸡汤、不强行安慰。允许不确定性存在。

【硬性要求：必须基于真实数据】
每个 Tab 至少出现 2 个“本局独有”的具体信息：轮次/心情/思考秒数/总停留秒数/结束方式/主题/导师风格/对话里的具体措辞或任务点（可截断，不要长篇复读）。

【输出结构：5 个 Tab】
输出 HTML（只需 <div> 内容，不要 <html>），并严格使用以下结构与 class（用于 UI 的 Tab 切换）：
<div class="cbt-report final-report">
  <h2>...</h2>
  <div class="final-report-meta">...</div>
  <div class="final-report-tabs">
    <button class="final-report-tab-btn active" data-tab="t1">TAB 1｜现在的状态</button>
    <button class="final-report-tab-btn" data-tab="t2">TAB 2｜我在反复想什么</button>
    <button class="final-report-tab-btn" data-tab="t3">TAB 3｜另一种理解</button>
    <button class="final-report-tab-btn" data-tab="t4">TAB 4｜你其实做到了什么</button>
    <button class="final-report-tab-btn" data-tab="t5">TAB 5｜接下来怎么办</button>
  </div>
  <div class="final-report-panels">
    <section class="final-report-panel active" data-tab="t1">...（情绪时间线=每轮心情+思考时间；趋势；主要焦虑点）...</section>
    <section class="final-report-panel" data-tab="t2">...（高频念头；深层担忧；总结共性，不复读原话）...</section>
    <section class="final-report-panel" data-tab="t3">...（事实 vs 解读；积极信号；导师视角；不确定性提醒）...</section>
    <section class="final-report-panel" data-tab="t4">...（你做到了什么；认真/努力/成长的证据；稳定感）...</section>
    <section class="final-report-panel" data-tab="t5">...（轻量建议；grounding；回到现实）...</section>
  </div>
  <p class="cbt-ending">...</p>
</div>
`;

        const userPrompt = `
当前聊天模式：${chatMode === 'custom' ? '自定义话题模式' : (chatMode === 'continue_chat' ? '聊天续写模式' : '预设话题模式')}
对话主题：${meta?.topic || '未记录'}
导师风格：${meta?.mentorStyle || 'neutral'}
总停留时间（秒）：${meta?.totalStaySeconds ?? 0}
对话结束方式：${meta?.conversationEndMethod || 'unknown'}
这是刚刚结束的完整面谈记录（JSON格式）：
${JSON.stringify(logs.map(log => ({
    round: log.roundId,
    mentorText: log.mentorText,
    anxietyRisk: log.anxietyRisk,
    playerReply: log.playerReply,
    playerMood: log.moodSelected,
    thinkTimeSeconds: log.thinkTime,
    ruminationLevel: log.ruminationLevelAtRound
})))}

请根据这份记录，生成 5 个 Tab 的 HTML 报告。
`;

        const payload = {
            model: LLM_CONFIG.model,
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt }
            ]
        };

        const response = await fetch(LLM_CONFIG.apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${LLM_CONFIG.apiKey}`
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(`API 请求失败: ${response.status} - ${errorData}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;
    }

    function generateCBTReport(logs, chatMode, meta) {
        const escapeHTML = (s) =>
            String(s ?? '')
                .replaceAll('&', '&amp;')
                .replaceAll('<', '&lt;')
                .replaceAll('>', '&gt;')
                .replaceAll('"', '&quot;')
                .replaceAll("'", '&#39;');

        const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
        const formatDuration = (sec) => {
            const total = Math.max(0, Math.floor(Number(sec) || 0));
            const m = Math.floor(total / 60);
            const s = total % 60;
            if (m <= 0) return `${s} 秒`;
            return `${m} 分 ${String(s).padStart(2, '0')} 秒`;
        };

        const mentorStyleLabel = (style) => {
            if (style === 'strict') return '严谨高压';
            if (style === 'gentle') return '温和包容';
            return '中性克制';
        };

        const endMethodLabel = (method) => {
            if (method === 'player_requested_end') return '你先提出了收尾';
            if (method === 'mentor_closed') return '对话自然收束';
            if (method === 'left_office') return '你直接离开了办公室';
            return '未记录';
        };

        const mainRounds = logs.filter((l) => !l?.isHistory);
        const roundCount = mainRounds.length;
        const moodCount = mainRounds.filter((l) => !!l?.moodSelected).length;
        const totalThinkSeconds = mainRounds.reduce((acc, l) => acc + (Number(l?.thinkTime) || 0), 0);

        const totalStaySeconds = Number(meta?.totalStaySeconds) || 0;
        const topic = meta?.topic ? String(meta.topic) : '';
        const mentorStyle = meta?.mentorStyle ? String(meta.mentorStyle) : 'neutral';
        const conversationEndMethod = meta?.conversationEndMethod ? String(meta.conversationEndMethod) : '';

        const typeCounts = { '礼貌正常': 0, '过度解释': 0, '焦虑讨好': 0, '回避型': 0, '自定义': 0, '告别': 0 };
        const apologyHits = [];
        const overworkHits = [];

        let maxAnxietyLog = null;
        let maxAnxiety = -1;
        let maxThinkTimeLog = null;
        let maxThinkTime = -1;

        const mergedText = mainRounds
            .map((l) => `${l?.mentorText ?? ''}\n${l?.playerReply ?? ''}`)
            .join('\n');

        const themeKeywords = ['论文', '进度', '组会', '实验', '数据', '综述', '文献', '结果', '周一', '下周', '模板', '请假', '加班', '通宵', '汇报'];
        const themeCounts = themeKeywords
            .map((kw) => ({ kw, c: (mergedText.match(new RegExp(kw, 'g')) || []).length }))
            .filter((x) => x.c > 0)
            .sort((a, b) => b.c - a.c)
            .slice(0, 3);
        const themeLine = themeCounts.length ? themeCounts.map((x) => x.kw).join(' · ') : '';

        for (const log of mainRounds) {
            if ((log?.anxietyRisk ?? 0) > maxAnxiety) {
                maxAnxiety = log.anxietyRisk ?? 0;
                maxAnxietyLog = log;
            }
            if ((log?.thinkTime ?? 0) > maxThinkTime) {
                maxThinkTime = log.thinkTime ?? 0;
                maxThinkTimeLog = log;
            }

            if (log?.playerReply) {
                const match = String(log.playerReply).match(/【(.*?)】/);
                if (match && typeCounts[match[1]] !== undefined) typeCounts[match[1]]++;

                const pr = String(log.playerReply);
                if (/(对不起|抱歉|不好意思|我错了|是我问题)/.test(pr)) apologyHits.push(log);
                if (/(通宵|不睡|加班|住在实验室|熬夜)/.test(pr)) overworkHits.push(log);
            }
        }

        const dominantType = Object.entries(typeCounts)
            .filter(([k]) => k !== '自定义' && k !== '告别')
            .sort((a, b) => b[1] - a[1])[0]?.[0] || '礼貌正常';

        const moodToValue = (m) => {
            const s = String(m || '');
            if (!s) return 0;
            if (s.includes('非常焦虑')) return 5;
            if (s.includes('焦虑')) return 4;
            if (s.includes('紧张')) return 4;
            if (s.includes('委屈')) return 3;
            if (s.includes('难过')) return 3;
            if (s.includes('愤怒')) return 3;
            if (s.includes('麻木')) return 2;
            if (s.includes('平静')) return 1;
            if (s.includes('放松')) return 1;
            return 2;
        };

        const moodSeries = mainRounds
            .map((l, idx) => ({
                idx: idx + 1,
                mood: l?.moodSelected || '',
                moodValue: moodToValue(l?.moodSelected),
                think: Number(l?.thinkTime) || 0,
            }))
            .filter((x) => x.mood || x.think > 0);

        const firstMood = moodSeries.find((x) => x.mood)?.mood || '';
        const lastMood = [...moodSeries].reverse().find((x) => x.mood)?.mood || '';
        const moodTrend =
            firstMood && lastMood
                ? moodToValue(lastMood) > moodToValue(firstMood)
                    ? '后半段更绷紧了一点'
                    : moodToValue(lastMood) < moodToValue(firstMood)
                        ? '后半段稍微松动了一点'
                        : '整体维持在同一条情绪水位'
                : '这局里你很少用“心情”给自己命名';

        const changes = moodSeries.reduce((acc, cur, i) => {
            if (i === 0) return 0;
            const prev = moodSeries[i - 1];
            if (!prev?.mood || !cur?.mood) return acc;
            return acc + (prev.mood !== cur.mood ? 1 : 0);
        }, 0);

        const mainWorry = (() => {
            const hasDeadline = /(周一|下周|之前|赶)/.test(mergedText);
            if (dominantType === '焦虑讨好' || apologyHits.length >= clamp(Math.ceil(roundCount / 3), 1, 4)) {
                if (hasDeadline) return '你像是在反复确认：如果没按时交出结果，会不会被当成“不够认真”。';
                return '你像是在反复确认：导师是不是已经对你失望了。';
            }
            if (dominantType === '过度解释') return '你像是在反复确认：只要没把细节讲清楚，就会被误解为“不努力”。';
            if (dominantType === '回避型') return '你像是在反复确认：一开口，会不会刚好暴露出自己还没准备好的部分。';
            if (themeLine) return `你像是在反复确认：关于「${escapeHTML(themeLine)}」，自己是不是已经落后太多。`;
            return '你像是在反复确认：一句话的分量，会不会把关系推向更糟的方向。';
        })();

        const highFreqThoughts = (() => {
            const items = [];
            if (dominantType === '过度解释') items.push('“要把全部理由讲完，才算没有错。”');
            if (dominantType === '焦虑讨好') items.push('“先把责任揽过来，才不会更糟。”');
            if (dominantType === '回避型') items.push('“先缩回去，至少不会被追问到更深。”');
            if (apologyHits.length) items.push('“是不是我哪里没做好，所以才换来这样的语气。”');
            if (overworkHits.length) items.push('“只要再多挤一点时间，就能把不安压下去。”');
            if (maxThinkTimeLog && maxThinkTime >= 45) items.push(`“如果我选错一句话，会不会立刻被看穿。”（你在某一轮停了 ${maxThinkTime} 秒）`);
            return [...new Set(items)].slice(0, 5);
        })();

        const deeperFears = (() => {
            const fears = [];
            if (dominantType === '焦虑讨好' || apologyHits.length) fears.push('害怕被否定，害怕被贴上“不够好”的标签');
            if (dominantType === '过度解释') fears.push('害怕被误解，害怕自己说得不够“站得住脚”');
            if (dominantType === '回避型') fears.push('害怕被追问，害怕在更亮的灯下露出漏洞');
            if (maxThinkTimeLog && maxThinkTime >= 60) fears.push('害怕一次选择就决定了后果，于是迟迟不敢落笔');
            if (!fears.length) fears.push('害怕这段关系里，自己的位置忽然变得不稳');
            return fears.slice(0, 4);
        })();

        const facts = (() => {
            const factsList = [];
            const pickFrom = [maxAnxietyLog, maxThinkTimeLog].filter(Boolean);
            for (const l of pickFrom) {
                const t = String(l?.mentorText || '').trim();
                if (!t) continue;
                const trimmed = t.length > 48 ? `${t.slice(0, 48)}…` : t;
                factsList.push(`导师确实说了/要求了：${trimmed}`);
            }
            if (!factsList.length && mainRounds[0]?.mentorText) {
                const t = String(mainRounds[0].mentorText);
                factsList.push(`对话里出现过的“事实句子”：${t.length > 48 ? `${t.slice(0, 48)}…` : t}`);
            }
            return [...new Set(factsList)].slice(0, 3);
        })();

        const positiveSignals = (() => {
            const signals = [];
            const hasConcrete = /(把|发给|之前|下周|周一|时间表|列一个|先|再)/.test(mergedText);
            if (hasConcrete) signals.push('对话里出现过“可执行”的指令或时间点：这意味着对方在推进事情，而不只是评判你。');
            if (mentorStyle === 'strict') signals.push('语气很硬，但仍然围绕结果与路径：他在扮演“导师角色”，不等于在否定“你这个人”。');
            if (mentorStyle === 'gentle') signals.push('话里更容易出现照顾节奏的信号：他可能在减少压力，而不是加码。');
            if (roundCount >= 3) signals.push(`你把对话走到了第 ${roundCount} 轮：你没有在第一波压力里就退场。`);
            return signals.slice(0, 3);
        })();

        const mentorView = (() => {
            if (mentorStyle === 'strict') {
                return '如果从导师视角看，他可能在抓“进度与标准差”。这很刺人，但它的目标更像“把项目往前推”，不必然等同于“你不行”。';
            }
            if (mentorStyle === 'gentle') {
                return '如果从导师视角看，他可能更在意“你能不能顺利走完这段路”。温和不代表没有要求，只是他更愿意给你一点缓冲。';
            }
            return '如果从导师视角看，他可能在做一种很典型的“就事论事”：把问题拆成步骤，让你回到可验证的地方。';
        })();

        const uncertaintyReminder =
            dominantType === '过度解释'
                ? '你不需要把所有细节一次讲完，很多误解并不会因为你多说两句就自动消失；但你可以选择一个“最核心的事实”，先落在地上。'
                : '我们很难从一句语气推断对方内心的结论。你能做的是：把“事实”留在事实里，把“想象”暂时放在问号里。';

        const efficacy = (() => {
            const points = [];
            if (moodCount) points.push(`你至少 ${moodCount} 次停下来给自己命名情绪：这不是软弱，是在把自己从漩涡里扶出来。`);
            if (maxThinkTimeLog && maxThinkTime >= 30) points.push(`你在某一轮停了 ${maxThinkTime} 秒才落下选择：那是你在认真权衡，而不是“做不好”。`);
            if (dominantType === '礼貌正常') points.push('在高压句子里，你依然尽量用“可执行”的方式回应：这很稳。');
            if (dominantType === '过度解释') points.push('你努力把事情讲清楚：这说明你在乎连接、在乎被理解。');
            if (dominantType === '焦虑讨好') points.push('你很想把关系修好：这说明你有强烈的责任感，只是它在压力下变得太重。');
            if (dominantType === '回避型') points.push('你会保护自己：在那一刻选择“少说一点”，也是一种自救。');
            return points.slice(0, 4);
        })();

        const nextSteps = (() => {
            const steps = [];
            const hasDeadline = /(周一|下周|之前|赶)/.test(mergedText);
            if (hasDeadline) {
                steps.push('把“下一步”写成一句话：今天只确认一件可交付的东西，以及它的最早发送时间。');
            } else {
                steps.push('把“下一步”缩小到 10 分钟能做完的动作：例如只整理 3 条事实，别急着写解释。');
            }
            if (dominantType === '过度解释') steps.push('如果要发消息：先写事实，再写计划；把“为什么”留到对方追问时再补。');
            if (dominantType === '焦虑讨好') steps.push('如果要发消息：删掉自责句，只保留“我会怎么做”。你不需要用伤害自己来换取认可。');
            if (dominantType === '回避型') steps.push('如果要发消息：只发一个问题或一个确认点，让对话回到可回答的范围。');
            return steps.slice(0, 3);
        })();

        const grounding = (() => {
            const t = totalStaySeconds ? formatDuration(totalStaySeconds) : '';
            const base = t ? `你在这段对话里停留了 ${t}。现在不用再做选择了。` : '现在不用再做选择了。';
            const tail =
                maxThinkTime >= 60
                    ? `你已经在某一句话前站了很久（${maxThinkTime} 秒）。把肩放下来，慢慢呼出一口气，去摸一摸真实的桌面/衣角，确认此刻的重量。`
                    : `把视线从屏幕上收回来：看见 3 个物体、听见 2 种声音、感受到 1 个触点。让身体先回到房间里。`;
            return `${base}${tail}`;
        })();

        const ending = (() => {
            const pool = [
                '今晚先把“必须立刻解决”的冲动，放在湖面外一会儿。',
                '你已经在同一条思路里走了很远，现在可以允许自己回头。',
                '如果要留下一句话，就留给明天的自己：先把事实放好，再决定要不要解释。',
                '你并不是要马上变得不焦虑；你只是可以先不继续喂养它。',
            ];
            if (themeLine) pool.unshift(`关于「${escapeHTML(themeLine)}」，你可以把它拆成更小的一步，明天再继续。`);
            return pool[Math.floor(Math.random() * pool.length)];
        })();

        const timelineHTML = (() => {
            if (!moodSeries.length) return `<div class="final-report-timeline-empty">这一局里，你很少用“心情”来标记自己；但思考时间依然留下了波纹。</div>`;
            const rows = moodSeries
                .map((x) => {
                    const intensity = clamp(x.moodValue, 0, 5);
                    const bars = '▁▂▃▄▅'.slice(0, intensity) || '·';
                    const moodText = x.mood ? escapeHTML(x.mood) : '未选择';
                    const thinkText = x.think ? `${x.think} 秒` : '—';
                    return `<div class="final-report-timeline-row">
                        <div class="final-report-timeline-round">第 ${x.idx} 轮</div>
                        <div class="final-report-timeline-mood">${moodText}</div>
                        <div class="final-report-timeline-think">${thinkText}</div>
                        <div class="final-report-timeline-bars" aria-hidden="true">${bars}</div>
                    </div>`;
                })
                .join('');
            return `<div class="final-report-timeline">${rows}</div>`;
        })();

        const metaLineParts = [];
        if (topic) metaLineParts.push(`主题：${escapeHTML(topic)}`);
        metaLineParts.push(`导师：${escapeHTML(mentorStyleLabel(mentorStyle))}`);
        if (totalStaySeconds) metaLineParts.push(`总停留：${escapeHTML(formatDuration(totalStaySeconds))}`);
        if (totalThinkSeconds) metaLineParts.push(`思考合计：${escapeHTML(formatDuration(totalThinkSeconds))}`);
        if (conversationEndMethod) metaLineParts.push(`结束：${escapeHTML(endMethodLabel(conversationEndMethod))}`);
        const metaLine = metaLineParts.join(' · ');

        const listHTML = (items) => `<ul class="final-report-list">${items.map((t) => `<li>${escapeHTML(t)}</li>`).join('')}</ul>`;

        return `<div class="cbt-report final-report">
            <h2>🌙 今晚的思绪整理</h2>
            <div class="final-report-meta">${metaLine || '这一局的回声，已经够具体了。'}</div>
            <div class="final-report-tabs">
                <button type="button" class="final-report-tab-btn active" data-tab="t1">TAB 1｜现在的状态</button>
                <button type="button" class="final-report-tab-btn" data-tab="t2">TAB 2｜我在反复想什么</button>
                <button type="button" class="final-report-tab-btn" data-tab="t3">TAB 3｜另一种理解</button>
                <button type="button" class="final-report-tab-btn" data-tab="t4">TAB 4｜你其实做到了什么</button>
                <button type="button" class="final-report-tab-btn" data-tab="t5">TAB 5｜接下来怎么办</button>
            </div>
            <div class="final-report-panels">
                <section class="final-report-panel active" data-tab="t1">
                    <div class="cbt-section">
                        <h3>情绪时间线</h3>
                        ${timelineHTML}
                    </div>
                    <div class="cbt-section">
                        <h3>总体趋势</h3>
                        <p>${escapeHTML(moodTrend)}${moodSeries.length ? `（情绪切换 ${changes} 次）` : ''}。</p>
                    </div>
                    <div class="cbt-section">
                        <h3>你主要在焦虑什么</h3>
                        <p>${escapeHTML(mainWorry)}</p>
                    </div>
                </section>

                <section class="final-report-panel" data-tab="t2">
                    <div class="cbt-section">
                        <h3>高频念头</h3>
                        ${highFreqThoughts.length ? listHTML(highFreqThoughts) : `<p>这一局里，你的念头更像是“散成雾”，而不是固定句子。</p>`}
                    </div>
                    <div class="cbt-section">
                        <h3>更深一层的担忧</h3>
                        ${listHTML(deeperFears)}
                    </div>
                </section>

                <section class="final-report-panel" data-tab="t3">
                    <div class="cbt-section">
                        <h3>事实 vs 解读</h3>
                        ${facts.length ? listHTML(facts) : `<p>这一局里，“事实”更像零散的碎片；它们依然值得被单独放好。</p>`}
                        <p class="final-report-subtle">${escapeHTML(uncertaintyReminder)}</p>
                    </div>
                    <div class="cbt-section">
                        <h3>被忽略的积极信号</h3>
                        ${positiveSignals.length ? listHTML(positiveSignals) : `<p>积极信号不一定会很亮，但它们通常藏在“具体的下一步”里。</p>`}
                    </div>
                    <div class="cbt-section">
                        <h3>导师视角</h3>
                        <p>${escapeHTML(mentorView)}</p>
                    </div>
                </section>

                <section class="final-report-panel" data-tab="t4">
                    <div class="cbt-section">
                        <h3>你其实做到了什么</h3>
                        ${efficacy.length ? listHTML(efficacy) : `<p>你把自己带到了这里，本身就已经是一个动作。</p>`}
                    </div>
                    <div class="cbt-section">
                        <h3>稳定感</h3>
                        <p>在这局里，你没有把所有压力都“吞下去”。你愿意停下来看一眼自己的心情，也愿意继续把对话走完。对话结束了，你的身体可以开始慢一点。</p>
                    </div>
                </section>

                <section class="final-report-panel" data-tab="t5">
                    <div class="cbt-section">
                        <h3>轻量建议</h3>
                        ${nextSteps.length ? listHTML(nextSteps) : `<p>今晚先不做任何“补救”。把明天要做的一件小事写下来就够了。</p>`}
                    </div>
                    <div class="cbt-section">
                        <h3>Grounding</h3>
                        <p>${escapeHTML(grounding)}</p>
                    </div>
                </section>
            </div>
            <p class="cbt-ending">“${escapeHTML(ending)}”</p>
        </div>`;
    }

    function buildFinalReportMeta() {
        const totalStaySeconds = state.sessionStartedAt && state.sessionEndedAt ? Math.max(0, Math.round((state.sessionEndedAt - state.sessionStartedAt) / 1000)) : 0;
        return {
            topic: state.currentTopic,
            mentorStyle: state.mentorStyle,
            totalStaySeconds,
            conversationEndMethod: state.conversationEndMethod
        };
    }

    function setupFinalReportTabs(root) {
        if (!root || root.__finalReportTabsBound) return;
        root.__finalReportTabsBound = true;
        root.addEventListener('click', (e) => {
            const btn = e.target && e.target.closest ? e.target.closest('.final-report-tab-btn') : null;
            if (!btn) return;
            const tab = btn.getAttribute('data-tab');
            if (!tab) return;
            const wrap = btn.closest('.final-report');
            if (!wrap) return;
            const buttons = wrap.querySelectorAll('.final-report-tab-btn');
            buttons.forEach((b) => b.classList.toggle('active', b === btn));
            const panels = wrap.querySelectorAll('.final-report-panel');
            panels.forEach((p) => p.classList.toggle('active', p.getAttribute('data-tab') === tab));
        });
    }

    // 8. 重新开始按钮 (星空湖面情绪按钮)
    const restartBtnContainer = document.getElementById('restart-btn-container');
    if (restartBtn && restartBtnContainer) {
        restartBtn.addEventListener('click', () => {
            // 触发深层下潜/消散动画
            restartBtnContainer.classList.add('diving');
            endScreen.classList.add('start-screen-transitioning');
            
            setTimeout(() => {
                sessionStorage.setItem('restarting', 'true');
                window.location.reload();
            }, 2000); // 延长一点以配合下潜动画
        });
    }
    
    // 9. 查看报告按钮 (星空湖面情绪按钮)
    const viewReportBtn = document.getElementById('view-report-btn');
    const viewReportContainer = document.getElementById('view-report-container');
    const reportWrapper = document.getElementById('report-wrapper');
    
    if (viewReportBtn && reportWrapper && viewReportContainer) {
        viewReportBtn.addEventListener('click', () => {
            // 触发深层下潜/消散动画
            viewReportContainer.classList.add('diving');
            
            setTimeout(() => {
                viewReportContainer.classList.add('hidden');
                reportWrapper.classList.remove('hidden');
                // 强制重绘以触发 fade-in
                void reportWrapper.offsetWidth;
            }, 2000); // 等待下潜动画完成
        });
    }
});
