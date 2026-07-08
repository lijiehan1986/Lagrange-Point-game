"use strict";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const threeCanvas = document.getElementById("threeScene");
const hud = document.getElementById("hud");
const uiLayer = document.getElementById("uiLayer");
const actionBar = document.getElementById("actionBar");
const modalBackdrop = document.getElementById("modalBackdrop");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const modalActions = document.getElementById("modalActions");
const orientationButton = document.getElementById("orientationButton");
const orientationHint = document.getElementById("orientationHint");
const homeIntroVideoShell = document.getElementById("homeIntroVideoShell");
const homeIntroVideo = document.getElementById("homeIntroVideo");
const homeIntroVideoCaption = document.getElementById("homeIntroVideoCaption");
const homeIntroVideoPlay = document.getElementById("homeIntroVideoPlay");
const homeIntroVideoSkip = document.getElementById("homeIntroVideoSkip");

const STORAGE_KEY = "yuandan-lagrange-child-mode-v1";
const HOME_INTRO_VIDEO_SRC = "yuandan-lagrange-short/renders/homepage-intro.mp4";
const INTRO_DURATION = 14800;
const NUSEP_URL = "https://nusep.phys.tsinghua.edu.cn/simulation/665913e11dcd43f28b43b6d58a39bb69/index.html?type=0&simulationId=1703668767530258434";
const NIST_LIGHT_SPEED_URL = "https://www.nist.gov/si-redefinition/meet-constants";
const NASA_GRAVITY_ASSIST_URL = "https://science.nasa.gov/mission/cassini/gravity-assists/";
const NASA_SPACE_FLIGHT_URL = "https://science.nasa.gov/learn/basics-of-space-flight/";
const CHENCHEN_OPENING_LINE = "我们需要用不同的方式为人类的家园出一份力。";
const QUIZ_PASS_COUNT = 6;
const POINTS = {
  sun: { x: 0.18, y: 0.48 },
  earth: { x: 0.72, y: 0.52 },
  l1: { x: 0.62, y: 0.52 },
  l2: { x: 0.84, y: 0.52 },
  l3: { x: 0.07, y: 0.48 },
  l4: { x: 0.45, y: 0.18 },
  l5: { x: 0.45, y: 0.82 },
};
const L4_STATION_POINT = { x: 0.44, y: 0.23 };
const L4_STATION_DOCK_OFFSET_PX = 136;
const GRAVITY_POINT_LABELS = ["L1", "L2", "L3", "L4", "L5"];
const LAGRANGE_POINT_INFO = {
  L1: {
    title: "L1：太阳和地球之间",
    position: "在太阳和地球连线中间，离地球约 150 万公里。",
    child: "从这里能更早看到太阳风和耀斑，像地球前方的太阳天气哨兵。",
  },
  L2: {
    title: "L2：地球背向太阳的一侧",
    position: "在地球外侧，太阳、地球、L2 大致排成一直线。",
    child: "望远镜待在这里更容易遮住太阳热量，詹姆斯·韦伯太空望远镜就在日地 L2 附近工作。",
  },
  L3: {
    title: "L3：太阳背后的对跖点",
    position: "在太阳另一侧，和地球隔着太阳。",
    child: "数学上有这个点，但太阳会挡住通信，真实任务很难在那里长期工作。",
  },
  L4: {
    title: "L4：地球轨道前方 60°",
    position: "和太阳、地球组成一个等边三角形，位于地球公转方向前方。",
    child: "这里比较稳定，像太空里的停车位，可以聚集特洛伊小行星和尘埃。",
  },
  L5: {
    title: "L5：地球轨道后方 60°",
    position: "和 L4 对称，也和太阳、地球组成等边三角形。",
    child: "L5 也很稳定，适合从侧面观察太阳，帮助提前预警空间天气。",
  },
};

const METEOR_MATERIALS = [
  { symbol: "Zn", name: "锌", color: "#64c8ff", glow: "蓝光", atomicNumber: 30, protons: 30 },
  { symbol: "Cu", name: "铜", color: "#6dff96", glow: "绿光", atomicNumber: 29, protons: 29 },
  { symbol: "Mg", name: "镁", color: "#fff3d0", glow: "白光", atomicNumber: 12, protons: 12 },
  { symbol: "Al", name: "铝", color: "#ff8b7c", glow: "红白闪光", atomicNumber: 13, protons: 13 },
];
const METEOR_ANIMATION_DURATION = 15500;
const METEOR_FINAL_HOLD_DURATION = 5000;
const METEOR_CELEBRATION_DURATION = METEOR_ANIMATION_DURATION + METEOR_FINAL_HOLD_DURATION;
const L2_ROUTE_INFO = {
  direct: {
    color: "#ff6b7a",
    name: "红线",
    title: "沿直线飞行",
    desc: "沿太阳-地球连接取直线飞行；这里只比较直线距离，假设地球可穿越。",
    time: "42 小时",
  },
  earth: {
    color: "#7db7ff",
    name: "蓝线",
    title: "靠近地球甩出去",
    desc: "先顺势靠近地球，借地球引力改变速度和方向，再飞向 L2。",
    time: "31 小时",
  },
  moon: {
    color: "#82e57c",
    name: "绿线",
    title: "绕月球侧外摆",
    desc: "先绕到外侧再修正方向，路线更绕，抵达时间会变长。",
    time: "49 小时",
  },
};

const LAUNCH_STAGES = [
  {
    start: 0,
    end: 0.18,
    label: "流程：系统检查",
    title: "倒计时与点火准备",
    body: "先确认燃料、导航和通信都正常。真正的火箭不会一上来就乱飞，要按发射程序一步一步来。",
  },
  {
    start: 0.18,
    end: 0.38,
    label: "流程：垂直爬升",
    title: "先冲出浓厚大气",
    body: "刚离开发射台时，火箭几乎垂直向上，快速穿过低空较厚的大气层。",
  },
  {
    start: 0.38,
    end: 0.58,
    label: "流程：程序转弯",
    title: "慢慢转向横着飞",
    body: "飞到更高处后，火箭开始朝侧面转弯。入轨最需要的是横向速度，不是一直直上直下。",
  },
  {
    start: 0.58,
    end: 0.78,
    label: "流程：近地入轨",
    title: "进入近地停泊轨道",
    body: "元旦号先绕地球滑行，检查轨道和速度。像先进入太空中的起跑线。",
  },
  {
    start: 0.78,
    end: 1.01,
    label: "流程：转移飞行",
    title: "再飞向拉格朗日任务区",
    body: "确认入轨后，再点火改变轨道，沿转移轨道飞向太阳和地球之间的任务区域。",
  },
];

const LAUNCH_FLOW = [
  {
    id: "ready",
    progress: 0,
    duration: 1000,
    button: "宸宸和元旦一起进舱",
    principle: "发射不是从点火开始的。先让乘员安全进入驾驶舱，才能开始后面的检查和倒计时。",
    stage: {
      label: "流程：准备出发",
      title: "发射场准备出发",
      body: "宸宸和小狗元旦站在发射场旁，元旦号飞船还没有起飞。第一步是一起走进驾驶舱。",
    },
  },
  {
    id: "board",
    progress: 0.12,
    duration: 3600,
    button: "完成地面检查",
    principle: "发射前必须先让乘员就位。真实任务里，进舱、系好安全带、检查舱门和通信，比点火更早发生。",
    stage: {
      label: "流程：进舱就位",
      title: "宸宸和元旦进入驾驶舱",
      body: "宸宸和小狗元旦走上发射平台，进入元旦号驾驶舱。飞船仍然固定在发射台上。",
    },
  },
  {
    id: "check",
    progress: 0.145,
    duration: 3600,
    button: "倒计时 3、2、1",
    principle: "地面检查会确认燃料、导航、通信和姿态控制。只有所有系统正常，火箭才允许进入倒计时。",
    stage: LAUNCH_STAGES[0],
  },
  {
    id: "countdown",
    progress: 0.17,
    duration: 3200,
    button: "点火垂直爬升",
    principle: "倒计时不是装饰，它把发动机预冷、点火电路、姿态锁定等动作排成固定顺序，避免手忙脚乱。",
    stage: {
      label: "流程：点火倒计时",
      title: "进入点火倒计时",
      body: "检查完成后，发射控制中心开始倒计时。此时飞船还没有离开发射台。",
    },
  },
  {
    id: "climb",
    progress: 0.36,
    duration: 5200,
    button: "执行程序转弯",
    principle: "刚起飞时大气最厚，火箭先尽快向上爬升，离开发射塔和低空稠密空气。",
    stage: LAUNCH_STAGES[1],
  },
  {
    id: "turn",
    progress: 0.56,
    duration: 5600,
    button: "进入近地停泊轨道",
    principle: "火箭不会一直直直往上飞。它会慢慢倾斜，把速度变成横向速度，这样才能绕地球进入轨道。",
    stage: LAUNCH_STAGES[2],
  },
  {
    id: "orbit",
    progress: 0.76,
    duration: 5200,
    button: "进入转移轨道",
    principle: "进入近地轨道后，飞船不是掉下来，而是一直向前飞，地球表面也在它下面弯走，所以形成绕地飞行。",
    stage: LAUNCH_STAGES[3],
  },
  {
    id: "transfer",
    progress: 1,
    duration: 5600,
    button: "进入太空任务区",
    principle: "确认入轨后，再用一次转移点火改变轨道，沿弧线飞向日地拉格朗日点任务区。",
    stage: LAUNCH_STAGES[4],
  },
];

const LAUNCH_FLOW_LABELS = ["准备", "进舱", "检查", "倒计时", "点火", "转弯", "入轨", "转移"];

const NOTES = {
  launch: {
    title: "飞船怎样从地球飞到太空？",
    body: "火箭通常先垂直爬升，穿过低空浓厚大气；随后进行程序转弯，也叫重力转弯，逐渐获得横向速度；进入近地停泊轨道后，再点火进入转移轨道，飞向更远的任务区。一直直直往上飞并不能稳定绕地球运行。",
  },
  lagrange: {
    title: "什么是拉格朗日点？",
    body: "在太阳、地球和探测器组成的三体系统里，有些位置的引力和运动刚好配合，探测器能用很少燃料保持相对位置。这些位置叫拉格朗日点。",
  },
  l1: {
    title: "L1 点记录",
    body: "日地 L1 点到地球约 150 万公里。把这个距离和光速结合起来，就能估算信号从 L1 传回地球需要多久。L1 很适合监测太阳活动，帮助地球提前做预警准备。",
  },
  light: {
    title: "光速小子",
    body: "真空中的光速约为每秒 299,792 公里，儿童版可以记作每秒约 30 万公里。光在宇宙真空中近似直线传播，进入水或玻璃会因为速度改变而折射；费马原理说光会走用时最短的路径。现代物理还发现光既表现出波的性质，也表现出粒子的性质。",
  },
  flare: {
    title: "太阳耀斑",
    body: "太阳耀斑是太阳活动区磁场快速变化并释放能量造成的爆发现象，会产生强烈的 X 射线、紫外线和高能粒子；有些事件还会伴随日冕物质抛射。强辐射以光速传播，高能粒子和等离子体通常更慢，可能影响卫星、航天员安全、电网和极光。",
  },
  slingshot: {
    title: "引力弹弓",
    body: "航天器靠近行星时，可以借用行星引力改变速度和方向。借力星球引力，顺势加速变轨，省油又省力，太空远行必备！",
  },
  l2: {
    title: "L2 与韦伯望远镜",
    body: "日地 L2 点位于地球背向太阳的一侧，环境稳定，适合深空望远镜长期观测。詹姆斯·韦伯太空望远镜就在这里工作。",
  },
  l3: {
    title: "L3 点观察报告",
    body: "L3 点在太阳背后。太阳会挡住地球和 L3 之间的通信信号，所以真实航天任务不会轻易把航天器派到那里。",
  },
  l4l5: {
    title: "L4 的真实邻居",
    body: "日地 L4 附近已经确认过地球特洛伊小行星，例如 2010 TK7 和 2020 XL5。它们不是固定钉在一个点上，而是在 L4 附近做蝌蚪状漂移。深空加油站是未来设想，本游戏参考真实空间站的桁架、太阳翼、散热器、对接口和补给舱结构来做工程装配。",
  },
  l5: {
    title: "L5 与羲和二号",
    body: "日地 L5 与太阳、地球构成等边三角形，尾随地球绕太阳运行。航天器在这里只需要少量轨道修正就能长期驻留。羲和二号计划前往 L5，从地球后侧约 60° 的视角观测太阳。公开资料显示它将配置 SMT、LECI、IMPACH、HEART、PINS 等载荷；目前还没有在轨真实照片，所以游戏使用公开载荷配置示意模型。",
  },
  nusep: {
    title: "NuSEP 三体问题仿真",
    body: "本游戏的拉格朗日点教学受到 NuSEP《三体问题仿真》实验中关于三体运动和拉格朗日点知识介绍的启发。游戏把这些概念改写成儿童可以操作、观察和判断的任务。",
  },
};

const SCIENCE_BADGES = {
  launch: { icon: "🚀", name: "发射流程员", title: "飞船怎样从地球飞到太空？" },
  lagrange: { icon: "⚖", name: "三体平衡观察员", title: "什么是拉格朗日点？" },
  l1: { icon: "📏", name: "L1测距员", title: "L1 点记录" },
  light: { icon: "⚡", name: "光速小子", title: "光与光速" },
  flare: { icon: "☀", name: "太阳预警员", title: "太阳耀斑" },
  slingshot: { icon: "🛰", name: "太空飞行专家", title: "引力弹弓" },
  l2: { icon: "📷", name: "太空摄影师", title: "L2 与韦伯望远镜" },
  l3: { icon: "❓", name: "勇敢的探险家", title: "L3 点观察报告" },
  l4l5: { icon: "🔧", name: "深空工程师", title: "L4 的真实邻居" },
  l5: { icon: "🧭", name: "太阳侦探", title: "L5 与羲和二号" },
  nusep: { icon: "🎓", name: "仿真实验推荐官", title: "NuSEP 三体问题仿真" },
};

const FLARE_IMPACT_EVENTS = [
  {
    t: "0 秒",
    title: "活动区蓄能",
    desc: "太阳黑子附近磁场被拉扯，像橡皮筋一样储存能量。",
  },
  {
    t: "爆发瞬间",
    title: "能量释放",
    desc: "活动区磁场结构突然改变，能量变成热、光和粒子加速。",
  },
  {
    t: "数分钟后",
    title: "X 射线/紫外线到达",
    desc: "强辐射以光速传播，可能造成向阳面短波无线电中断。",
  },
  {
    t: "几十分钟-数小时",
    title: "高能粒子增强",
    desc: "带电粒子沿磁场传播，会威胁卫星电子设备和太空中的航天员。",
  },
  {
    t: "1-3 天",
    title: "CME 可能抵达",
    desc: "如果伴随日冕物质抛射，等离子体云可能引发地磁暴和更强极光。",
  },
];

const L4_ASTEROIDS = [
  {
    id: "tk7",
    type: "2010 TK7",
    label: "TK7",
    category: "地球特洛伊小行星",
    color: "#9b8f78",
    x: 0.41,
    y: 0.23,
    radius: 20,
    component: "2010 年由 WISE/NEOWISE 发现，直径约 300 米，在日地 L4 附近做蝌蚪状漂移。",
    symbol: "轨道观测",
    slot: "tadpole",
    quizKind: "orbit",
    prompt: "根据轨道观测，2010 TK7 属于哪一类天体？",
    choices: [
      ["tadpole", "地球特洛伊小行星"],
      ["random-orbit", "普通主带小行星"],
      ["l3", "太阳背后的 L3 探测器"],
    ],
  },
  {
    id: "xl5",
    type: "2020 XL5",
    label: "XL5",
    category: "地球特洛伊小行星",
    color: "#7b5f50",
    x: 0.52,
    y: 0.2,
    radius: 24,
    component: "后续观测确认它在日地 L4 附近运动，直径约 1.2 公里，动力学计算显示会稳定停留约 4000 年。颜色接近 C-complex 小行星。",
    symbol: "C",
    protons: 6,
    slot: "C6-nonmetal",
    quizKind: "element",
    prompt: "已知元素符号 C，质子数 6。它是第几号元素，属于什么类型？",
    choices: [
      ["C6-nonmetal", "碳：非金属；碳质小行星和生命有机物的重要组成"],
      ["Si14-metalloid", "硅：类金属；常见于硅酸盐岩石，也用于电子材料"],
      ["Fe26-metal", "铁：金属；常见于金属型天体，可用于坚固结构材料"],
    ],
  },
  {
    id: "dust",
    type: "L4 稀疏空间尘埃",
    label: "dust",
    category: "微米级尘埃",
    color: "#d7c68c",
    x: 0.36,
    y: 0.29,
    radius: 18,
    component: "这里不是一团明亮云，而是非常稀疏、很暗的微粒背景；需要用尘埃计数器和光谱仪统计。",
    symbol: "Si",
    protons: 14,
    slot: "Si14-metalloid",
    quizKind: "element",
    prompt: "已知元素符号 Si，质子数 14。它是第几号元素，属于什么类型？",
    choices: [
      ["C6-nonmetal", "碳：非金属；碳质小行星和生命有机物的重要组成"],
      ["Si14-metalloid", "硅：类金属；常见于硅酸盐岩石，也用于电子材料"],
      ["Fe26-metal", "铁：金属；常见于金属型天体，可用于坚固结构材料"],
    ],
  },
];

const STATION_MODULES = [
  {
    id: "truss",
    name: "中心桁架 / 龙骨",
    purpose: "参考国际空间站桁架结构，先搭承力骨架，给太阳翼、散热器和补给舱留安装点。",
    cost: { minerals: 5, parts: 1 },
  },
  {
    id: "core",
    name: "HALO 式核心舱",
    purpose: "放置计算机、通信、热控和维修工具，作为加油站的控制中心。",
    cost: { minerals: 6, parts: 1 },
  },
  {
    id: "power",
    name: "PPE 电推进与太阳翼",
    purpose: "参考 Gateway 的 PPE：展开大面积太阳翼，给电推进、泵和通信系统供电。",
    cost: { minerals: 3, parts: 1 },
  },
  {
    id: "radiator",
    name: "散热器与姿态控制",
    purpose: "像真实空间站一样把废热排出去，并用小推力器保持姿态稳定。",
    cost: { minerals: 4, parts: 1 },
  },
  {
    id: "depot",
    name: "ESPRIT 式补给舱",
    purpose: "参考 Gateway 的补给/加注模块，布置氙气、推进剂和备件储存舱。",
    cost: { minerals: 6, parts: 1 },
  },
  {
    id: "dock",
    name: "国际对接口与机械臂",
    purpose: "安装对接口、对接灯和机械臂，让元旦号能够低速靠泊并锁定。",
    cost: { minerals: 4, parts: 1 },
  },
  {
    id: "lines",
    name: "加注管线压力测试",
    purpose: "连接燃料管线，做压力保持、泄漏检测和安全阀测试。",
    cost: { minerals: 2, parts: 1 },
  },
  {
    id: "refuel",
    name: "元旦号燃料补给",
    purpose: "元旦号靠泊、锁紧、接管线，完成一次受控燃料补给。",
    cost: {},
    rewardFuel: 120,
  },
];

const L5_MINERALS = [
  {
    id: "ilmenite",
    name: "钛铁矿",
    element: "Ti",
    other: "Fe",
    use: "制造坚固飞船外壳",
    x: 0.35,
    y: 0.32,
  },
  {
    id: "rare",
    name: "稀土矿物",
    element: "Nd",
    other: "Pr",
    use: "电子设备",
    x: 0.58,
    y: 0.44,
  },
  {
    id: "platinum",
    name: "铂金矿石",
    element: "Pt",
    other: "",
    use: "催化、贵重",
    x: 0.48,
    y: 0.72,
  },
];

const L5_TRANSFER_OPTIONS = [
  {
    id: "hard-push",
    title: "方案甲：高推力快速转移",
    desc: "用更多发动机推力压缩飞行时间。",
    days: 420,
    fuel: 180,
    result: "到得快，但燃料远远超出预算。真实深空任务不能靠硬推一路冲。",
  },
  {
    id: "drift",
    title: "方案乙：低推力漂移转移",
    desc: "尽量少点火，等待轨道慢慢接近目标区。",
    days: 960,
    fuel: 18,
    result: "燃料省了，但错过 L5 会合窗口，超过 800 天目标。",
  },
  {
    id: "slingshot",
    title: "方案丙：借力转移 + 分段修正",
    desc: "先利用轨道运动改变能量，再用少量修正对准窗口。",
    days: 800,
    fuel: 26,
    result: "方案成立：少燃料、按窗口到达，并能进入 L5 附近稳定驻留轨道。",
  },
];

const L5_CORRECTIONS = [
  {
    id: "slingshot",
    day: 80,
    fuel: 8,
    name: "地球引力弹弓",
    purpose: "借地球引力改变速度方向，不靠发动机硬推。",
  },
  {
    id: "trim-1",
    day: 260,
    fuel: 5,
    name: "第 260 天微调",
    purpose: "轻轻修正轨道面，让飞船继续朝 L5 三角点漂移。",
  },
  {
    id: "resonance",
    day: 540,
    fuel: 6,
    name: "轨道共振校准",
    purpose: "让飞船和地球绕太阳的节奏逐渐同步。",
  },
  {
    id: "arrival",
    day: 800,
    fuel: 7,
    name: "L5 驻留捕获",
    purpose: "最后轻轻刹车，进入少燃料维持的稳定区域。",
  },
];

const XIHE_STEPS = [
  {
    id: "deploy",
    title: "部署服务舱与超稳指向平台",
    desc: "羲和二号还没有在轨实拍图；这里按公开载荷配置画成工程示意模型。",
  },
  {
    id: "photo",
    title: "LECI / IMPACH 侧视成像",
    desc: "从地球后侧约 60° 看太阳，拍到几天后会转向地球的活动区和日冕结构。",
  },
  {
    id: "magnet",
    title: "SMT + PINS 磁场/太阳风测量",
    desc: "用光谱磁场望远镜和原位探测器，把黑子磁场和太阳风粒子数据合起来。",
  },
  {
    id: "heart",
    title: "HEART 高能太阳望远镜确认",
    desc: "检查高能辐射和粒子增强，判断活动区是否可能发展成耀斑或 CME。",
  },
  {
    id: "predict",
    title: "判断空间天气风险",
    desc: "把黑子图像和磁场数据合起来，做出预报。",
  },
  {
    id: "warning",
    title: "向地球发送预警",
    desc: "给电网、卫星和航天员争取 4-5 天准备时间。",
  },
];

const QUIZ_QUESTIONS = [
  {
    topic: "lagrange-definition",
    q: "拉格朗日点说的是什么？",
    answers: ["太阳、地球和飞行器的引力平衡区域", "太阳和地球之间唯一一个固定点", "飞船关闭发动机后的任意停泊轨道"],
    correct: 0,
    explain: "在日地系统里，拉格朗日点是太阳、地球和飞行器相互作用后，飞行器能比较省燃料保持相对位置的区域。",
  },
  {
    topic: "l1-use",
    q: "L1 点最适合做什么？",
    answers: ["观测太阳风", "长期背阳观测深空", "给地球同步卫星补给"],
    correct: 0,
    explain: "L1 在太阳和地球之间，能提前预警太阳活动。",
  },
  {
    topic: "l2-webb",
    q: "L2 点有什么著名的望远镜？",
    answers: ["SOHO 太阳探测器", "詹姆斯·韦伯", "哈勃空间望远镜"],
    correct: 1,
    explain: "詹姆斯·韦伯太空望远镜就在日地 L2 点工作。",
  },
  {
    topic: "l3-communication",
    q: "为什么人类目前不去 L3 点？",
    answers: ["那里没有太阳引力", "太阳阻挡通信信号", "L3 比 L4/L5 更稳定所以不用去"],
    correct: 1,
    explain: "L3 被太阳挡住，信号无法传回地球。",
  },
  {
    topic: "l4-l5-geometry",
    q: "L4 和 L5 点与太阳、地球构成什么形状？",
    answers: ["直角三角形", "等边三角形", "太阳-地球连线上的一段直线"],
    correct: 1,
    explain: "它们正好组成两个等边三角形。",
  },
  {
    topic: "l4-l5-stability",
    q: "哪个拉格朗日点最稳定，且有小行星聚集？",
    answers: ["L1 和 L2", "L3", "L4 和 L5"],
    correct: 2,
    explain: "L4/L5 像引力陷阱，可以留住小天体。",
  },
  {
    topic: "l1-light-time",
    q: "光从日地 L1 到地球大约需要多久？",
    answers: ["约 5 秒", "约 5 分钟", "约 50 秒"],
    correct: 0,
    explain: "L1 到地球约 150 万公里，光速约每秒 30 万公里，所以约 5 秒。",
  },
  {
    topic: "slingshot",
    q: "引力弹弓主要借用了什么？",
    answers: ["行星引力改变飞行速度和方向", "把发动机一直开到最大", "只选择直线最短路"],
    correct: 0,
    explain: "航天器靠近行星时可以借引力改变轨道，节省燃料。",
  },
  {
    topic: "l2-stability",
    q: "为什么 L2 适合韦伯望远镜长期观测？",
    answers: ["环境稳定，方便持续背向太阳观测深空", "靠近地球方便维修，不需要遮阳", "太阳会被地球完全挡住，完全没有热量"],
    correct: 0,
    explain: "L2 位于地球背阳侧，望远镜能保持稳定姿态和低温观测环境。",
  },
  {
    topic: "tk7-orbit",
    q: "2010 TK7 在 L4 附近做什么样的运动？",
    answers: ["蝌蚪状漂移轨道", "绕地球做近地圆轨道", "固定不动在 L4 的一个点上"],
    correct: 0,
    explain: "2010 TK7 是地球特洛伊小行星，在日地 L4 附近做蝌蚪状漂移。",
  },
  {
    topic: "l5-side-view",
    q: "L5 为什么适合羲和二号做太阳侦探？",
    answers: ["能从地球后侧约 60° 观察太阳活动区", "能从地球前方 90° 只观察夜晚地球", "能直接停在地球云层里"],
    correct: 0,
    explain: "L5 尾随地球约 60°，能提前看到将转向地球的太阳活动区。",
  },
  {
    topic: "xihe-warning",
    q: "羲和二号在 L5 的预警目标是什么？",
    answers: ["提前发现耀斑和日冕物质抛射", "提前预测近地小行星撞击", "测量地球大气污染"],
    correct: 0,
    explain: "L5 侧视角可以帮助空间天气预警，保护卫星、电网和航天员。",
  },
  {
    topic: "l5-transfer",
    q: "从地球去 L5 的挑战为什么不能只靠硬推？",
    answers: ["燃料有限，需要轨道设计和小修正", "800 天内必须全程最大推力", "只要瞄准 L5 直线飞去"],
    correct: 0,
    explain: "深空任务要节省燃料，常用引力弹弓和少量轨道修正。",
  },
  {
    topic: "flare-cause",
    q: "太阳耀斑常和什么原因有关？",
    answers: ["太阳活动区磁场重联", "太阳黑子被地球影子遮住", "地球磁场把太阳点燃"],
    correct: 0,
    explain: "耀斑常来自太阳活动区磁场突然重联，磁能快速释放成光、热和高能粒子。",
  },
  {
    topic: "flare-impact",
    q: "强太阳活动可能影响地球的什么系统？",
    answers: ["卫星通信、电网和航天员安全", "只影响地面天气预报", "只让夜空颜色变亮"],
    correct: 0,
    explain: "强耀斑和日冕物质抛射会影响空间天气，可能干扰通信、导航、电网和航天任务。",
  },
  {
    topic: "webb-infrared",
    q: "韦伯望远镜为什么常用红外光看宇宙？",
    answers: ["红外光能帮助看穿部分尘埃并观察遥远天体", "红外光能把星星推开到镜头外", "红外光比可见光更适合在海水中传播"],
    correct: 0,
    explain: "红外观测能穿过部分尘埃，也适合观察遥远而变红的宇宙目标。",
  },
  {
    topic: "xl5-size",
    q: "2020 XL5 是什么类型的天体？",
    answers: ["地球特洛伊小行星", "木星特洛伊小行星群的主星", "人造太阳观测空间站"],
    correct: 0,
    explain: "2020 XL5 是已确认的地球特洛伊小行星之一，曾在日地 L4 附近稳定漂移。",
  },
  {
    topic: "l4-dust",
    q: "L4 附近的星际尘埃云有什么特点？",
    answers: ["颗粒稀疏、亮度很低、很难观测", "密度很高，肉眼能看到清楚边界", "会自己发出强烈无线电信号"],
    correct: 0,
    explain: "尘埃云由微米级颗粒稀疏分布组成，结构不明显，观测难度很高。",
  },
  {
    topic: "station-building",
    q: "为什么在 L4 建深空加油站要按模块装配？",
    answers: ["空间站需要供电、散热、对接和补给系统协同工作", "只安装太阳翼就能自动生产燃料", "因为稳定点不需要姿态控制"],
    correct: 0,
    explain: "真实空间站要有结构、舱段、太阳翼、散热器、对接口和管线等系统配合。",
  },
  {
    topic: "l3-science-decision",
    q: "在 L3 通信困难时，选择暂时不去说明什么？",
    answers: ["科学决策要考虑风险和证据", "只要勇敢就可以忽略通信问题", "太阳背后没有任何轨道规律"],
    correct: 0,
    explain: "科学探索不只是勇敢，还要理解通信、稳定性和任务风险；暂时不去也是合理判断。",
  },
];

const WEBB_OBSERVATIONS = [
  {
    id: "deep-field",
    title: "韦伯第一张深场",
    file: "assets/webb/deep-field.png",
    source: "https://science.nasa.gov/asset/webb/webbs-first-deep-field-nircam-image",
    question: "这张图最像在告诉我们什么？",
    choices: [
      ["galaxies", "很多遥远星系", "图中许多光点不是星星，而是很远的星系。"],
      ["asteroid", "一颗近地小行星", "深场照片主要是在看遥远宇宙。"],
    ],
    answer: "galaxies",
    explain: "这是一张深场图。韦伯盯着一小片天空，就能看到成千上万遥远星系，有些光已经旅行了非常久才到达望远镜。",
  },
  {
    id: "cosmic-cliffs",
    title: "船底座星云：宇宙悬崖",
    file: "assets/webb/cosmic-cliffs.png",
    source: "https://science.nasa.gov/asset/webb/cosmic-cliffs-in-the-carina-nebula-nircam-image/",
    question: "这些像山峰一样的云主要是什么？",
    choices: [
      ["nursery", "恒星诞生区", "星云里的气体和尘埃可以孕育新恒星。"],
      ["mountain", "地球上的山", "它看起来像山，其实在太空里。"],
    ],
    answer: "nursery",
    explain: "这片区域是恒星育婴室。图中像悬崖的结构由气体和尘埃组成，年轻恒星的光正在把周围云气雕刻出波浪形边缘。",
  },
  {
    id: "southern-ring",
    title: "南环星云",
    file: "assets/webb/southern-ring.png",
    source: "https://science.nasa.gov/asset/webb/southern-ring-nebula-nircam-image/",
    question: "这个环状云壳和什么有关？",
    choices: [
      ["dying-star", "恒星晚年抛出的气体", "有些恒星老了会把外层气体抛出去。"],
      ["new-planet", "刚形成的固体行星", "它是星云，不是一颗固体行星。"],
    ],
    answer: "dying-star",
    explain: "南环星云展示了一颗恒星晚年释放出的气体外壳。韦伯能看见尘埃和气体层次，帮助科学家研究恒星生命的最后阶段。",
  },
  {
    id: "stephans-quintet",
    title: "史蒂芬五重星系",
    file: "assets/webb/stephans-quintet.png",
    source: "https://science.nasa.gov/asset/webb/stephans-quintet-nircam-and-miri-composite-image/",
    question: "这组天体最重要的看点是什么？",
    choices: [
      ["galaxy-dance", "星系互相靠近和拉扯", "星系之间的引力会改变它们的形状。"],
      ["single-star", "一颗普通恒星", "这不是单颗恒星，而是一组星系。"],
    ],
    answer: "galaxy-dance",
    explain: "史蒂芬五重星系像一场星系舞蹈。几个星系彼此靠近，引力会拉出长长的尾巴，也可能触发新的恒星形成。",
  },
  {
    id: "pillars",
    title: "创生之柱",
    file: "assets/webb/pillars.png",
    source: "https://science.nasa.gov/asset/webb/pillars-of-creation-nircam-image/",
    question: "这些柱子里正在发生什么？",
    choices: [
      ["new-stars", "新恒星正在形成", "尘埃柱里有正在成长的年轻恒星。"],
      ["empty-space", "完全空无一物", "柱子由气体和尘埃组成，并不空。"],
    ],
    answer: "new-stars",
    explain: "创生之柱是气体和尘埃组成的巨大结构。红外光让韦伯能穿过部分尘埃，看见里面正在形成的年轻恒星。",
  },
];

const DEFAULT_STATE = {
  screen: "intro",
  resources: {
    fuel: 1000,
    minerals: 46,
    ice: 10,
    water: 12,
    parts: 8,
    science: 0,
  },
  completed: {
    l1a: false,
    l1b: false,
    l2: false,
    l3: false,
    l4a: false,
    l4b: false,
    l5a: false,
    l5b: false,
    quiz: false,
  },
  flags: {
    overviewSeen: false,
    gravitySeen: false,
    gravityRecords: [],
    gravityIntroLearned: false,
    l1Arrived: false,
    lightEggDone: false,
    slingshotDone: false,
    l2RouteTrials: [],
    slingshotEggDone: false,
    l2Rendezvous: false,
    stationBuilt: false,
    l5Experiment: false,
  },
  l4: {
    collected: [],
    matched: [],
    stationReason: false,
    stationBuildStarted: false,
    stationSteps: [],
  },
  l5: {
    iceCollected: false,
    scanned: [],
    matched: [],
    iceUse: false,
    transferPlan: "",
    corrections: [],
    transferDay: 0,
    transferFuel: 60,
    orbitArrived: false,
    xiheDeployed: false,
    xiheSteps: [],
    prediction: "",
    stormScore: 100,
    stormMissed: false,
  },
  notes: [],
  badges: [],
  unlockedFree: false,
  selectedNotebookTab: "notes",
};

let state = loadState();
let runtime = {};
let dpr = 1;
let viewW = 1;
let viewH = 1;
let lastTick = performance.now();
let lastDomRender = 0;
let modalHandlers = {};
let selectedMatchId = null;
let uiPointerActive = false;
let lastUiInteraction = 0;
const speechItems = new Map();
let speechCounter = 0;
let speechQueue = [];
let speechRunId = 0;
let activeSpeechButton = null;
let meteorGlyphCache = null;
let navigationHistory = [];
let threeWorld = null;
let threeLastRender = 0;
let homeIntroVideoState = {
  playId: 0,
  status: "idle",
  endingTimer: 0,
  retryIndex: 0,
};
const keys = new Set();
const activeControlKeys = new Set();
const STAR_COLORS = ["#ffffff", "#bfe9ff", "#ffe6a6", "#c8fbff", "#ffd8f0"];
const stars = Array.from({ length: 260 }, (_, i) => ({
  x: fract(Math.sin(i * 92.73) * 4871.3),
  y: fract(Math.cos(i * 51.17) * 2759.8),
  r: 0.4 + fract(Math.sin(i * 12.11) * 1000) * 1.6,
  twinkle: fract(Math.sin(i * 7.51) * 1000),
  layer: fract(Math.sin(i * 19.37) * 1000),
  color: STAR_COLORS[i % STAR_COLORS.length],
}));
const imageAssets = {};

function loadImageAsset(key, src) {
  const img = new Image();
  img.src = src;
  imageAssets[key] = img;
}

loadImageAsset("webb-telescope", "assets/webb/webb-telescope.png");
loadImageAsset("nusep-three-body", "assets/nusep-three-body.png");
loadImageAsset("earth-globe", "assets/space/earth-globe-asia-1024.png");
loadImageAsset("sun-sdo-171", "assets/space/sun-sdo-171.jpg");
loadImageAsset("chenchen-head", "assets/characters/chenchen-head.png");
loadImageAsset("chenchen-full", "assets/characters/chenchen-full.png");
loadImageAsset("yuandan-badge", "assets/characters/yuandan-badge.png");
loadImageAsset("yuandan-full", "assets/characters/yuandan-full.png");
for (const item of WEBB_OBSERVATIONS) loadImageAsset(item.id, item.file);

function fract(value) {
  return value - Math.floor(value);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function buildQuizOrder(count) {
  const indexes = QUIZ_QUESTIONS.map((_, index) => index);
  for (let i = indexes.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexes[i], indexes[j]] = [indexes[j], indexes[i]];
  }
  const picked = [];
  const usedTopics = new Set();
  const usedCorrectAnswers = new Set();
  for (const index of indexes) {
    const item = QUIZ_QUESTIONS[index];
    const topic = item.topic || item.q;
    const correctAnswer = item.answers[item.correct];
    if (usedTopics.has(topic) || usedCorrectAnswers.has(correctAnswer)) continue;
    picked.push(index);
    usedTopics.add(topic);
    usedCorrectAnswers.add(correctAnswer);
    if (picked.length >= count) return picked;
  }
  for (const index of indexes) {
    if (picked.includes(index)) continue;
    picked.push(index);
    if (picked.length >= count) break;
  }
  return picked;
}

function mergeDefaults(base, saved) {
  const out = clone(base);
  if (!saved || typeof saved !== "object") return out;
  for (const [key, value] of Object.entries(saved)) {
    if (value && typeof value === "object" && !Array.isArray(value) && out[key]) {
      out[key] = mergeDefaults(out[key], value);
    } else {
      out[key] = value;
    }
  }
  return out;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return mergeDefaults(DEFAULT_STATE, raw ? JSON.parse(raw) : null);
  } catch {
    return clone(DEFAULT_STATE);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function isThreeVisualActive() {
  return !!threeWorld?.ready;
}

function makeThreeTexture(draw, size = 256) {
  const T = window.THREE;
  const texCanvas = document.createElement("canvas");
  texCanvas.width = size;
  texCanvas.height = size;
  const texCtx = texCanvas.getContext("2d");
  draw(texCtx, size);
  const texture = new T.CanvasTexture(texCanvas);
  texture.colorSpace = T.SRGBColorSpace || texture.colorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createThreeEarthTexture() {
  return makeThreeTexture((g, size) => {
    const ocean = g.createLinearGradient(0, 0, size, size);
    ocean.addColorStop(0, "#133d78");
    ocean.addColorStop(0.5, "#0b2760");
    ocean.addColorStop(1, "#061936");
    g.fillStyle = ocean;
    g.fillRect(0, 0, size, size);
    g.globalAlpha = 0.9;
    const land = [
      [[0.16, 0.32], [0.34, 0.22], [0.48, 0.34], [0.42, 0.48], [0.22, 0.48]],
      [[0.56, 0.24], [0.78, 0.26], [0.82, 0.42], [0.66, 0.46], [0.5, 0.38]],
      [[0.44, 0.58], [0.64, 0.56], [0.72, 0.76], [0.5, 0.84], [0.36, 0.72]],
      [[0.08, 0.68], [0.24, 0.6], [0.34, 0.72], [0.18, 0.86]],
    ];
    for (const shape of land) {
      g.beginPath();
      shape.forEach(([x, y], index) => {
        if (index === 0) g.moveTo(x * size, y * size);
        else g.lineTo(x * size, y * size);
      });
      g.closePath();
      g.fillStyle = "#78a764";
      g.fill();
      g.fillStyle = "rgba(219, 195, 134, 0.72)";
      g.fill();
    }
    g.globalAlpha = 0.34;
    for (let i = 0; i < 48; i += 1) {
      const x = fract(Math.sin(i * 18.7) * 999) * size;
      const y = fract(Math.cos(i * 7.3) * 999) * size;
      const w = 28 + fract(Math.sin(i * 5.9) * 999) * 64;
      g.strokeStyle = "#ffffff";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + w * 0.25, y - 10, x + w * 0.75, y + 14, x + w, y);
      g.stroke();
    }
  }, 512);
}

function createThreeSunTexture() {
  return makeThreeTexture((g, size) => {
    const base = g.createRadialGradient(size * 0.48, size * 0.46, size * 0.08, size * 0.5, size * 0.5, size * 0.52);
    base.addColorStop(0, "#fff5a6");
    base.addColorStop(0.32, "#ffbf4f");
    base.addColorStop(0.78, "#dd5a20");
    base.addColorStop(1, "#5c180c");
    g.fillStyle = base;
    g.fillRect(0, 0, size, size);
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 58; i += 1) {
      const x = fract(Math.sin(i * 91.2) * 999) * size;
      const y = fract(Math.cos(i * 41.8) * 999) * size;
      const r = 8 + fract(Math.sin(i * 12.1) * 999) * 26;
      const spot = g.createRadialGradient(x, y, 0, x, y, r);
      spot.addColorStop(0, "rgba(255,245,166,0.35)");
      spot.addColorStop(1, "rgba(255,110,45,0)");
      g.fillStyle = spot;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
  }, 512);
}

function createThreeNebulaTexture(colorA = "98,217,211", colorB = "255,178,94") {
  return makeThreeTexture((g, size) => {
    g.clearRect(0, 0, size, size);
    const a = g.createRadialGradient(size * 0.38, size * 0.45, 0, size * 0.42, size * 0.48, size * 0.52);
    a.addColorStop(0, `rgba(${colorA},0.45)`);
    a.addColorStop(0.42, `rgba(${colorA},0.14)`);
    a.addColorStop(1, `rgba(${colorA},0)`);
    g.fillStyle = a;
    g.fillRect(0, 0, size, size);
    const b = g.createRadialGradient(size * 0.62, size * 0.38, 0, size * 0.58, size * 0.44, size * 0.46);
    b.addColorStop(0, `rgba(${colorB},0.32)`);
    b.addColorStop(0.5, `rgba(${colorB},0.08)`);
    b.addColorStop(1, `rgba(${colorB},0)`);
    g.fillStyle = b;
    g.fillRect(0, 0, size, size);
  }, 512);
}

function createThreeRocket() {
  const T = window.THREE;
  const group = new T.Group();
  const white = new T.MeshStandardMaterial({ color: 0xf3fbff, metalness: 0.52, roughness: 0.28 });
  const teal = new T.MeshStandardMaterial({ color: 0x62d9d3, metalness: 0.6, roughness: 0.22, emissive: 0x123536, emissiveIntensity: 0.28 });
  const dark = new T.MeshStandardMaterial({ color: 0x15314e, metalness: 0.5, roughness: 0.3 });
  const orange = new T.MeshStandardMaterial({ color: 0xff8a4c, metalness: 0.28, roughness: 0.36, emissive: 0x301000, emissiveIntensity: 0.25 });
  const glass = new T.MeshPhysicalMaterial({
    color: 0x9de8ff,
    metalness: 0.1,
    roughness: 0.06,
    transmission: 0.15,
    transparent: true,
    opacity: 0.78,
    emissive: 0x103a54,
    emissiveIntensity: 0.45,
  });

  const body = new T.Mesh(new T.CylinderGeometry(0.28, 0.36, 2.35, 48, 1), white);
  body.castShadow = true;
  group.add(body);
  const nose = new T.Mesh(new T.ConeGeometry(0.29, 0.68, 48), teal);
  nose.position.y = 1.52;
  group.add(nose);
  const engine = new T.Mesh(new T.CylinderGeometry(0.39, 0.31, 0.22, 40), dark);
  engine.position.y = -1.28;
  group.add(engine);
  for (const x of [-0.47, 0.47]) {
    const booster = new T.Mesh(new T.CylinderGeometry(0.1, 0.12, 1.55, 28), white);
    booster.position.set(x, -0.32, 0.03);
    group.add(booster);
    const boosterTip = new T.Mesh(new T.ConeGeometry(0.1, 0.22, 28), teal);
    boosterTip.position.set(x, 0.57, 0.03);
    group.add(boosterTip);
  }
  for (const x of [-0.34, 0.34]) {
    const fin = new T.Mesh(new T.ConeGeometry(0.16, 0.42, 3), orange);
    fin.position.set(x, -1.02, 0.16);
    fin.rotation.z = x < 0 ? Math.PI * 0.44 : -Math.PI * 0.44;
    fin.rotation.y = Math.PI / 2;
    group.add(fin);
  }
  const cockpit = new T.Mesh(new T.SphereGeometry(0.18, 32, 16), glass);
  cockpit.scale.set(1.15, 0.72, 0.42);
  cockpit.position.set(0, 0.55, 0.3);
  group.add(cockpit);
  const stripe = new T.Mesh(new T.TorusGeometry(0.305, 0.012, 12, 64), teal);
  stripe.rotation.x = Math.PI / 2;
  stripe.position.y = 0.08;
  group.add(stripe);

  const flame = new T.Group();
  const flameOuter = new T.Mesh(
    new T.ConeGeometry(0.44, 1.5, 48, 1, true),
    new T.MeshBasicMaterial({ color: 0xff7b2c, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false })
  );
  flameOuter.position.y = -2.0;
  flame.add(flameOuter);
  const flameInner = new T.Mesh(
    new T.ConeGeometry(0.2, 1.0, 36, 1, true),
    new T.MeshBasicMaterial({ color: 0xdffcff, transparent: true, opacity: 0.7, blending: T.AdditiveBlending, depthWrite: false })
  );
  flameInner.position.y = -1.75;
  flame.add(flameInner);
  const particles = 90;
  const positions = new Float32Array(particles * 3);
  const colors = new Float32Array(particles * 3);
  for (let i = 0; i < particles; i += 1) {
    const angle = fract(Math.sin(i * 11.7) * 999) * Math.PI * 2;
    const radius = fract(Math.cos(i * 9.13) * 999) * 0.42;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = -1.35 - fract(Math.sin(i * 5.17) * 999) * 1.55;
    positions[i * 3 + 2] = Math.sin(angle) * radius;
    const hot = i % 3 === 0;
    colors[i * 3] = hot ? 1 : 0.9;
    colors[i * 3 + 1] = hot ? 0.95 : 0.38;
    colors[i * 3 + 2] = hot ? 0.55 : 0.1;
  }
  const particleGeo = new T.BufferGeometry();
  particleGeo.setAttribute("position", new T.BufferAttribute(positions, 3));
  particleGeo.setAttribute("color", new T.BufferAttribute(colors, 3));
  const particleMat = new T.PointsMaterial({ size: 0.08, vertexColors: true, transparent: true, opacity: 0.75, blending: T.AdditiveBlending, depthWrite: false });
  const flameParticles = new T.Points(particleGeo, particleMat);
  flame.add(flameParticles);
  group.add(flame);
  group.userData.flame = flame;
  group.userData.flameOuter = flameOuter;
  group.userData.flameInner = flameInner;
  group.userData.flameParticles = flameParticles;
  return group;
}

function createThreeLaunchSite() {
  const T = window.THREE;
  const group = new T.Group();
  const earth = new T.Mesh(
    new T.SphereGeometry(6.5, 96, 48),
    new T.MeshStandardMaterial({ map: createThreeEarthTexture(), roughness: 0.92, metalness: 0.02 })
  );
  earth.position.set(0, -7.1, -5.8);
  earth.rotation.set(-0.45, -0.38, 0.08);
  group.add(earth);
  const atmosphere = new T.Mesh(
    new T.SphereGeometry(6.64, 96, 48),
    new T.MeshBasicMaterial({ color: 0x8fdfff, transparent: true, opacity: 0.13, blending: T.AdditiveBlending, depthWrite: false })
  );
  atmosphere.position.copy(earth.position);
  group.add(atmosphere);

  const padMat = new T.MeshStandardMaterial({ color: 0x536274, roughness: 0.62, metalness: 0.35 });
  const pad = new T.Mesh(new T.CylinderGeometry(0.9, 1.08, 0.16, 56), padMat);
  pad.position.set(-1.4, -1.92, 0.1);
  group.add(pad);
  const towerMat = new T.MeshStandardMaterial({ color: 0x6f8296, roughness: 0.46, metalness: 0.58, emissive: 0x101820, emissiveIntensity: 0.15 });
  const tower = new T.Group();
  for (let i = 0; i < 4; i += 1) {
    const mast = new T.Mesh(new T.BoxGeometry(0.06, 2.6, 0.06), towerMat);
    mast.position.set((i < 2 ? -0.22 : 0.22), -0.62, (i % 2 ? -0.22 : 0.22));
    tower.add(mast);
  }
  for (let i = 0; i < 7; i += 1) {
    const deck = new T.Mesh(new T.BoxGeometry(0.62, 0.04, 0.62), towerMat);
    deck.position.y = -1.78 + i * 0.36;
    tower.add(deck);
  }
  tower.position.set(-0.72, 0.0, 0.05);
  group.add(tower);
  const command = new T.Group();
  const buildingMat = new T.MeshStandardMaterial({ color: 0x1c2f40, roughness: 0.48, metalness: 0.24, emissive: 0x07111d, emissiveIntensity: 0.4 });
  const building = new T.Mesh(new T.BoxGeometry(1.8, 0.42, 0.72), buildingMat);
  building.position.set(2.25, -1.75, -0.2);
  command.add(building);
  const windowMat = new T.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.85 });
  for (let i = 0; i < 9; i += 1) {
    const win = new T.Mesh(new T.PlaneGeometry(0.1, 0.08), windowMat);
    win.position.set(1.55 + i * 0.16, -1.67, 0.17);
    command.add(win);
  }
  group.add(command);
  const rocket = createThreeRocket();
  rocket.position.set(-2.15, -1.22, -1.8);
  rocket.scale.setScalar(0.42);
  group.add(rocket);
  group.userData.earth = earth;
  group.userData.rocket = rocket;
  group.userData.padLight = new T.PointLight(0xffc36a, 12, 8, 2);
  group.userData.padLight.position.set(-1.8, -1.0, 1.8);
  group.add(group.userData.padLight);
  return group;
}

function createThreeSystem() {
  const T = window.THREE;
  const group = new T.Group();
  group.position.set(0, 0, -8);
  const sun = new T.Mesh(
    new T.SphereGeometry(0.78, 96, 48),
    new T.MeshStandardMaterial({ map: createThreeSunTexture(), emissive: 0xff9e2a, emissiveMap: createThreeSunTexture(), emissiveIntensity: 1.35, roughness: 0.8 })
  );
  sun.position.set(-3.1, 0, 0);
  group.add(sun);
  const sunGlow = new T.Mesh(
    new T.SphereGeometry(1.2, 64, 32),
    new T.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: 0.16, blending: T.AdditiveBlending, depthWrite: false })
  );
  sunGlow.position.copy(sun.position);
  group.add(sunGlow);
  const earth = new T.Mesh(
    new T.SphereGeometry(0.34, 64, 32),
    new T.MeshStandardMaterial({ map: createThreeEarthTexture(), roughness: 0.72, metalness: 0.05 })
  );
  earth.position.set(2.35, -0.05, 0.05);
  group.add(earth);
  const orbit = new T.EllipseCurve(-0.38, -0.05, 2.75, 1.42, 0, Math.PI * 2);
  const orbitPoints = orbit.getPoints(160).map((p) => new T.Vector3(p.x, p.y, -0.03));
  const orbitLine = new T.Line(
    new T.BufferGeometry().setFromPoints(orbitPoints),
    new T.LineBasicMaterial({ color: 0x6d8bb9, transparent: true, opacity: 0.32 })
  );
  group.add(orbitLine);
  const pointMat = new T.MeshBasicMaterial({ color: 0x9de8ff, transparent: true, opacity: 0.85 });
  const coords = [
    [-0.05, -0.05, 0.1],
    [3.1, -0.05, 0.1],
    [-4.35, 0.0, 0.1],
    [-0.35, 1.58, 0.1],
    [-0.35, -1.64, 0.1],
  ];
  group.userData.lpoints = coords.map(([x, y, z], i) => {
    const marker = new T.Mesh(new T.SphereGeometry(0.07, 24, 12), pointMat.clone());
    marker.position.set(x, y, z);
    marker.userData.offset = i;
    group.add(marker);
    return marker;
  });
  group.userData.sun = sun;
  group.userData.sunGlow = sunGlow;
  group.userData.earth = earth;
  return group;
}

function createThreeRouteLine(points, color) {
  const T = window.THREE;
  const curve = new T.CatmullRomCurve3(points);
  const geometry = new T.BufferGeometry().setFromPoints(curve.getPoints(100));
  return new T.Line(
    geometry,
    new T.LineBasicMaterial({ color, transparent: true, opacity: 0.32, linewidth: 2 })
  );
}

function initThreeWorld() {
  if (threeWorld || !threeCanvas || !window.THREE) return threeWorld;
  try {
    const T = window.THREE;
    const renderer = new T.WebGLRenderer({
      canvas: threeCanvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setClearColor(0x050914, 1);
    renderer.outputColorSpace = T.SRGBColorSpace || renderer.outputColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping || renderer.toneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = false;
    const scene = new T.Scene();
    scene.fog = new T.FogExp2(0x050914, 0.023);
    const camera = new T.PerspectiveCamera(48, 1, 0.1, 120);
    scene.add(new T.HemisphereLight(0xaedfff, 0x15152b, 1.15));
    const keyLight = new T.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(-4, 5, 5);
    scene.add(keyLight);
    const rimLight = new T.PointLight(0x62d9d3, 18, 16, 2);
    rimLight.position.set(3, 1.5, 4);
    scene.add(rimLight);

    const starCount = 1200;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      const spread = 42;
      starPositions[i * 3] = (fract(Math.sin(i * 17.19) * 999) - 0.5) * spread;
      starPositions[i * 3 + 1] = (fract(Math.cos(i * 23.91) * 999) - 0.5) * spread * 0.62;
      starPositions[i * 3 + 2] = -8 - fract(Math.sin(i * 5.41) * 999) * 55;
      const warm = i % 5 === 0;
      starColors[i * 3] = warm ? 1 : 0.72;
      starColors[i * 3 + 1] = warm ? 0.88 : 0.92;
      starColors[i * 3 + 2] = warm ? 0.58 : 1;
    }
    const starGeo = new T.BufferGeometry();
    starGeo.setAttribute("position", new T.BufferAttribute(starPositions, 3));
    starGeo.setAttribute("color", new T.BufferAttribute(starColors, 3));
    const starGroup = new T.Points(
      starGeo,
      new T.PointsMaterial({ size: 0.045, vertexColors: true, transparent: true, opacity: 0.86, depthWrite: false })
    );
    scene.add(starGroup);

    const nebulaGroup = new T.Group();
    const nebulaTexture = createThreeNebulaTexture();
    for (let i = 0; i < 4; i += 1) {
      const sprite = new T.Sprite(new T.SpriteMaterial({
        map: nebulaTexture,
        color: i % 2 ? 0xffb26b : 0x79e8ff,
        transparent: true,
        opacity: 0.2,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }));
      sprite.position.set(-8 + i * 5.2, 2.8 - i * 1.8, -24 - i * 4);
      sprite.scale.set(11 + i * 2.8, 6 + i * 1.8, 1);
      nebulaGroup.add(sprite);
    }
    scene.add(nebulaGroup);

    const launchGroup = createThreeLaunchSite();
    scene.add(launchGroup);
    const systemGroup = createThreeSystem();
    scene.add(systemGroup);
    const routeGroup = new T.Group();
    routeGroup.position.copy(systemGroup.position);
    routeGroup.add(createThreeRouteLine([new T.Vector3(-0.05, -0.05, 0.28), new T.Vector3(1.55, 0.18, 0.28), new T.Vector3(3.1, -0.05, 0.28)], 0xff6b7a));
    routeGroup.add(createThreeRouteLine([new T.Vector3(-0.05, -0.05, 0.32), new T.Vector3(1.75, -0.9, 0.32), new T.Vector3(3.1, -0.05, 0.32)], 0x7db7ff));
    routeGroup.add(createThreeRouteLine([new T.Vector3(-0.05, -0.05, 0.34), new T.Vector3(1.85, 1.1, 0.34), new T.Vector3(3.1, -0.05, 0.34)], 0x82e57c));
    routeGroup.children[0].userData.route = "direct";
    routeGroup.children[1].userData.route = "earth";
    routeGroup.children[2].userData.route = "moon";
    scene.add(routeGroup);

    threeWorld = { ready: true, renderer, scene, camera, starGroup, nebulaGroup, launchGroup, systemGroup, routeGroup };
    resizeThreeWorld();
  } catch (error) {
    console.warn("Three.js visual layer disabled", error);
    threeWorld = { ready: false };
  }
  return threeWorld;
}

function resizeThreeWorld() {
  if (!threeWorld?.ready) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 1.6);
  threeWorld.renderer.setPixelRatio(ratio);
  threeWorld.renderer.setSize(viewW, viewH, false);
  threeWorld.camera.aspect = Math.max(1, viewW) / Math.max(1, viewH);
  threeWorld.camera.updateProjectionMatrix();
}

function renderThreeWorld(now) {
  const world = initThreeWorld();
  if (!world?.ready) return;
  if (now - threeLastRender < 10) return;
  threeLastRender = now;
  const T = window.THREE;
  const launchMode = state.screen === "intro";
  const celebrationMode = state.screen === "celebration";
  world.launchGroup.visible = launchMode;
  world.systemGroup.visible = false;
  world.routeGroup.visible = state.screen === "l2Route";

  world.starGroup.rotation.y = now * 0.000018;
  world.starGroup.rotation.x = Math.sin(now * 0.00008) * 0.03;
  world.nebulaGroup.children.forEach((sprite, index) => {
    sprite.material.opacity = (celebrationMode ? 0.28 : 0.18) + Math.sin(now * 0.00035 + index) * 0.035;
    sprite.position.x += Math.sin(now * 0.00008 + index) * 0.0008;
  });

  if (launchMode) {
    const launch = getLaunchStage(now);
    const p = launch.progress;
    const flight = clamp((p - 0.16) / 0.78, 0, 1);
    const smooth = easeInOut(flight);
    const rocket = world.launchGroup.userData.rocket;
    rocket.position.set(-2.15 + smooth * 1.35, -1.22 + smooth * 5.8, -1.8 - smooth * 2.2);
    rocket.rotation.set(0.04 * Math.sin(now * 0.002), 0.08 * Math.sin(now * 0.0014), -smooth * 0.58);
    rocket.scale.setScalar(0.42 - smooth * 0.06);
    const flame = rocket.userData.flame;
    flame.visible = p > 0.17 && p < 0.94;
    if (flame.visible) {
      const flicker = 1 + Math.sin(now * 0.045) * 0.12;
      rocket.userData.flameOuter.scale.set(1.0 + flicker * 0.08, 1.0 + flicker * 0.25, 1.0 + flicker * 0.08);
      rocket.userData.flameInner.scale.set(0.9, 1.1 + Math.cos(now * 0.052) * 0.18, 0.9);
      rocket.userData.flameParticles.rotation.y += 0.04;
    }
    world.launchGroup.userData.earth.rotation.y += 0.0009;
    world.camera.position.set(0.18 + smooth * 0.9, 0.75 + smooth * 1.2, 6.2 - smooth * 1.1);
    world.camera.lookAt(0.05 + smooth * 0.72, 0.12 + smooth * 2.2, -0.55 - smooth * 0.8);
  } else {
    world.camera.position.set(0, 0.18, celebrationMode ? 7.2 : 7.8);
    world.camera.lookAt(0, 0, -8);
    world.systemGroup.userData.sun.rotation.y += 0.0025;
    world.systemGroup.userData.sunGlow.scale.setScalar(1 + Math.sin(now * 0.0015) * 0.035);
    world.systemGroup.userData.earth.rotation.y += 0.0035;
    world.systemGroup.userData.lpoints.forEach((marker) => {
      const s = 1 + Math.sin(now * 0.003 + marker.userData.offset) * 0.24;
      marker.scale.setScalar(s);
    });
  }

  if (world.routeGroup.visible) {
    const trials = Array.isArray(state.flags.l2RouteTrials) ? state.flags.l2RouteTrials : [];
    const activeRoute = runtime.routeAnim?.route || "";
    world.routeGroup.children.forEach((line) => {
      const route = line.userData.route;
      const active = route === activeRoute;
      const done = trials.includes(route);
      line.material.opacity = active ? 1 : done ? 0.82 : 0.28;
    });
  }

  world.renderer.render(world.scene, world.camera);
}

function resetState() {
  closeModal();
  navigationHistory = [];
  state = clone(DEFAULT_STATE);
  saveState();
  enterScreen("intro", {}, { skipHistory: true });
}

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  viewW = window.innerWidth;
  viewH = window.innerHeight;
  document.documentElement.style.setProperty("--app-height", `${viewH}px`);
  meteorGlyphCache = null;
  canvas.width = Math.floor(viewW * dpr);
  canvas.height = Math.floor(viewH * dpr);
  canvas.style.width = `${viewW}px`;
  canvas.style.height = `${viewH}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  resizeThreeWorld();
}

window.addEventListener("resize", resize);
window.addEventListener("orientationchange", () => {
  setTimeout(resize, 160);
});
resize();

async function requestLandscapeMode() {
  if (orientationHint) orientationHint.textContent = "正在尝试进入全屏横屏模式……";
  try {
    const shell = document.getElementById("gameShell") || document.documentElement;
    if (!document.fullscreenElement && shell.requestFullscreen) {
      await shell.requestFullscreen();
    }
    if (screen.orientation?.lock) {
      await screen.orientation.lock("landscape");
      if (orientationHint) orientationHint.textContent = "已请求横屏。请保持手机横向操作。";
    } else if (orientationHint) {
      orientationHint.textContent = "当前浏览器不支持自动锁定方向，请手动把手机横过来。";
    }
  } catch {
    if (orientationHint) orientationHint.textContent = "浏览器没有允许自动横屏，请手动把手机横过来继续。";
  } finally {
    setTimeout(resize, 120);
  }
}

if (orientationButton) {
  orientationButton.addEventListener("click", requestLandscapeMode);
}

if (homeIntroVideo) {
  homeIntroVideo.addEventListener("ended", () => finishHomeIntroVideo(false));
  homeIntroVideo.addEventListener("error", () => {
    homeIntroVideoState.status = "missing";
    homeIntroVideoShell?.classList.add("has-message");
    if (homeIntroVideoCaption) {
      homeIntroVideoCaption.textContent = "没有找到首页影片，已自动跳过";
    }
    window.setTimeout(() => finishHomeIntroVideo(true), 350);
  });
  homeIntroVideo.addEventListener("click", playHomeIntroVideo);
}

if (homeIntroVideoPlay) {
  homeIntroVideoPlay.addEventListener("click", playHomeIntroVideo);
}

if (homeIntroVideoSkip) {
  homeIntroVideoSkip.addEventListener("click", () => finishHomeIntroVideo(true));
}

function resetHomeIntroVideoPlayback() {
  clearTimeout(homeIntroVideoState.endingTimer);
  homeIntroVideoState = {
    playId: homeIntroVideoState.playId + 1,
    status: "idle",
    endingTimer: 0,
    retryIndex: 0,
  };
  if (!homeIntroVideo || !homeIntroVideoShell) return;
  homeIntroVideo.pause();
  homeIntroVideo.removeAttribute("src");
  homeIntroVideo.load();
  homeIntroVideoShell.hidden = true;
  homeIntroVideoShell.classList.remove("is-ending", "needs-click", "is-playing", "has-message");
}

function isIntroVideoBlocking() {
  return state.screen === "intro"
    && !!homeIntroVideo
    && homeIntroVideoState.status !== "done"
    && homeIntroVideoState.status !== "missing";
}

function syncHomeIntroVideo() {
  if (!homeIntroVideo || !homeIntroVideoShell) return;
  if (state.screen !== "intro") {
    homeIntroVideo.pause();
    homeIntroVideoShell.hidden = true;
    homeIntroVideoShell.classList.remove("is-ending", "needs-click", "is-playing", "has-message");
    return;
  }
  if (homeIntroVideoState.status !== "idle") return;
  const separator = HOME_INTRO_VIDEO_SRC.includes("?") ? "&" : "?";
  homeIntroVideoState.status = "waiting";
  homeIntroVideoShell.hidden = false;
  homeIntroVideoShell.classList.remove("is-ending", "is-playing", "has-message");
  homeIntroVideoShell.classList.add("needs-click");
  if (homeIntroVideoCaption) {
    homeIntroVideoCaption.textContent = "";
  }
  homeIntroVideo.muted = false;
  homeIntroVideo.volume = 1;
  homeIntroVideo.src = `${HOME_INTRO_VIDEO_SRC}${separator}v=${Date.now()}`;
  homeIntroVideo.load();
}

function finishHomeIntroVideo(immediate = false, rerender = true, afterFinish = null) {
  if (!homeIntroVideo || !homeIntroVideoShell) return;
  if (homeIntroVideoState.status === "done") {
    if (typeof afterFinish === "function") afterFinish();
    return;
  }
  homeIntroVideoState.status = "done";
  homeIntroVideo.pause();
  if (immediate) {
    homeIntroVideoShell.hidden = true;
    homeIntroVideoShell.classList.remove("is-ending", "needs-click", "is-playing", "has-message");
    if (rerender) renderUI();
    if (typeof afterFinish === "function") afterFinish();
    return;
  }
  homeIntroVideoShell.classList.add("is-ending");
  clearTimeout(homeIntroVideoState.endingTimer);
  homeIntroVideoState.endingTimer = window.setTimeout(() => {
    homeIntroVideoShell.hidden = true;
    homeIntroVideoShell.classList.remove("is-ending", "needs-click", "is-playing", "has-message");
    if (rerender) renderUI();
    if (typeof afterFinish === "function") afterFinish();
  }, 820);
  if (rerender) renderUI();
}

function playHomeIntroVideo() {
  if (!homeIntroVideo || !homeIntroVideoShell || state.screen !== "intro") return;
  if (homeIntroVideoState.status !== "waiting") return;
  homeIntroVideoShell.classList.remove("needs-click");
  homeIntroVideoShell.classList.add("is-playing");
  homeIntroVideoState.status = "playing";
  homeIntroVideo.muted = false;
  homeIntroVideo.volume = 1;
  homeIntroVideoShell.classList.remove("has-message");
  if (homeIntroVideoCaption) {
    homeIntroVideoCaption.textContent = "";
  }
  homeIntroVideo.play().catch(() => {
    homeIntroVideoState.status = "waiting";
    homeIntroVideoShell.classList.add("needs-click");
    homeIntroVideoShell.classList.remove("is-playing");
    homeIntroVideoShell.classList.add("has-message");
    if (homeIntroVideoCaption) {
      homeIntroVideoCaption.textContent = "浏览器没有允许播放，请再点一次播放动画或直接跳过";
    }
  });
}

function enterScreen(screen, data = {}, options = {}) {
  stopSpeech();
  if (!options.skipHistory && state.screen && state.screen !== screen) {
    navigationHistory.push({ screen: state.screen, data: clone(runtime.data || {}) });
    if (navigationHistory.length > 24) navigationHistory = navigationHistory.slice(-24);
  }
  state.screen = screen;
  saveState();
  runtime = {
    screenStart: performance.now(),
    data,
    hint: "",
    modalShown: false,
    autopilot: false,
  };

  if (screen === "intro") {
    runtime.launchStep = 0;
    resetHomeIntroVideoPlayback();
  } else {
    finishHomeIntroVideo(true, false);
  }

  if (screen === "celebration") {
    runtime.meteorStarted = false;
    runtime.meteorStartTime = 0;
    runtime.meteorStartButton = null;
  }

  if (screen === "l1Flight") {
    runtime.ship = { x: 0.74, y: 0.58, vx: -0.00018, vy: 0 };
    runtime.target = POINTS.l1;
    runtime.dockTimer = 0;
  }

  if (screen === "gravityIntro") {
    runtime.gravity = {
      probe: { x: POINTS.l1.x, y: POINTS.l1.y },
      found: Array.isArray(state.flags.gravityRecords) ? [...state.flags.gravityRecords] : [],
      targetLabel: nextGravityTargetLabel(),
      lessonLabel: nextGravityTargetLabel() || "L1",
      hint: "先记录 L1，然后拖动滑钮到 L2、L3、L4、L5，五个点都要记录。",
      dragging: false,
    };
  }

  if (screen === "l2Approach") {
    runtime.ship = { x: 0.78, y: 0.64, vx: 0, vy: -0.00008 };
    runtime.target = { x: 0.87, y: 0.45 };
    runtime.dockTimer = 0;
  }

  if (screen === "l2Route") {
    if (!Array.isArray(state.flags.l2RouteTrials)) state.flags.l2RouteTrials = [];
    runtime.routeFeedback = state.flags.l2RouteTrials.length
      ? "继续完成剩下的路线，三条都走完才会解锁隐藏彩蛋。"
      : "元旦号请注意：太空出行准则是耗能最少、能量最优、顺势而行。请把红、蓝、绿三条路线都试完。";
  }

  if (screen === "l4Field") {
    runtime.ship = { x: 0.46, y: 0.52, vx: 0, vy: 0 };
    runtime.target = null;
  }

  if (screen === "l5Field") {
    runtime.ship = state.completed.l5a
      ? { x: POINTS.l5.x + 0.03, y: POINTS.l5.y - 0.03, vx: 0, vy: 0 }
      : { x: POINTS.earth.x, y: POINTS.earth.y + 0.05, vx: 0, vy: 0 };
    runtime.target = null;
  }

  if (screen === "l1a") {
    runtime.counterStart = 0;
    runtime.measureStarted = false;
    runtime.l1MeasureDoneRendered = false;
    runtime.l1LightChoice = "";
  }

  if (screen === "l1b") {
    runtime.flareStart = performance.now();
    runtime.flareRecorded = false;
    runtime.flareAnimationStarted = false;
    runtime.flareCauseChoice = "";
    runtime.flareTravelChoice = "";
    runtime.flareImpactSim = false;
    runtime.flareImpactStart = 0;
    runtime.flareImpactChoice = "";
    runtime.flareAction = "";
    runtime.flareAnimationDoneRendered = false;
    runtime.flareImpactDoneRendered = false;
  }

  if (screen === "l2Task") {
    runtime.spectrumChoice = "";
    runtime.webbPhotos = [];
    runtime.webbAnswer = "";
    runtime.webbConclusion = "";
  }

  if (screen === "l3") {
    runtime.l3Choice = "";
    runtime.l3SignalTest = false;
  }

  if (screen === "quiz") {
    runtime.quiz = {
      order: buildQuizOrder(QUIZ_PASS_COUNT),
      index: 0,
      correct: 0,
      answered: false,
      chosen: null,
      feedback: "",
    };
  }

  renderHud();
  renderUI();
  renderActions();
}

function goBackOneScreen() {
  closeModal();
  const previous = navigationHistory.pop();
  if (!previous) {
    runtime.hint = "已经在最前面了，没有上一步可以返回。";
    renderHud();
    renderUI();
    return;
  }
  enterScreen(previous.screen, previous.data || {}, { skipHistory: true });
}

function goNextOneScreen() {
  closeModal();
  const showSkippedHint = (message) => {
    runtime.hint = message;
    renderUI();
    renderActions();
  };
  switch (state.screen) {
    case "intro":
      addNote("launch");
      saveState();
      enterScreen("overview");
      return;
    case "overview":
      enterScreen("modeSelect");
      return;
    case "modeSelect":
      enterScreen(state.completed.quiz ? "missionReplay" : nextTaskScreen());
      return;
    case "gravityIntro":
      state.flags.gravityRecords = [...GRAVITY_POINT_LABELS];
      state.flags.gravityIntroLearned = true;
      state.flags.gravitySeen = true;
      saveState();
      enterScreen("l1Flight");
      return;
    case "l1Flight":
      state.flags.l1Arrived = true;
      saveState();
      enterScreen("l1a");
      return;
    case "l1a":
      completeTask("l1a");
      addNote("l1");
      saveState();
      enterScreen("l1b");
      return;
    case "l1b":
      completeTask("l1b");
      addNote("l1");
      saveState();
      enterScreen("l2Route");
      return;
    case "l2Route":
      state.flags.l2RouteTrials = Object.keys(L2_ROUTE_INFO);
      state.flags.slingshotDone = true;
      addNote("slingshot");
      saveState();
      enterScreen("l2Approach");
      return;
    case "l2Approach":
      state.flags.l2Rendezvous = true;
      saveState();
      enterScreen("l2Task");
      return;
    case "l2Task":
      completeTask("l2");
      addNote("l2");
      saveState();
      enterScreen("l3");
      return;
    case "l3":
      completeTask("l3");
      addNote("l3");
      saveState();
      enterScreen("l4Intro");
      return;
    case "l4Intro":
      startL4Observation();
      return;
    case "l4Field":
      if (!state.completed.l4a) {
        state.l4.collected = L4_ASTEROIDS.map((item) => item.id);
        state.l4.matched = L4_ASTEROIDS.map((item) => item.id);
        state.l4.stationReason = true;
        state.l4.stationBuildStarted = true;
        completeTask("l4a");
        addNote("l4l5");
        saveState();
        enterScreen("l4Field");
        showSkippedHint("已进入下一环节：深空加油站建造台。");
        return;
      }
      if (!state.completed.l4b) {
        state.l4.stationReason = true;
        state.l4.stationBuildStarted = true;
        state.l4.stationSteps = STATION_MODULES.map((module) => module.id);
        state.flags.stationBuilt = true;
        completeTask("l4b");
        addNote("l4l5");
        saveState();
        enterScreen("l5Intro");
        return;
      }
      enterScreen("l5Intro");
      return;
    case "l5Intro":
      enterScreen("l5Field");
      return;
    case "l5Field":
      if (!state.completed.l5a) {
        state.l5.transferPlan = "slingshot";
        state.l5.corrections = L5_CORRECTIONS.map((step) => step.id);
        state.l5.transferDay = 800;
        state.l5.transferFuel = Math.max(0, state.l5.transferFuel || 60);
        state.l5.orbitArrived = true;
        completeTask("l5a");
        addNote("l5");
        saveState();
        enterScreen("l5Field");
        showSkippedHint("已进入下一环节：羲和二号太阳侦探任务。");
        return;
      }
      if (!state.completed.l5b) {
        state.l5.xiheDeployed = true;
        state.l5.xiheSteps = ["photo", "magnet", "heart", "warning"];
        state.l5.prediction = "active-region";
        completeTask("l5b");
        addNote("l5");
        saveState();
        enterScreen("quiz");
        return;
      }
      enterScreen("quiz");
      return;
    case "quiz":
      completeTask("quiz");
      saveState();
      enterScreen("celebration");
      return;
    case "celebration":
      showSkippedHint("已经到最后一页了，可以查看 NuSEP 实验或选择关卡重玩。");
      return;
    default:
      enterScreen(nextTaskScreen());
      return;
  }
}

function elapsed(now = performance.now()) {
  return now - runtime.screenStart;
}

function getDockWidth() {
  if (viewW <= 1100) return 0;
  return 520;
}

function isCompactLandscapeLayout() {
  return viewW <= 1100 && viewH <= 520 && viewW > viewH;
}

function getSceneBounds() {
  if (isCompactLandscapeLayout()) {
    const top = 56;
    const bottom = 42;
    const rightReserve = Math.min(440, viewW * 0.52);
    const availableWidth = viewW - rightReserve - 18;
    return {
      x: 10,
      y: top,
      w: Math.max(240, availableWidth),
      h: Math.max(240, viewH - top - bottom),
    };
  }
  const stackedLayout = viewW <= 1100;
  const top = stackedLayout ? 118 : 88;
  const bottom = stackedLayout ? 560 : 102;
  if (stackedLayout) {
    return {
      x: 10,
      y: top,
      w: Math.max(260, viewW - 20),
      h: Math.max(150, viewH - top - bottom),
    };
  }
  const rightReserve = getDockWidth() + 44;
  return {
    x: 18,
    y: top,
    w: Math.max(520, viewW - rightReserve - 28),
    h: Math.max(420, viewH - top - bottom),
  };
}

function sceneSize() {
  const bounds = getSceneBounds();
  return Math.min(bounds.w, bounds.h);
}

function point(p) {
  const bounds = getSceneBounds();
  return { x: bounds.x + p.x * bounds.w, y: bounds.y + p.y * bounds.h };
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function addNote(key) {
  if (!state.notes.includes(key)) state.notes.push(key);
  const badge = SCIENCE_BADGES[key];
  if (badge) addBadge(badge.name);
}

function addBadge(name) {
  if (!state.badges.includes(name)) state.badges.push(name);
}

function completeTask(task) {
  if (!state.completed[task]) {
    state.completed[task] = true;
  }
}

function allRequiredTasksDone() {
  return ["l1a", "l1b", "l2", "l3", "l4a", "l4b", "l5a", "l5b"].every((id) => state.completed[id]);
}

function nextTaskScreen() {
  if (getGravityRecords().length < GRAVITY_POINT_LABELS.length) return "gravityIntro";
  if (!state.flags.l1Arrived) return "l1Flight";
  if (!state.completed.l1a) return "l1a";
  if (!state.completed.l1b) return "l1b";
  if (!state.flags.slingshotDone) return "l2Route";
  if (!state.flags.l2Rendezvous) return "l2Approach";
  if (!state.completed.l2) return "l2Task";
  if (!state.completed.l3) return "l3";
  if (!state.completed.l4a || !state.completed.l4b) return state.completed.l4a ? "l4Field" : "l4Intro";
  if (!state.completed.l5a || !state.completed.l5b) return state.completed.l5a || state.completed.l5b ? "l5Field" : "l5Intro";
  if (!state.completed.quiz) return "quiz";
  return "celebration";
}

function renderHud() {
  hud.innerHTML = `
    <div class="hud-tools">
      <button class="tool-button ghost-tool" data-action="goBack" ${navigationHistory.length ? "" : "disabled"}>上一步</button>
      <button class="tool-button ghost-tool" data-action="nextStep">下一步</button>
      <button class="tool-button" data-action="replayIntro">开场动画</button>
      <button class="tool-button" data-action="endingAnimation">结尾动画</button>
      <button class="tool-button" data-action="notebook">科学徽章</button>
      <button class="tool-button" data-action="menu">主界面</button>
    </div>
  `;
}

function hasFlightControls(screen = state.screen) {
  return ["l1Flight", "l2Approach", "l4Field", "l5Field"].includes(screen);
}

function renderFlightControlPad() {
  return `
    <div class="flight-control-pad" aria-label="方向控制">
      <button class="flight-control-button flight-up" data-control-key="arrowup" type="button" aria-label="向上">▲</button>
      <button class="flight-control-button flight-left" data-control-key="arrowleft" type="button" aria-label="向左">◀</button>
      <button class="flight-control-button flight-right" data-control-key="arrowright" type="button" aria-label="向右">▶</button>
      <button class="flight-control-button flight-down" data-control-key="arrowdown" type="button" aria-label="向下">▼</button>
    </div>
  `;
}

function renderActions() {
  const inL5 = state.screen === "l5Field";
  const actions = [];
  const addAction = (key, label, action, extra = "") => actions.push({ key, label, action, extra });

  if (["l1Flight", "l2Approach"].includes(state.screen)) {
    addAction("A", runtime.autopilot ? "关闭自动" : "自动靠近", "auto");
  }

  if (inL5) {
    sanitizeL5Progress();
    if (!state.completed.l5a && state.l5.transferPlan === "slingshot") {
      addAction("M", "轨道修正", "applyL5Correction");
    } else if (state.completed.l5a && !state.completed.l5b) {
      const done = new Set(state.l5.xiheSteps || []);
      if (!state.l5.xiheDeployed) addAction("B", "部署羲和", "startXiheMission");
      else if (!done.has("photo")) addAction("S", "追踪黑子", "xiheTrack");
      else if (!done.has("magnet")) addAction("S", "测磁场", "measureXiheField");
      else if (!done.has("heart")) addAction("Q", "高能观测", "activateXiheHighEnergy");
      else if (state.l5.prediction === "active-region") addAction("Q", "发送预警", "sendXiheWarning");
    }
  }

  const flightControls = hasFlightControls() ? renderFlightControlPad() : "";
  actionBar.hidden = actions.length === 0 && !flightControls;
  actionBar.innerHTML = flightControls + actions
    .map(
      (item) => `
        <button class="action-button" data-action="${item.action}" ${item.extra || ""}>
          <span class="keycap">${item.key}</span>${item.label}
        </button>
      `
    )
    .join("");
}

function cartoonTip(text, speaker = "宸宸") {
  const faceClass = speaker.includes("元旦") ? "cartoon-dog" : "cartoon-boy";
  return `
    <div class="cartoon-tip">
      <div class="cartoon-face ${faceClass}" aria-hidden="true"><span></span></div>
      <p><strong>${speaker}：</strong>${text}</p>
    </div>
  `;
}

function getLagrangePointInfo(label) {
  return LAGRANGE_POINT_INFO[label] || LAGRANGE_POINT_INFO.L1;
}

function getGravityLessonText(label) {
  const info = getLagrangePointInfo(label);
  return `拉格朗日点是在太阳、地球和飞行器组成的三体系统里，引力和绕太阳运动配合出来的相对稳定位置。飞行器待在这些位置附近，只需要少量燃料修正，就能和太阳、地球保持差不多的相对位置。${info.title}。${info.position}${info.child}`;
}

function renderGravityKnowledgeCard(selectedLabel, nextTarget) {
  const label = selectedLabel || nextTarget || "L1";
  const info = getLagrangePointInfo(label);
  const buttons = GRAVITY_POINT_LABELS.map((item) => {
    const active = item === label ? " active" : "";
    return `<button class="gravity-info-button${active}" data-action="selectGravityInfo" data-point="${item}" type="button">${item}</button>`;
  }).join("");
  return `
    <div class="gravity-knowledge-card">
      <div class="gravity-chenchen-tip">
        <div class="cartoon-face cartoon-boy" aria-hidden="true"><span></span></div>
        <p><strong>宸宸：</strong>拉格朗日点是太阳、地球、飞行器三者配合出来的相对稳定位置。先点 L1-L5 认识位置。</p>
        <button class="gravity-mini-speech" data-action="speakGravityIntro" type="button">听宸宸讲</button>
      </div>
      <div class="gravity-info-grid" aria-label="拉格朗日点位置介绍">
        ${buttons}
      </div>
      <div class="gravity-info-card">
        <strong>${info.title}</strong>
        <span>${info.position}</span>
      </div>
    </div>
  `;
}

function canUseSpeech() {
  return "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

function cleanupSpeechText(text) {
  return (text || "")
    .replace(/\s+/g, " ")
    .replace(/([。！？；：])\s*/g, "$1 ")
    .replace(/\s+([，。！？；：])/g, "$1")
    .trim();
}

function getReadableText(root) {
  const clone = root.cloneNode(true);
  clone.querySelectorAll(".speech-toolbar, .modal-close, .modal-actions, .button-row, script, style").forEach((node) => node.remove());
  return cleanupSpeechText(clone.textContent);
}

function splitSpeechText(text) {
  const clean = cleanupSpeechText(text);
  const parts = clean.match(/[^。！？；]+[。！？；]?/g) || [clean];
  const chunks = [];
  let current = "";
  for (const part of parts) {
    const next = cleanupSpeechText(`${current}${part}`);
    if (next.length > 180 && current) {
      chunks.push(current);
      current = cleanupSpeechText(part);
    } else {
      current = next;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function voiceDescriptor(voice) {
  return `${voice.name || ""} ${voice.lang || ""} ${voice.voiceURI || ""}`;
}

function isChineseVoice(voice) {
  return /^zh/i.test(voice.lang || "") || /Chinese|Mandarin|中文|普通话|汉语|國語|国语/i.test(voiceDescriptor(voice));
}

function scoreBoyVoice(voice) {
  const text = voiceDescriptor(voice);
  let score = isChineseVoice(voice) ? 100 : 0;
  if (/Yunxi|云希|Yunjian|云健|Yunyang|云扬|Kangkang|康康|Xiaobei|小北|boy|child|kid|male|男|男孩|童声|小朋友/i.test(text)) {
    score += 90;
  }
  if (/Xiaoxiao|晓晓|Xiaoyi|晓伊|Xiaohan|晓涵|female|woman|girl|女/i.test(text)) {
    score -= 90;
  }
  if (/Natural|Online|Neural|Microsoft|Google/i.test(text)) score += 8;
  if (voice.default) score += 2;
  return score;
}

function getNarrationVoice() {
  if (!canUseSpeech()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const ranked = voices
    .map((voice) => ({ voice, score: scoreBoyVoice(voice) }))
    .sort((a, b) => b.score - a.score);
  const chineseBoy = ranked.find(({ voice, score }) => isChineseVoice(voice) && score >= 180);
  const chineseNeutral = ranked.find(({ voice }) => isChineseVoice(voice) && !/female|woman|girl|女|Xiaoxiao|晓晓|Xiaoyi|晓伊/i.test(voiceDescriptor(voice)));
  const chineseAny = ranked.find(({ voice }) => isChineseVoice(voice));
  const anyBoy = ranked.find(({ voice, score }) => score >= 90 && !isChineseVoice(voice));
  return chineseBoy?.voice || chineseNeutral?.voice || chineseAny?.voice || anyBoy?.voice || ranked[0].voice;
}

function getChineseVoice() {
  return getNarrationVoice();
}

function getChenchenVoice() {
  return getNarrationVoice();
}

function resetSpeechButton(button = activeSpeechButton) {
  if (!button) return;
  button.classList.remove("speaking");
  button.textContent = "朗读";
  button.setAttribute("aria-pressed", "false");
}

function stopSpeech() {
  speechRunId += 1;
  speechQueue = [];
  if (canUseSpeech()) window.speechSynthesis.cancel();
  resetSpeechButton();
  activeSpeechButton = null;
}

function speakNextChunk(runId) {
  if (!canUseSpeech() || runId !== speechRunId) return;
  const chunk = speechQueue.shift();
  if (!chunk) {
    resetSpeechButton();
    activeSpeechButton = null;
    return;
  }
  const utterance = new SpeechSynthesisUtterance(chunk);
  utterance.lang = "zh-CN";
  utterance.rate = 1;
  utterance.pitch = 1.22;
  const voice = getChenchenVoice();
  if (voice) utterance.voice = voice;
  utterance.onend = () => speakNextChunk(runId);
  utterance.onerror = () => {
    if (runId === speechRunId) {
      resetSpeechButton();
      activeSpeechButton = null;
    }
  };
  window.speechSynthesis.speak(utterance);
}

function startSpeech(text, button) {
  const chunks = splitSpeechText(text);
  if (!chunks.length || !canUseSpeech()) return;
  stopSpeech();
  speechRunId += 1;
  const runId = speechRunId;
  speechQueue = chunks;
  activeSpeechButton = button;
  button.classList.add("speaking");
  button.textContent = "朗读中";
  button.setAttribute("aria-pressed", "true");
  speakNextChunk(runId);
}

function speakPlainText(text) {
  if (!canUseSpeech()) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "zh-CN";
  utterance.rate = 1;
  utterance.pitch = 1.22;
  const voice = getChenchenVoice();
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
}

function speakChenchenGravityIntro() {
  if (!canUseSpeech()) return;
  const label = runtime.gravity?.lessonLabel || nextGravityTargetLabel() || "L1";
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(getGravityLessonText(label));
  utterance.lang = "zh-CN";
  utterance.rate = 1.02;
  utterance.pitch = 1.24;
  const voice = getChenchenVoice();
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
}

function registerSpeechText(text) {
  const clean = cleanupSpeechText(text);
  if (!clean) return "";
  const id = `speech-${speechCounter += 1}`;
  speechItems.set(id, clean);
  return id;
}

function speechLabelFor(block) {
  if (block.classList.contains("modal")) return "朗读弹窗";
  if (block.classList.contains("launch-principle")) return "朗读原理";
  if (block.classList.contains("sample-card") || block.classList.contains("source-card") || block.classList.contains("flare-lesson")) return "朗读知识点";
  if (block.classList.contains("feedback")) return "朗读反馈";
  return "朗读本页说明";
}

function addSpeechControl(block) {
  if (!block || block.dataset.speechEnhanced === "true") return;
  const text = getReadableText(block);
  if (text.length < 8) return;
  const speechId = registerSpeechText(text);
  if (!speechId) return;
  const supported = canUseSpeech();
  const toolbar = document.createElement("div");
  toolbar.className = "speech-toolbar";
  toolbar.innerHTML = `
    <button class="speech-button" type="button" data-speech-action="toggle" data-speech-id="${speechId}" aria-pressed="false" ${supported ? "" : "disabled"}>${supported ? "朗读" : "无语音"}</button>
    <button class="speech-button secondary" type="button" data-speech-action="stop" ${supported ? "" : "disabled"}>停止</button>
  `;
  const heading = block.querySelector(":scope > h1, :scope > h2, :scope > h3");
  if (heading) heading.insertAdjacentElement("afterend", toolbar);
  else block.insertBefore(toolbar, block.firstChild);
  toolbar.querySelector("[data-speech-action='toggle']").setAttribute("aria-label", speechLabelFor(block));
  block.dataset.speechEnhanced = "true";
}

function enhanceSpeechControls(container) {
  if (!container) return;
  const selector = ".panel, .modal, .launch-principle, .flare-lesson, .sample-card, .mineral-card, .spectrum-card, .station-builder, .station-schematic, .xihe-schematic, .source-card, .feedback";
  const candidates = [];
  if (container.matches?.(selector)) candidates.push(container);
  candidates.push(...container.querySelectorAll(selector));
  const blocks = candidates.filter((block) => {
    const parentSpeechBlock = block.parentElement?.closest(selector);
    return !parentSpeechBlock || !container.contains(parentSpeechBlock);
  });
  blocks.forEach(addSpeechControl);
}

function cleanChoiceQuestion(text) {
  return (text || "")
    .replace(/\s+/g, " ")
    .replace(/^选择题\s*\d*[：:]\s*/, "")
    .replace(/\s*(线索|提示|小提示)\s*[：:].*$/i, "")
    .trim()
    .slice(0, 96);
}

function normalizeQuestionText(text) {
  return cleanChoiceQuestion(text)
    .replace(/[，,。.!！?？：:\s"'“”‘’]/g, "")
    .toLowerCase();
}

function removeDuplicateQuestionNearGroup(group, question) {
  const target = normalizeQuestionText(question);
  if (!target) return;
  let previous = group.previousElementSibling;
  let hops = 0;
  while (previous && hops < 3) {
    if (previous.classList?.contains("choice-prompt")) {
      previous = previous.previousElementSibling;
      hops += 1;
      continue;
    }
    const wholeText = normalizeQuestionText(previous.innerText || previous.textContent || "");
    if (wholeText === target) {
      previous.remove();
      return;
    }
    const candidates = Array.from(previous.querySelectorAll("h1, h2, h3, h4, strong, .question-title"));
    const duplicate = candidates.find((node) => normalizeQuestionText(node.innerText || node.textContent || "") === target);
    if (duplicate) {
      duplicate.remove();
      if (!cleanChoiceQuestion(previous.innerText || previous.textContent || "")) previous.remove();
      return;
    }
    previous = previous.previousElementSibling;
    hops += 1;
  }
}

function getChoicePromptQuestion(group) {
  if (group.dataset.question) return cleanChoiceQuestion(group.dataset.question);
  if (group.classList.contains("route-grid")) return "请先试飞路线，比较哪条真正更省时。";

  let previous = group.previousElementSibling;
  let hops = 0;
  while (previous && hops < 4) {
    if (!previous.classList?.contains("choice-prompt")) {
      const text = cleanChoiceQuestion(previous.innerText || previous.textContent || "");
      if (/[？?]|为什么|哪个|多久|原因|方案|判断|选择/.test(text)) return text;
    }
    previous = previous.previousElementSibling;
    hops += 1;
  }

  const parent = group.closest(".sample-card, .mineral-card, .station-builder, .mission-panel, .route-panel, .quiz-panel, .modal");
  const heading = parent?.querySelector("h3, h2");
  const headingText = cleanChoiceQuestion(heading?.innerText || heading?.textContent || "");
  if (headingText && /[？?]|选择题|任务|测试|方案|判断|路线/.test(headingText)) return headingText;
  return "";
}

function handleSpeechButton(button) {
  const action = button.dataset.speechAction;
  if (action === "stop") {
    stopSpeech();
    return;
  }
  const owner = button.closest("[data-speech-enhanced='true']");
  const text = owner ? getReadableText(owner) : speechItems.get(button.dataset.speechId) || "";
  if (!text) return;
  if (activeSpeechButton === button) {
    stopSpeech();
  } else {
    startSpeech(text, button);
  }
}

const QUESTION_ACTIONS = new Set([
  "chooseLightTime",
  "chooseFlareCause",
  "chooseFlareTravel",
  "chooseFlareImpact",
  "chooseFlareAction",
  "chooseRoute",
  "chooseWebbConclusion",
  "chooseL3",
  "chooseStationReason",
  "matchL4",
  "chooseL5Transfer",
  "chooseXihePrediction",
  "matchL5",
  "answerQuiz",
]);

function getRecommendedNextActions() {
  const actions = new Set();
  const screen = state.screen;
  const add = (action) => {
    if (action) actions.add(action);
  };

  if (screen === "intro") {
    const launch = getLaunchStage();
    if (isIntroVideoBlocking()) return actions;
    const flowDone = launch.index >= LAUNCH_FLOW.length - 1 && !launch.animating;
    if (flowDone) add("skipIntro");
    else if (!launch.animating) add("advanceLaunch");
    return actions;
  }

  if (screen === "modeSelect") {
    const learned = state.flags.gravityIntroLearned || getGravityRecords().length >= GRAVITY_POINT_LABELS.length;
    add(learned ? "startTask" : "replayGravityIntro");
  }
  if (screen === "gravityIntro") {
    const experiment = getGravityExperiment();
    const records = getGravityRecords();
    const nextTarget = nextGravityTargetLabel();
    const allDone = records.length >= GRAVITY_POINT_LABELS.length;
    const targetMatched = !allDone && experiment.nearest.label === nextTarget;
    if (allDone || (experiment.score > 0.86 && targetMatched)) add("recordBalance");
  }

  if (screen === "l1a") {
    const progress = runtime.measureStarted ? clamp((performance.now() - runtime.counterStart) / 2200, 0, 1) : 0;
    if (!runtime.measureStarted) add("startMeasure");
    else if (progress >= 1 && runtime.l1LightChoice === "5s" && !state.flags.lightEggDone) add("showLightEgg");
    else if (progress >= 1 && runtime.l1LightChoice === "5s" && state.flags.lightEggDone) add("recordL1A");
  }

  if (screen === "l1b") {
    if (!runtime.flareAnimationStarted) add("startFlareAnimation");
    else if (runtime.flareTravelChoice === "radiation-8m20s" && !runtime.flareImpactSim) add("runFlareImpactSim");
    else if (runtime.flareImpactChoice === "protect-earth" && !runtime.flareRecorded) add("recordFlare");
    else if (runtime.flareRecorded && runtime.flareImpactChoice === "protect-earth") add("sendFlareReport");
  }

  if (screen === "l2Route") {
    const trials = Array.isArray(state.flags.l2RouteTrials) ? state.flags.l2RouteTrials : [];
    if (trials.length >= Object.keys(L2_ROUTE_INFO).length && !state.flags.slingshotDone) add("showSlingshotEgg");
  }

  if (screen === "l2Task") {
    const photos = runtime.webbPhotos || [];
    const nextPhoto = WEBB_OBSERVATIONS.find((item) => !photos.includes(item.id));
    if (nextPhoto) add("captureWebbPhoto");
    else if (runtime.webbConclusion === "shade") add("recordSpectrum");
  }

  if (screen === "l3" && runtime.l3Choice === "go" && !runtime.l3SignalTest) add("runL3Signal");
  if (screen === "l4Intro") add("startL4");
  if (screen === "l5Intro") add("startL5");

  if (screen === "l4Field") {
    sanitizeL4Progress();
    sanitizeStationProgress();
    const sample = getPendingL4Sample();
    const allMatched = L4_ASTEROIDS.every((a) => state.l4.matched.includes(a.id));
    const canBuild = allMatched && state.l4.stationReason && !state.flags.stationBuilt;
    if (!sample && !allMatched) add("collect");
    else if (canBuild && !state.l4.stationBuildStarted) add("build");
    else if (isStationRefuelReady()) add("collect");
    else if (state.l4.stationBuildStarted && !state.flags.stationBuilt) add("installStationModule");
  }

  if (screen === "l5Field") {
    sanitizeL5Progress();
    if (!state.completed.l5a) {
      if (state.l5.transferPlan && state.l5.transferPlan !== "slingshot") add("resetL5Transfer");
      else if (state.l5.transferPlan === "slingshot") add("applyL5Correction");
    } else if (!state.completed.l5b) {
      const done = new Set(state.l5.xiheSteps || []);
      if (!state.l5.xiheDeployed) add("startXiheMission");
      else if (!done.has("photo")) add("xiheTrack");
      else if (!done.has("magnet")) add("measureXiheField");
      else if (!done.has("heart")) add("activateXiheHighEnergy");
      else if (state.l5.prediction === "active-region") add("sendXiheWarning");
    }
  }

  if (screen === "quiz" && runtime.quiz?.answered) add("nextQuiz");
  if (screen === "celebration") add("showNusepThanks");
  return actions;
}

function enhanceInteractionGuidance(container) {
  if (!container) return;
  const recommendedNextActions = getRecommendedNextActions();
  const buttons = Array.from(container.querySelectorAll("button[data-action], button[data-modal-action]"));
  buttons.forEach((button) => {
    button.classList.remove("next-step-button");
    const action = button.dataset.action || "";
    const isQuestion = QUESTION_ACTIONS.has(action)
      || button.classList.contains("answer-button")
      || button.classList.contains("route-button")
      || button.classList.contains("match-slot")
      || action.startsWith("choose");
    if (isQuestion) {
      button.classList.add("question-choice");
      return;
    }
    const isNextStep = !button.disabled && !button.hasAttribute("data-modal-action") && recommendedNextActions.has(action);
    if (isNextStep) button.classList.add("next-step-button");
  });

  const questionGroups = Array.from(container.querySelectorAll(".choice-grid, .route-grid, .answer-grid, .match-grid"));
  questionGroups.forEach((group) => {
    if (!group.querySelector(".question-choice")) return;
    const question = getChoicePromptQuestion(group);
    removeDuplicateQuestionNearGroup(group, question);
    if (group.previousElementSibling?.classList?.contains("choice-prompt")) return;
    const prompt = document.createElement("div");
    prompt.className = "choice-prompt";
    prompt.textContent = question ? `请做出你的选择：${question}` : "请做出你的选择";
    group.insertAdjacentElement("beforebegin", prompt);
  });
}

function renderUICore() {
  renderHud();
  renderActions();
  const screen = state.screen;
  uiLayer.dataset.screen = screen;

  if (screen === "intro") {
    const launch = getLaunchStage();
    const flowDone = launch.index >= LAUNCH_FLOW.length - 1 && !launch.animating;
    const videoBlocking = isIntroVideoBlocking();
    const launchActionText = LAUNCH_FLOW[launch.index]?.button || "继续下一步";
    const currentLaunchLabel = LAUNCH_FLOW_LABELS[launch.index] || (launch.stage.label || launch.stage.title).replace(/^流程：/, "");
    const introTip = launch.animating
        ? `正在演示：${launch.stage.title}。等演示完成后，再点击下一步。`
        : videoBlocking
          ? "请先播放左侧有声开场动画，或跳过动画直接开启探秘。"
          : flowDone
          ? "发射流程完成。下一步：点击“进入太空”，进入拉格朗日点任务区。"
          : `下一步：${launchActionText}。真实发射要按流程：进舱、检查、倒计时、点火、转弯、入轨。`;
    const primaryLaunchButton = videoBlocking
      ? `<button class="primary-button" disabled>请先播放或跳过动画</button>`
      : flowDone
      ? `<button class="primary-button" data-action="skipIntro">进入太空</button>`
      : `<button class="primary-button" data-action="advanceLaunch" ${launch.animating ? "disabled" : ""}>${launch.animating ? "演示中..." : LAUNCH_FLOW[launch.index].button}</button>`;
    uiLayer.innerHTML = `
      <section class="panel mission-panel launch-panel mission-top-right">
        <h1>元旦号探秘拉格朗日点</h1>
        ${cartoonTip(introTip, "宸宸")}
        <div class="launch-step">
          <span>${currentLaunchLabel}</span>
          <strong>${launch.stage.title}</strong>
          <p>${launch.stage.body}</p>
        </div>
        <div class="launch-principle">
          <span>飞行原理</span>
          <p>${launch.step.principle}</p>
        </div>
        <div class="launch-track">
          ${LAUNCH_FLOW.map((step, index) => {
            const shortLabel = LAUNCH_FLOW_LABELS[index] || step.stage.title;
            const fullLabel = (step.stage.label || step.stage.title || shortLabel).replace(/^流程：/, "");
            return `
              <span class="${index <= launch.index ? "active" : ""} ${index === launch.index ? "current" : ""}" ${index === launch.index ? "aria-current=\"step\"" : ""} aria-label="流程：${fullLabel}" title="流程：${fullLabel}">
                <b>${shortLabel}</b>
              </span>
            `;
          }).join("")}
        </div>
        <div class="meter"><span style="width:${Math.round(launch.progress * 100)}%"></span></div>
        <div class="button-row">
          <button class="secondary-button" data-action="showLaunchCard">轨道说明</button>
          ${primaryLaunchButton}
          <button class="secondary-button" data-action="reset">重新开始</button>
        </div>
      </section>
    `;
    return;
  }

  if (screen === "overview") {
    uiLayer.innerHTML = `
      <section class="panel compact">
        <h2>我们的拉格朗日点计划</h2>
        <p>正在标出 L1、L2、L3、L4、L5 五个位置。</p>
        <div class="meter"><span style="width:${clamp(elapsed() / 20, 0, 100)}%"></span></div>
      </section>
    `;
    return;
  }

  if (screen === "modeSelect") {
    const progress = Object.values(state.completed).filter(Boolean).length;
    const passed = state.completed.quiz;
    const gravityLearned = state.flags.gravityIntroLearned || getGravityRecords().length >= GRAVITY_POINT_LABELS.length;
    uiLayer.innerHTML = `
      <section class="panel wide">
        <h1>元旦号任务中心</h1>
        <p class="lead">继续帮助地球基地完成拉格朗日点计划。</p>
        <button class="choice-button task-entry-card gravity-entry-card ${gravityLearned ? "learned" : "next-step-button"}" data-action="replayGravityIntro">
          <span class="button-title">学习三体平衡实验</span>
          <span class="button-desc">${gravityLearned ? "已完成学习，可随时重看 L1-L5 位置。" : "先看宸宸讲什么是拉格朗日点，再点 L1-L5 认识它们在日地系统里的位置。"}</span>
        </button>
        <button class="choice-button task-entry-card ${gravityLearned ? "next-step-button" : "task-wait-card"}" data-action="startTask">
          <span class="button-title">${passed ? "选择关卡重玩" : "拉格朗日点任务执行模式"}</span>
          <span class="button-desc">${gravityLearned ? (passed ? "通关后可回到任意 L1-L5 关卡重新挑战。" : "已完成三体平衡实验，现在按顺序执行 L1-L5 任务。") : "请先完成上方三体平衡实验，再开始正式任务。"}</span>
        </button>
        <div class="status-grid">
          <div class="status-item"><span class="status-label">任务进度</span><span class="status-value">${progress}/9</span></div>
          <div class="status-item"><span class="status-label">自由探索模式</span><span class="status-value">后续开发</span></div>
          <div class="status-item"><span class="status-label">徽章</span><span class="status-value">${state.badges.length}</span></div>
        </div>
        <p class="coming-soon-note">自由探索模式还没开发完成，当前先进入任务执行模式学习和闯关。</p>
        <div class="button-row">
          <button class="secondary-button" data-action="replayIntro">重看开场动画</button>
          <button class="secondary-button" data-action="notebook">打开科学徽章</button>
          <button class="secondary-button" data-action="reset">清空存档重玩</button>
        </div>
      </section>
    `;
    return;
  }

  if (screen === "missionReplay") {
    uiLayer.innerHTML = renderMissionReplayPanel();
    return;
  }

  if (screen === "gravityIntro") {
    const experiment = getGravityExperiment();
    const records = getGravityRecords();
    const nextTarget = nextGravityTargetLabel();
    const allDone = records.length >= GRAVITY_POINT_LABELS.length;
    const targetMatched = !allDone && experiment.nearest.label === nextTarget;
    const canRecord = experiment.score > 0.86 && targetMatched;
    const driftPercent = Math.round((1 - experiment.score) * 100);
    const sliderValue = Math.max(0, GRAVITY_POINT_LABELS.indexOf(experiment.nearest.label));
    const lessonLabel = runtime.gravity?.lessonLabel || nextTarget || "L1";
    const guidance = allDone
      ? "五个点都已打勾，可以进入 L1 任务。"
      : canRecord
        ? `${nextTarget} 已经进入稳定区，点击高亮记录按钮。`
        : experiment.nearest.label === nextTarget
          ? `继续微调到 ${nextTarget} 的发光圈中心，让平衡雷达变绿。`
          : `当前靠近 ${experiment.nearest.label}，本轮目标是 ${nextTarget}。请先完成当前目标。`;
    const gravityFeedback = canRecord || allDone ? "" : (runtime.gravity?.hint || experiment.message);
    uiLayer.innerHTML = `
      <section class="panel mission-panel gravity-panel mission-top-right" data-speech-enhanced="true">
        <h2>三体平衡实验</h2>
        <p>先认识位置，再拖动探测器找平衡点。</p>
        ${renderGravityKnowledgeCard(lessonLabel, nextTarget)}
        <div class="gravity-slider-card">
          <label for="gravitySlider">定位滑钮：目标 ${nextTarget || "全部完成"}，已记录 ${records.length}/5</label>
          <small class="gravity-slider-hint">最近位置：${experiment.nearest.label}。拖到黄色目标点，雷达变绿后记录。</small>
          <input id="gravitySlider" class="gravity-slider" type="range" min="0" max="4" step="1" value="${sliderValue}" data-gravity-slider>
          <div class="gravity-slider-labels">
            ${GRAVITY_POINT_LABELS.map((label, index) => `<span class="${records.includes(label) ? "done" : label === nextTarget ? "current" : ""}"><small>${index + 1}</small>${label}${records.includes(label) ? " ✓" : ""}</span>`).join("")}
          </div>
        </div>
        <div class="balance-readout ${canRecord ? "ready" : ""}">
          <span>平衡雷达</span>
          <strong>${Math.round(experiment.score * 100)}%</strong>
          <small>${guidance} 漂移需要修正：${driftPercent}%</small>
          <div class="meter"><span style="width:${Math.round(experiment.score * 100)}%"></span></div>
        </div>
        <div class="button-row">
          <button class="primary-button" data-action="recordBalance" ${canRecord || allDone ? "" : "disabled"}>${allDone ? "进入 L1 任务" : canRecord ? `记录 ${nextTarget}` : `先找到 ${nextTarget}`}</button>
          <button class="secondary-button" data-action="showLagrangeCard">查看定义</button>
        </div>
        ${gravityFeedback ? `<div class="feedback error">${gravityFeedback}</div>` : ""}
      </section>
    `;
    return;
  }

  if (screen === "l1Flight") {
    const speed = runtime.ship ? Math.hypot(runtime.ship.vx, runtime.ship.vy) * 10000 : 0;
    const dist = runtime.ship ? distance(runtime.ship, POINTS.l1) * 100 : 0;
    uiLayer.innerHTML = `
      <section class="panel mission-panel mission-top-right">
        <h2>任务一：前往 L1 点</h2>
        <p>用方向键或 WASD 控制元旦号。靠近 L1 时要慢下来，速度太快会冲过目标。</p>
        <div class="status-grid">
          <div class="status-item"><span class="status-label">距离 L1</span><span class="status-value">${dist.toFixed(1)}</span></div>
          <div class="status-item"><span class="status-label">速度</span><span class="status-value">${speed.toFixed(2)}</span></div>
          <div class="status-item"><span class="status-label">稳定校准</span><span class="status-value">${Math.round((runtime.dockTimer || 0) * 100)}%</span></div>
        </div>
        ${runtime.hint ? `<div class="feedback">${runtime.hint}</div>` : ""}
      </section>
    `;
    return;
  }

  if (screen === "l1a") {
    const progress = runtime.measureStarted ? clamp((performance.now() - runtime.counterStart) / 2200, 0, 1) : 0;
    const value = Math.round(progress * 1500000);
    const lightReady = runtime.l1LightChoice === "5s";
    const measureDone = progress >= 1;
    const lightEggDone = !!state.flags.lightEggDone;
    const choiceDisabled = measureDone ? "" : "disabled";
    const l1aPrimaryAction = !runtime.measureStarted
      ? `<button class="secondary-button" data-action="startMeasure">启动测距</button>`
      : measureDone && lightReady && !lightEggDone
        ? `<button class="secondary-button easter-button" data-action="showLightEgg">隐藏彩蛋：宸宸要不要打开光速秘密？</button>`
        : measureDone && lightReady && lightEggDone
          ? `<button class="primary-button" data-action="recordL1A">记录数据</button>`
          : "";
    uiLayer.innerHTML = `
      <section class="panel mission-panel mission-top-right">
        <h2>L1-A：测距仪</h2>
        <p>先启动测距仪，观察左侧放大的 L1-地球测距动画，再自己计算光行时间。</p>
        ${cartoonTip("光速约每秒 299,792 公里，也可以先记成每秒约 30 万公里。先自己估算，再做选择。")}
        <div class="status-grid">
          <div class="status-item"><span class="status-label">测距读数</span><span class="status-value">${value.toLocaleString("zh-CN")} 公里</span></div>
          <div class="status-item"><span class="status-label">光行时间</span><span class="status-value">${lightReady ? "约 5 秒" : "待判断"}</span></div>
        </div>
        ${l1aPrimaryAction ? `<div class="button-row l1a-primary-row">${l1aPrimaryAction}</div>` : ""}
        <div class="light-time-question">
          <small>${measureDone ? "请根据测距读数和光速知识自己判断，不要急着看结果。" : "先点击“启动测距”，等左侧测距动画完成后再选择。"}</small>
        </div>
        <div class="choice-grid mini-grid" data-question="从 L1 到地球，光大约需要几秒？">
          <button class="choice-button ${runtime.l1LightChoice === "5min" ? "selected-choice" : ""}" data-action="chooseLightTime" data-choice="5min" ${choiceDisabled}>
            <span class="button-title">约 5 分钟</span>
            <span class="button-desc">分钟级选项</span>
          </button>
          <button class="choice-button ${runtime.l1LightChoice === "5s" ? "selected-choice" : ""}" data-action="chooseLightTime" data-choice="5s" ${choiceDisabled}>
            <span class="button-title">约 5 秒</span>
            <span class="button-desc">秒级选项</span>
          </button>
          <button class="choice-button ${runtime.l1LightChoice === "5h" ? "selected-choice" : ""}" data-action="chooseLightTime" data-choice="5h" ${choiceDisabled}>
            <span class="button-title">约 5 小时</span>
            <span class="button-desc">小时级选项</span>
          </button>
        </div>
        ${runtime.l1LightChoice && !lightReady ? `<div class="feedback error">再检查单位：距离用公里，光速用公里/秒，再估算一次。</div>` : ""}
      </section>
    `;
    return;
  }

  if (screen === "l1b") {
    const animationOn = !!runtime.flareAnimationStarted;
    const flareElapsed = animationOn ? Math.max(0, performance.now() - runtime.flareStart) : 0;
    const burstLeft = animationOn ? Math.max(0, 6 - Math.floor(flareElapsed / 1000)) : 6;
    const causeReady = runtime.flareCauseChoice === "magnetic";
    const travelReady = runtime.flareTravelChoice === "radiation-8m20s";
    const simProgress = runtime.flareImpactSim ? clamp((performance.now() - runtime.flareImpactStart) / 4200, 0, 1) : 0;
    const simDone = simProgress >= 1;
    const impactReady = runtime.flareImpactChoice === "protect-earth";
    const reportReady = runtime.flareRecorded && impactReady;
    uiLayer.innerHTML = `
      <section class="panel mission-panel mission-top-right">
        <h2>L1-B：监测太阳活动</h2>
        <p>飞船面向太阳，监测面板发现活动区突然增亮。先看动画理解耀斑，再计算到达时间，最后模拟它对地球的影响。</p>
        ${cartoonTip("耀斑预警不是只写数字。要知道它为什么爆发、什么先到地球、地球基地该保护什么。", "元旦号")}
        ${renderFlareKnowledgeCard(animationOn, flareElapsed)}
        <div class="status-grid">
          <div class="status-item"><span class="status-label">耀斑动画</span><span class="status-value">${animationOn ? burstLeft > 0 ? `倒计时 ${burstLeft}s` : "已爆发" : "待播放"}</span></div>
          <div class="status-item"><span class="status-label">原因判断</span><span class="status-value">${causeReady ? "磁重联" : "待判断"}</span></div>
          <div class="status-item"><span class="status-label">到达计算</span><span class="status-value">${travelReady ? "8 分 20 秒" : "待计算"}</span></div>
          <div class="status-item"><span class="status-label">地球影响</span><span class="status-value">${impactReady ? "已处理" : simDone ? "待选择" : "待模拟"}</span></div>
        </div>
        ${animationOn ? renderFlareCauseQuiz(causeReady) : ""}
        ${causeReady ? renderFlareTravelQuiz(travelReady) : ""}
        ${travelReady ? renderFlareImpactSimulator(simProgress, simDone) : ""}
        ${simDone ? `
          <div class="choice-grid mini-grid" data-question="太阳耀斑影响到地球时，地球基地应该怎么处理？">
            <button class="choice-button" data-action="chooseFlareImpact" data-choice="ignore">
              <span class="button-title">继续正常运行，不用通知</span>
              <span class="button-desc">一种不改变地面工作的方案</span>
            </button>
            <button class="choice-button" data-action="chooseFlareImpact" data-choice="protect-earth">
              <span class="button-title">卫星进入安全模式，电网加强值班</span>
              <span class="button-desc">一种提前启动防护的方案</span>
            </button>
            <button class="choice-button" data-action="chooseFlareImpact" data-choice="asteroid">
              <span class="button-title">立刻去小行星挖矿</span>
              <span class="button-desc">一种转向资源任务的方案</span>
            </button>
          </div>
        ` : ""}
        ${runtime.flareCauseChoice && !causeReady ? `<div class="feedback error">再看磁力线：耀斑主要来自太阳活动区磁场突然重连，不是小行星撞太阳。</div>` : ""}
        ${runtime.flareTravelChoice && !travelReady ? `<div class="feedback error">再判断一次：强光和 X 射线按光速传播，不要和慢得多的粒子云混在一起。</div>` : ""}
        ${runtime.flareImpactChoice && !impactReady ? `<div class="feedback error">耀斑和太阳风暴会影响通信、卫星、航天员和电网，地球基地需要提前防护。</div>` : ""}
        ${runtime.hint ? `<div class="feedback ${runtime.hint.includes("再") || runtime.hint.includes("不能") ? "error" : ""}">${runtime.hint}</div>` : ""}
        <div class="button-row">
          <button class="primary-button" data-action="startFlareAnimation" ${animationOn ? "disabled" : ""}>播放耀斑动画</button>
          <button class="secondary-button" data-action="runFlareImpactSim" ${travelReady && !runtime.flareImpactSim ? "" : "disabled"}>运行地球影响模拟</button>
          <button class="secondary-button" data-action="recordFlare" ${impactReady && !runtime.flareRecorded ? "" : "disabled"}>记录观测数据</button>
          <button class="primary-button" data-action="sendFlareReport" ${reportReady ? "" : "disabled"}>生成太阳活动报告</button>
          <button class="secondary-button" data-action="flareInfo">知识卡片</button>
        </div>
      </section>
    `;
    return;
  }

  if (screen === "l2Route") {
    const disabled = runtime.routeAnim ? "disabled" : "";
    const trials = Array.isArray(state.flags.l2RouteTrials) ? state.flags.l2RouteTrials : [];
    const allRoutesDone = trials.length >= Object.keys(L2_ROUTE_INFO).length;
    const routeButton = (route) => {
      const info = L2_ROUTE_INFO[route];
      const done = trials.includes(route);
      const active = runtime.routeAnim?.route === route;
      const status = done ? " ✓" : active ? "（飞行中）" : "";
      const desc = done
        ? `${info.desc} 实测模拟用时：${info.time}。`
        : active
          ? "元旦号正在沿这条路线飞行，抵达后才会显示用时。"
          : `${info.desc} 点击试飞，飞完再看模拟结果。`;
      return `
        <button class="route-button" data-action="chooseRoute" data-route="${route}" ${disabled || done ? "disabled" : ""}>
          <span class="button-title">${info.name.replace("线", "色路线")}${status}</span>
          <span class="button-desc">${desc}</span>
        </button>
      `;
    };
    uiLayer.innerHTML = `
      <section class="panel route-panel">
        <h2>从 L1 到 L2：路线实验</h2>
        <p>元旦号请注意：太空出行准则是“耗能最少、能量最优、顺势而行”。请把三条路线都飞一遍，比较到达时间。</p>
        ${cartoonTip("宸宸，别只选看起来最短的线。太空里常常要顺势借力，试完三条路才知道哪条最聪明。", "元旦号")}
        <div class="status-grid">
          <div class="status-item"><span class="status-label">已飞路线</span><span class="status-value">${trials.length}/3</span></div>
          <div class="status-item"><span class="status-label">隐藏彩蛋</span><span class="status-value">${trials.length >= 3 ? "已解锁" : "待解锁"}</span></div>
        </div>
        <div class="route-grid">
          ${routeButton("direct")}
          ${routeButton("earth")}
          ${routeButton("moon")}
        </div>
        ${runtime.routeFeedback ? `<div class="feedback ${runtime.routeFeedback.includes("再试") ? "error" : ""} ${allRoutesDone ? "route-final-question" : ""}">${runtime.routeFeedback}</div>` : ""}
        ${allRoutesDone && !state.flags.slingshotDone ? `
          <div class="button-row">
            <button class="primary-button" data-action="showSlingshotEgg">我想知道原因：打开隐藏彩蛋</button>
          </div>
        ` : ""}
      </section>
    `;
    return;
  }

  if (screen === "l2Approach") {
    const speed = runtime.ship ? Math.hypot(runtime.ship.vx, runtime.ship.vy) * 10000 : 0;
    const dist = runtime.ship ? distance(runtime.ship, runtime.target) * 100 : 0;
    uiLayer.innerHTML = `
      <section class="panel mission-panel mission-top-left">
        <h2>任务二：抵达 L2 点</h2>
        <p>远处出现詹姆斯·韦伯太空望远镜。缓慢靠近它，完成会合。</p>
        <div class="status-grid">
          <div class="status-item"><span class="status-label">距离望远镜</span><span class="status-value">${dist.toFixed(1)}</span></div>
          <div class="status-item"><span class="status-label">速度</span><span class="status-value">${speed.toFixed(2)}</span></div>
        </div>
        ${runtime.hint ? `<div class="feedback">${runtime.hint}</div>` : ""}
      </section>
    `;
    return;
  }

  if (screen === "l2Task") {
    const photos = runtime.webbPhotos || [];
    const nextPhoto = WEBB_OBSERVATIONS.find((item) => !photos.includes(item.id));
    const allPhotos = photos.length >= WEBB_OBSERVATIONS.length;
    const conclusionReady = runtime.webbConclusion === "shade";
    uiLayer.innerHTML = `
      <section class="panel mission-panel mission-top-left">
        <h2>L2：韦伯深空摄影任务</h2>
        <p>与詹姆斯·韦伯太空望远镜会合后，连续拍摄 5 张真实韦伯照片，并读懂每张照片的科学内容。</p>
        ${cartoonTip("真正的韦伯有金色六边形主镜和巨大的银色遮阳板。每拍一张，都要先回答它在看什么。")}
        <div class="status-grid">
          <div class="status-item"><span class="status-label">已拍照片</span><span class="status-value">${photos.length}/5</span></div>
          <div class="status-item"><span class="status-label">L2 原因</span><span class="status-value">${conclusionReady ? "已掌握" : "待判断"}</span></div>
        </div>
        <div class="webb-strip">
          ${WEBB_OBSERVATIONS.map((item, index) => `
            <button class="webb-thumb ${photos.includes(item.id) ? "seen" : ""}" data-action="reviewWebbPhoto" data-id="${item.id}" ${photos.includes(item.id) ? "" : "disabled"}>
              <img src="${item.file}" alt="${item.title}" />
              <span>${index + 1}</span>
            </button>
          `).join("")}
        </div>
        ${allPhotos ? `
          <div class="choice-grid mini-grid" data-question="为什么 L2 适合詹姆斯·韦伯太空望远镜长期深空观测？">
            <button class="choice-button" data-action="chooseWebbConclusion" data-choice="shade">
              <span class="button-title">稳定、低温、便于持续观测</span>
              <span class="button-desc">一种关于观测条件的判断</span>
            </button>
            <button class="choice-button" data-action="chooseWebbConclusion" data-choice="mine">
              <span class="button-title">L2 最适合挖矿</span>
              <span class="button-desc">一种关于资源开发的判断</span>
            </button>
          </div>
        ` : ""}
        ${runtime.hint ? `<div class="feedback ${runtime.hint.includes("再想") ? "error" : ""}">${runtime.hint}</div>` : ""}
        <div class="button-row">
          <button class="primary-button" data-action="captureWebbPhoto" ${nextPhoto ? "" : "disabled"}>${nextPhoto ? `拍摄第 ${photos.length + 1} 张` : "5 张照片已拍完"}</button>
          <button class="secondary-button" data-action="recordSpectrum" ${allPhotos && conclusionReady ? "" : "disabled"}>整理观测报告</button>
        </div>
      </section>
    `;
    return;
  }

  if (screen === "l3") {
    const noisy = runtime.l3Choice === "go" ? "noise" : "";
    uiLayer.innerHTML = `
      <section class="panel route-panel ${noisy}">
        <h2>任务三：L3 神秘对跖点</h2>
        <p>L3 在太阳另一侧。请选择探险方案，观察通信结果。</p>
        ${cartoonTip("科学探险也包括判断风险。先用信号实验验证能不能联系上。", "地球基地")}
        <div class="choice-grid" data-question="你要派元旦号实地尝试 L3，还是先做通信模拟？">
          <button class="choice-button" data-action="chooseL3" data-choice="go" ${runtime.l3Choice ? "disabled" : ""}>
            <span class="button-title">实地尝试</span>
            <span class="button-desc">派元旦号飞向 L3，观察信号变化。</span>
          </button>
          <button class="choice-button" data-action="chooseL3" data-choice="study" ${runtime.l3Choice ? "disabled" : ""}>
            <span class="button-title">先做模拟</span>
            <span class="button-desc">在地球基地运行通信模型。</span>
          </button>
        </div>
        ${runtime.l3Choice === "study" ? `
          <div class="button-row">
            <button class="primary-button" data-action="runL3Signal">发射模拟无线电信号</button>
          </div>
        ` : ""}
        ${runtime.l3Feedback ? `<div class="feedback">${runtime.l3Feedback}</div>` : ""}
      </section>
    `;
    return;
  }

  if (screen === "l4Intro") {
    uiLayer.innerHTML = `
      <section class="panel mission-panel mission-top-right">
        <h2>任务四：L4 真实特洛伊目标</h2>
        <p>日地 L4 附近已经发现过 2010 TK7 和 2020 XL5。进入后做飞掠观测、轨道判断和元素基础题。</p>
        <div class="button-row">
          <button class="primary-button" data-action="startL4">开始真实目标观测</button>
          <button class="secondary-button" data-action="l4Info">查看知识卡片</button>
        </div>
      </section>
    `;
    return;
  }

  if (screen === "l4Field") {
    uiLayer.innerHTML = renderL4Panel();
    return;
  }

  if (screen === "l5Intro") {
    uiLayer.innerHTML = `
      <section class="panel mission-panel mission-top-right">
        <h2>任务五：L5 太阳侦探计划</h2>
        <p>这一次不采冰、不挖矿。元旦号要从地球出发，用引力弹弓和微弱轨道修正，在 800 天内抵达 L5，然后协助羲和二号做空间天气预警。</p>
        ${cartoonTip("L5 尾随地球约 60°，像提前站到侧面看太阳。先选轨道方案，再做太阳侦探任务。", "元旦号")}
        <div class="button-row">
          <button class="primary-button" data-action="startL5">进入 L5 区域</button>
        </div>
      </section>
    `;
    return;
  }

  if (screen === "l5Field") {
    uiLayer.innerHTML = renderL5Panel();
    return;
  }

  if (screen === "quiz") {
    uiLayer.innerHTML = renderQuizPanel();
    return;
  }

  if (screen === "celebration") {
    uiLayer.innerHTML = `
      <section class="panel mission-panel celebration-panel mission-top-right">
        <h1>NuSEP《三体问题仿真》实验</h1>
        <p class="lead">元旦号的 L1-L5 任务受这个实验启发：先在真实仿真里理解三体运动，再把知识改成孩子能操作的探险。</p>
        <button class="source-credit nusep-next-card" data-action="showNusepThanks" type="button" aria-label="查看 NuSEP 三体问题仿真实验">
          <img src="assets/nusep-three-body.png" alt="NuSEP 三体问题仿真实验截图">
          <span>
            <strong>点击查看 NuSEP《三体问题仿真》实验</strong>
            <small>推荐继续从真实仿真里观察拉格朗日点。</small>
          </span>
        </button>
    <div class="choice-grid" data-question="请选择一个关卡重新挑战。">
          <button class="choice-button" data-action="missionReplay">
            <span class="button-title">选择关卡重玩</span>
            <span class="button-desc">回到 L1-L5 任意任务重新挑战。</span>
          </button>
          <button class="choice-button" data-action="continueExplore">
            <span class="button-title">自由探索模式</span>
            <span class="button-desc">后续再设置，敬请期待。</span>
          </button>
        </div>
      </section>
    `;
    return;
  }

  if (screen === "freeExplore") {
    uiLayer.innerHTML = `
      <section class="panel wide">
        <h1>自由探索模式</h1>
        <p class="lead">后续再设置，敬请期待。现在可以回到任务执行模式选择关卡重玩。</p>
        <div class="button-row">
          <button class="primary-button" data-action="missionReplay">选择关卡重玩</button>
          <button class="secondary-button" data-action="menu">返回主界面</button>
        </div>
      </section>
    `;
    return;
  }

  if (screen === "freePoint") {
    const label = runtime.data.point || "L1";
    uiLayer.innerHTML = `
      <section class="panel compact">
        <h2>${label} 自由探索</h2>
        <p>${freePointDescription(label)}</p>
        <div class="button-row">
          <button class="primary-button" data-action="freeExperiment" data-point="${label}">重复实验</button>
          <button class="secondary-button" data-action="freeExplore">返回五点地图</button>
        </div>
        ${runtime.hint ? `<div class="feedback">${runtime.hint}</div>` : ""}
      </section>
    `;
  }
}

function captureUiScrollState() {
  return {
    screen: uiLayer.dataset.screen || state.screen,
    panels: Array.from(uiLayer.querySelectorAll(".panel")).map((panel) => ({
      top: panel.scrollTop,
      left: panel.scrollLeft,
    })),
  };
}

function restoreUiScrollState(snapshot) {
  if (!snapshot || snapshot.screen !== state.screen) return;
  const panels = Array.from(uiLayer.querySelectorAll(".panel"));
  panels.forEach((panel, index) => {
    const saved = snapshot.panels[index];
    if (!saved) return;
    panel.scrollTop = Math.min(saved.top, Math.max(0, panel.scrollHeight - panel.clientHeight));
    panel.scrollLeft = saved.left;
  });
}

function renderUI() {
  const snapshot = captureUiScrollState();
  renderUICore();
  enhanceInteractionGuidance(uiLayer);
  enhanceSpeechControls(uiLayer);
  restoreUiScrollState(snapshot);
  syncHomeIntroVideo();
}

function canAutoRenderUI(now) {
  return !modalBackdrop.classList.contains("open")
    && !uiPointerActive
    && now - lastUiInteraction > 900;
}

function renderMissionReplayPanel() {
  const missions = [
    ["G", "三体平衡实验", "重新学习什么是拉格朗日点，点 L1-L5 看位置，再拖动探测器记录五个平衡点。"],
    ["L1", "测距与太阳活动预警", "重飞到 L1，复做测距和耀斑报告。"],
    ["L2", "引力弹弓与韦伯观测", "重新选择 L1 到 L2 的路线，并拍摄韦伯照片。"],
    ["L3", "太阳背后的通信实验", "重新尝试去或不去 L3 的科学决策。"],
    ["L4", "真实特洛伊目标与加油站", "重做 TK7、XL5、尘埃观测和加油站搭建。"],
    ["L5", "800 天轨道挑战与羲和二号", "重新规划去 L5 的轨道并完成太阳预警。"],
  ];
  return `
    <section class="panel wide">
      <h1>关卡重玩中心</h1>
      <p class="lead">你已经完成通关考核，可以在任务执行模式里选择任意关卡重新玩。重玩不会清空徽章和笔记。</p>
        <div class="choice-grid" data-question="通关后请选择下一步。">
        ${missions.map(([pointLabel, title, desc]) => `
          <button class="choice-button ${pointLabel === "G" ? "gravity-replay-card" : ""}" data-action="${pointLabel === "G" ? "replayGravityIntro" : "replayMission"}" data-point="${pointLabel}">
            <span class="button-title">${pointLabel === "G" ? title : `${pointLabel}：${title}`}</span>
            <span class="button-desc">${desc}</span>
          </button>
        `).join("")}
      </div>
      <div class="button-row">
        <button class="secondary-button" data-action="menu">返回任务中心</button>
        <button class="secondary-button" data-action="replayIntro">重看开场动画</button>
      </div>
    </section>
  `;
}

function renderFlareKnowledgeCard(animationOn, elapsedMs) {
  const activeIndex = animationOn ? clamp(Math.floor(elapsedMs / 1150), 0, FLARE_IMPACT_EVENTS.length - 1) : 0;
  return `
    <div class="flare-lesson">
      <div class="flare-snapshot" aria-label="太阳耀斑知识截图">
        <div class="mini-sun">
          <span class="sunspot one"></span>
          <span class="sunspot two"></span>
          <span class="mag-line a"></span>
          <span class="mag-line b"></span>
          <span class="flare-pop ${animationOn ? "active" : ""}"></span>
        </div>
        <div class="flare-arrows ${animationOn ? "active" : ""}">
          <span>光 / X 射线</span>
          <span>高能粒子</span>
          <span>CME 等离子体云</span>
        </div>
        <div class="mini-earth">地球</div>
      </div>
      <div class="flare-timeline">
        ${FLARE_IMPACT_EVENTS.map((event, index) => `
          <div class="flare-event ${index <= activeIndex ? "active" : ""}">
            <strong>${event.t} · ${event.title}</strong>
            <span>${event.desc}</span>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function renderFlareCauseQuiz(done) {
  if (done) {
    return `<div class="sample-card success-card"><h3>原因判断完成</h3><p>太阳活动区磁场线扭结并发生磁重联，储存的磁能快速释放，形成耀斑。</p></div>`;
  }
  return `
    <div class="sample-card">
      <h3>原因判断</h3>
      <div class="choice-grid mini-grid" data-question="太阳耀斑主要是什么原因引起的？">
        <button class="choice-button" data-action="chooseFlareCause" data-choice="asteroid">
          <span class="button-title">小行星撞到太阳</span>
          <span class="button-desc">一种外部事件的猜想</span>
        </button>
        <button class="choice-button" data-action="chooseFlareCause" data-choice="magnetic">
          <span class="button-title">磁场线扭结并重联</span>
          <span class="button-desc">一种太阳活动区内部过程的猜想</span>
        </button>
      </div>
    </div>
  `;
}

function renderFlareTravelQuiz(done) {
  if (done) {
    return `<div class="sample-card success-card"><h3>到达时间计算完成</h3><p>强光和 X 射线以光速传播：1.5 亿公里 ÷ 30 万公里/秒 = 500 秒，约 8 分 20 秒。</p></div>`;
  }
  return `
    <div class="sample-card">
      <h3>到达时间计算</h3>
      <p>请根据太阳到地球的距离和光速知识自己估算，再从下面选择最合理的时间尺度。</p>
      <div class="choice-grid mini-grid" data-question="强光 / X 射线多久到达地球？">
        <button class="choice-button" data-action="chooseFlareTravel" data-choice="particles-5s">
          <span class="button-title">约 5 秒</span>
          <span class="button-desc">秒级选项</span>
        </button>
        <button class="choice-button" data-action="chooseFlareTravel" data-choice="radiation-8m20s">
          <span class="button-title">约 8 分 20 秒</span>
          <span class="button-desc">分钟级选项</span>
        </button>
        <button class="choice-button" data-action="chooseFlareTravel" data-choice="cme-days">
          <span class="button-title">一定是 3 天</span>
          <span class="button-desc">天级选项</span>
        </button>
      </div>
    </div>
  `;
}

function renderFlareImpactSimulator(progress, done) {
  const width = Math.round(progress * 100);
  return `
    <div class="sample-card">
      <h3>地球影响模拟</h3>
      <p>${runtime.flareImpactSim ? done ? "模拟完成：地球向阳面先发生无线电扰动，随后卫星和电网进入防护流程。" : "正在加速播放强辐射抵达后的地球影响..." : "完成时间计算后，运行模拟，看耀斑爆发后会怎样影响地球。"}</p>
      <div class="impact-sim">
        <span class="${progress > 0.15 ? "active" : ""}">短波无线电噪声</span>
        <span class="${progress > 0.45 ? "active" : ""}">卫星姿态/电子设备风险</span>
        <span class="${progress > 0.7 ? "active" : ""}">电网和极光预警</span>
      </div>
      <div class="meter"><span style="width:${width}%"></span></div>
    </div>
  `;
}

function renderL4Panel() {
  sanitizeL4Progress();
  sanitizeStationProgress();
  const sample = getPendingL4Sample();
  const observed = getL4ObservedCount();
  const solved = getL4SolvedCount();
  const allMatched = L4_ASTEROIDS.every((a) => state.l4.matched.includes(a.id));
  const stationProgress = getStationBuildProgress();
  const inBuilder = state.l4.stationBuildStarted || state.flags.stationBuilt;
  const canBuild = allMatched && state.l4.stationReason && !state.flags.stationBuilt;
  const refuelReady = isStationRefuelReady();
  const refuelActive = Boolean(runtime.stationRefuelDemoStart);
  const stationText = state.flags.stationBuilt
    ? "深空加油站已建成"
    : refuelActive
      ? "正在给你控制的元旦号补给，请观察左侧对接口和燃料流动。"
      : refuelReady
        ? "第 8 步：请用方向键控制当前元旦号飞到加油站对接口，靠近后按 M 对接补给。"
    : allMatched && !state.l4.stationReason
      ? "先选择为什么 L4 适合建服务区。"
        : canBuild && !state.l4.stationBuildStarted
        ? "按 B 打开深空加油站建造台。"
        : canBuild
          ? "按真实空间站工程逻辑，先搭骨架和供电，再装热控、补给、对接口，最后给元旦号补给。"
        : "先完成 2010 TK7、2020 XL5 和尘埃计数器的识别题。";
  return `
    <section class="panel mission-panel field-panel mission-right">
      <h2>${inBuilder ? "L4-B：深空加油站建造台" : "L4-A：真实地球特洛伊观测"}</h2>
      <p>${inBuilder ? refuelReady || refuelActive ? "第 8 步请控制左侧这艘元旦号低速靠近对接口，完成一次真实的靠泊补给。" : "按顺序安装：中心桁架、核心舱、电推进太阳翼、散热器、补给舱、对接口、加注管线，最后让元旦号靠泊补给。" : "靠近 TK7、XL5 或尘埃区后按 M。元旦号会做飞掠拍照、光谱训练和尘埃计数，不把未知成分说成已经采样确认。"}</p>
      ${cartoonTip(inBuilder ? "工程也要讲科学：每个模块都有用途，空间站不是一点击就凭空完成。" : "真实科学很诚实：能确认轨道就说轨道，成分不确定就用“光谱读数”和“还需观测”。")}
      <div class="status-grid">
        <div class="status-item"><span class="status-label">已观测目标</span><span class="status-value">${observed}/3</span></div>
        <div class="status-item"><span class="status-label">已完成题</span><span class="status-value">${solved}/3</span></div>
        <div class="status-item"><span class="status-label">建造进度</span><span class="status-value">${stationProgress.done}/${stationProgress.total}</span></div>
      </div>
      ${sample ? renderSampleMatch(sample) : ""}
      ${allMatched && !state.l4.stationReason && !state.flags.stationBuilt ? `
        <div class="choice-grid mini-grid" data-question="为什么 L4 适合建立深空加油站？">
          <button class="choice-button" data-action="chooseStationReason" data-choice="stable">
            <span class="button-title">这里像太空停车位</span>
            <span class="button-desc">一种强调长期停靠的理由</span>
          </button>
          <button class="choice-button" data-action="chooseStationReason" data-choice="hot">
            <span class="button-title">这里离太阳最近</span>
            <span class="button-desc">一种强调太阳距离的理由</span>
          </button>
        </div>
      ` : ""}
      ${inBuilder ? renderStationBuilder() : ""}
      ${renderStationRefuelStatus()}
      <div class="feedback">${runtime.hint || stationText}</div>
      <div class="button-row">
        <button class="primary-button" data-action="collect">M ${refuelReady || refuelActive ? "对接补给" : "飞掠观测"}</button>
        <button class="secondary-button" data-action="auto">A ${runtime.autopilot ? "关闭自动" : refuelReady || refuelActive ? "自动靠近对接口" : "自动靠近"}</button>
        <button class="secondary-button" data-action="build" ${canBuild ? "" : "disabled"}>${state.l4.stationBuildStarted ? refuelReady || refuelActive || state.flags.stationBuilt ? "B 查看装配记录" : "B 查看下一步" : "B 打开建造台"}</button>
      </div>
    </section>
  `;
}

function renderSampleMatch(sample) {
  const observation =
    sample.quizKind === "element"
      ? `本次读数：元素符号 ${sample.symbol}；质子数 ${sample.protons}`
      : "轨道观测：围绕日地 L4 附近来回漂移";
  const questionText = sample.prompt;
  return `
    <div class="sample-card">
      <h3>目标识别：${sample.type}</h3>
      <p>${sample.component}</p>
      <p><strong>${observation}</strong></p>
      <div class="match-grid" data-question="${questionText}">
        ${sample.choices
          .map(
            ([slot, label], index) => {
              const letter = String.fromCharCode(65 + index);
              return `
                <button class="match-slot" data-action="matchL4" data-slot="${slot}" data-sample="${sample.id}">
                  <span class="button-title">${letter}) ${label}</span>
                </button>
              `;
            }
          )
          .join("")}
      </div>
    </div>
  `;
}

function getStationDockTarget() {
  const bounds = getSceneBounds();
  return {
    label: "加油站对接口",
    x: clamp(L4_STATION_POINT.x + L4_STATION_DOCK_OFFSET_PX / Math.max(1, bounds.w), 0.04, 0.96),
    y: L4_STATION_POINT.y,
  };
}

function isStationRefuelReady() {
  sanitizeStationProgress();
  const next = getNextStationModule();
  return state.screen === "l4Field" && state.l4.stationBuildStarted && !state.flags.stationBuilt && next?.id === "refuel";
}

function isShipNearStationDock() {
  return Boolean(runtime.ship && distance(runtime.ship, getStationDockTarget()) < 0.065);
}

function completeStationRefuel() {
  if (!isStationRefuelReady()) return false;
  if (!isShipNearStationDock()) {
    const dock = getStationDockTarget();
    const meters = runtime.ship ? Math.round(distance(runtime.ship, dock) * 100) : 99;
    runtime.hint = `请先控制当前元旦号靠近加油站对接口。还差约 ${meters} 个小格，点 A 可以自动靠近。`;
    renderUI();
    return false;
  }
  const module = STATION_MODULES.find((item) => item.id === "refuel");
  if (!module || state.l4.stationSteps.includes(module.id)) return false;
  runtime.ship.vx = 0;
  runtime.ship.vy = 0;
  state.l4.stationSteps.push(module.id);
  if (module.rewardFuel) state.resources.fuel += module.rewardFuel;
  state.flags.stationBuilt = true;
  completeTask("l4b");
  addNote("l4l5");
  runtime.stationRefuelDemoStart = performance.now();
  runtime.stationRefuelModalShown = false;
  runtime.hint = "对接成功：正在给你控制的这艘元旦号补给燃料。";
  saveState();
  renderHud();
  renderUI();
  return true;
}

function placeShipNearL4Target() {
  if (state.screen !== "l4Field" || !runtime.ship) return false;
  const target = getAutoTarget();
  if (!target || !target.label) return false;
  runtime.ship.x = clamp(target.x + 0.012, 0.04, 0.96);
  runtime.ship.y = clamp(target.y + 0.012, 0.08, 0.92);
  runtime.ship.vx = 0;
  runtime.ship.vy = 0;
  runtime.hint = isStationRefuelReady()
    ? `已自动靠近 ${target.label}，请按 M 对接补给。`
    : `已自动靠近 ${target.label}，请按 M 飞掠观测。`;
  return true;
}

function resetL4ObservationStage() {
  state.l4 = clone(DEFAULT_STATE.l4);
  state.flags.stationBuilt = false;
  state.completed.l4a = false;
  state.completed.l4b = false;
}

function startL4Observation() {
  resetL4ObservationStage();
  saveState();
  enterScreen("l4Field");
}

function prepareL4RefuelReadyState() {
  state.screen = "l4Field";
  state.completed.l4a = true;
  state.completed.l4b = false;
  state.flags.stationBuilt = false;
  state.l4.collected = L4_ASTEROIDS.map((item) => item.id);
  state.l4.matched = L4_ASTEROIDS.map((item) => item.id);
  state.l4.stationReason = true;
  state.l4.stationBuildStarted = true;
  state.l4.stationSteps = STATION_MODULES
    .filter((module) => module.id !== "refuel")
    .map((module) => module.id);
  addNote("l4l5");
  saveState();
}

function renderStationRefuelStatus() {
  if (!runtime.stationRefuelDemoStart) return "";
  const progress = clamp((performance.now() - runtime.stationRefuelDemoStart) / 5600, 0, 1);
  return `
    <div class="sample-card station-refuel-card">
      <h3>第 8 步：元旦号燃料补给</h3>
      <p>正在给你刚刚控制到对接口的这艘元旦号补给燃料。请观察对接口锁定、燃料流动和进度条。</p>
      <div class="station-refuel-progress"><span style="width:${Math.round(progress * 100)}%"></span></div>
    </div>
  `;
}
function renderStationBuilder() {
  const installed = new Set(state.l4.stationSteps || []);
  const rows = STATION_MODULES.map((module, index) => {
    const done = installed.has(module.id);
    const available = isStationModuleAvailable(module.id);
    const refuelControlTask = module.id === "refuel" && available && !done && isStationRefuelReady();
    const costText = formatStationCost(module.cost);
    if (refuelControlTask) {
      return `
        <div class="station-module active-refuel-task">
          <span class="module-index">${index + 1}</span>
          <span>
            <span class="button-title">元旦号靠泊燃料补给</span>
            <span class="button-desc">这一步不能再点击装配卡完成。请控制左侧当前元旦号飞到加油站对接口，或点 A 自动靠近，再按 M 对接补给。</span>
            <span class="module-cost">操作：A 自动靠近对接口；M 对接补给</span>
            ${formatStationReward(module) ? `<span class="module-reward">${formatStationReward(module)}</span>` : ""}
          </span>
        </div>
      `;
    }
    return `
      <button class="station-module ${done ? "done" : ""}" data-action="installStationModule" data-module="${module.id}" ${available && !done && !state.flags.stationBuilt ? "" : "disabled"}>
        <span class="module-index">${done ? "✓" : index + 1}</span>
        <span>
          <span class="button-title">${module.name}</span>
          <span class="button-desc">${module.purpose}</span>
          <span class="module-cost">${costText}</span>
          ${formatStationReward(module) ? `<span class="module-reward">${formatStationReward(module)}</span>` : ""}
        </span>
      </button>
    `;
  }).join("");
  return `
    <div class="station-builder">
      <h3>深空加油站工程装配</h3>
      <p>参考真实空间站的“桁架 + 舱段 + 太阳翼 + 散热器 + 对接口 + 补给舱”结构。装错顺序不会失败，只会提示先完成前一步。</p>
      <div class="engineering-note">工程参考：国际空间站桁架/太阳翼/散热器、NASA Gateway PPE/HALO，以及 ESPRIT/Lunar View 的补给与加注思路。</div>
      ${renderStationBlueprint(installed)}
      <div class="station-progress">
        ${STATION_MODULES.map((module) => `<span class="${installed.has(module.id) ? "done" : ""}"></span>`).join("")}
      </div>
      <div class="station-grid">${rows}</div>
    </div>
  `;
}

function renderStationBlueprint(installed) {
  const has = (id) => installed.has(id);
  return `
    <div class="station-schematic" aria-label="深空加油站工程示意图">
      <div class="schematic-row">
        <span class="schematic-panel ${has("power") ? "on" : ""}">太阳翼</span>
        <span class="schematic-line ${has("truss") ? "on" : ""}"></span>
        <span class="schematic-panel ${has("power") ? "on" : ""}">太阳翼</span>
      </div>
      <div class="schematic-row center">
        <span class="schematic-radiator ${has("radiator") ? "on" : ""}">散热器</span>
        <span class="schematic-core ${has("core") ? "on" : ""}">核心舱</span>
        <span class="schematic-depot ${has("depot") ? "on" : ""}">补给舱</span>
        <span class="schematic-dock ${has("dock") ? "on" : ""}">对接口</span>
      </div>
      <div class="schematic-row">
        <span class="schematic-pipe ${has("lines") ? "on" : ""}">压力管线</span>
        <span class="schematic-ship ${has("refuel") ? "on" : ""}">元旦号补给</span>
      </div>
    </div>
  `;
}

function renderL5Panel() {
  sanitizeL5Progress();
  const transferOption = L5_TRANSFER_OPTIONS.find((option) => option.id === state.l5.transferPlan);
  const correctionCount = state.l5.corrections.length;
  const xiheCount = state.l5.xiheSteps.length;
  return `
    <section class="panel mission-panel field-panel mission-right">
      <h2>${state.completed.l5a ? "L5-B：羲和二号太阳侦探" : "L5-A：800 天轨道挑战"}</h2>
      <p>${state.completed.l5a
        ? "在 L5 按公开载荷配置部署羲和二号示意模型，从地球后侧 60° 视角追踪太阳黑子、测磁场和高能辐射，再判断是否需要给地球发送预警。"
        : "从地球出发，选择转移方案。燃料预算只有 60，目标是在 800 天内抵达 L5，不能一路硬推。"}</p>
      ${cartoonTip(state.completed.l5a
        ? "先做侧视成像，再测磁场和高能辐射。数据不够时不要急着下结论；错过预警会触发地磁暴扣分。"
        : "L5 不是一个地面坐标，而是和地球一起绕太阳跑的稳定三角点。要追上它，需要会利用轨道节奏。",
      "元旦号")}
      <div class="status-grid">
        <div class="status-item"><span class="status-label">轨道挑战</span><span class="status-value">${state.completed.l5a ? "已抵达 L5" : `${state.l5.transferDay || 0}/800 天`}</span></div>
        <div class="status-item"><span class="status-label">燃料预算</span><span class="status-value">${state.l5.transferFuel} / 60</span></div>
        <div class="status-item"><span class="status-label">太阳预警</span><span class="status-value">${state.completed.l5b ? "已发送" : `${state.l5.stormScore} 分`}</span></div>
      </div>
      ${!state.completed.l5a ? renderL5OrbitChallenge(transferOption, correctionCount) : renderXiheMission(xiheCount)}
      <div class="feedback ${runtime.hint && (runtime.hint.includes("扣") || runtime.hint.includes("不够") || runtime.hint.includes("超出")) ? "error" : ""}">${runtime.hint || "每一步都要先观察数据，再操作按钮得出结论。"}</div>
    </section>
  `;
}

function renderL5OrbitChallenge(transferOption, correctionCount) {
  if (!transferOption) {
    return `
      <div class="choice-grid mini-grid" data-question="请选择一种 L5 转移方案进行试算。">
        ${L5_TRANSFER_OPTIONS.map((option) => `
          <button class="choice-button" data-action="chooseL5Transfer" data-plan="${option.id}">
            <span class="button-title">${option.title}</span>
            <span class="button-desc">${option.desc}</span>
          </button>
        `).join("")}
      </div>
    `;
  }

  if (transferOption.id !== "slingshot") {
    return `
      <div class="sample-card">
        <h3>${transferOption.title} 试算结果</h3>
        <p>预计用时：${transferOption.days} 天；燃料消耗：${transferOption.fuel}。</p>
        <p>${transferOption.result}</p>
      </div>
      <div class="button-row">
        <button class="primary-button" data-action="resetL5Transfer">重新选择方案</button>
      </div>
    `;
  }

  const installed = new Set(state.l5.corrections);
  const rows = L5_CORRECTIONS.map((step, index) => {
    const done = installed.has(step.id);
    const available = index === correctionCount;
    return `
      <button class="station-module ${done ? "done" : ""}" data-action="applyL5Correction" data-correction="${step.id}" ${done || available ? "" : "disabled"}>
        <span class="module-index">${done ? "✓" : index + 1}</span>
        <span>
          <strong>${step.name}</strong>
          <span class="button-desc">第 ${step.day} 天；燃料 -${step.fuel}。${step.purpose}</span>
        </span>
      </button>
    `;
  }).join("");
  return `
    <div class="station-builder">
      <h3>引力弹弓转移序列</h3>
      <p>按轨道窗口一步一步执行。每次只做很小的修正，让飞船和地球绕太阳的节奏逐渐同步。</p>
      <div class="station-progress">
        ${L5_CORRECTIONS.map((step) => `<span class="${installed.has(step.id) ? "done" : ""}"></span>`).join("")}
      </div>
      <div class="station-grid">${rows}</div>
    </div>
  `;
}

function renderXiheMission(xiheCount) {
  const done = new Set(state.l5.xiheSteps);
  const predictionReady = done.has("photo") && done.has("magnet") && done.has("heart");
  const rows = XIHE_STEPS.map((step, index) => {
    const finished = done.has(step.id);
    let action = "startXiheMission";
    if (step.id === "photo") action = "xiheTrack";
    if (step.id === "magnet") action = "measureXiheField";
    if (step.id === "heart") action = "activateXiheHighEnergy";
    if (step.id === "predict") action = "";
    if (step.id === "warning") action = "sendXiheWarning";
    const locked = (step.id !== "deploy" && !state.l5.xiheDeployed) ||
      (step.id === "magnet" && !done.has("photo")) ||
      (step.id === "heart" && !done.has("magnet")) ||
      (step.id === "predict" && !predictionReady) ||
      (step.id === "warning" && state.l5.prediction !== "active-region");
    return `
      <button class="station-module ${finished ? "done" : ""}" ${action ? `data-action="${action}"` : ""} ${finished || locked || !action ? "disabled" : ""}>
        <span class="module-index">${finished ? "✓" : index + 1}</span>
        <span>
          <strong>${step.title}</strong>
          <span class="button-desc">${step.desc}</span>
        </span>
      </button>
    `;
  }).join("");
  const predictionChoices = predictionReady && !done.has("predict") ? `
    <div class="choice-grid mini-grid" data-question="根据已获得的侧视图像、磁场和高能辐射数据，应该做出什么预报？">
      <button class="choice-button" data-action="chooseXihePrediction" data-choice="quiet">
        <span class="button-title">继续观察，暂不预警</span>
        <span class="button-desc">一种保守等待的方案。</span>
      </button>
      <button class="choice-button" data-action="chooseXihePrediction" data-choice="active-region">
        <span class="button-title">提前发送空间天气预警</span>
        <span class="button-desc">一种主动防护的方案。</span>
      </button>
      <button class="choice-button" data-action="chooseXihePrediction" data-choice="wait-l1">
        <span class="button-title">等 L1 再说</span>
        <span class="button-desc">一种延后判断的方案。</span>
      </button>
    </div>
  ` : "";
  return `
    <div class="station-builder">
      <h3>羲和二号 L5 太阳侦探装配</h3>
      <p>公开方案中，羲和二号计划 2029 年初发射，约 790 天进入日地 L5 目标轨道，配置 5 台太阳探测载荷，用侧视角观测太阳并服务空间天气预警。</p>
      <div class="engineering-note">公开资料目前是任务规划和载荷示意，没有在轨真实照片；游戏模型按 SMT、LECI、IMPACH、HEART、PINS 五类载荷绘制。</div>
      ${renderXiheBlueprint(done)}
      <div class="station-progress">
        ${XIHE_STEPS.map((step) => `<span class="${done.has(step.id) ? "done" : ""}"></span>`).join("")}
      </div>
      <div class="station-grid">${rows}</div>
      ${predictionChoices}
      <div class="button-row">
        <button class="secondary-button" data-action="skipXiheWarning" ${state.completed.l5b || !state.l5.xiheDeployed ? "disabled" : ""}>跳过预警试试看</button>
      </div>
    </div>
  `;
}

function renderXiheBlueprint(done) {
  const has = (id) => done.has(id);
  return `
    <div class="xihe-schematic" aria-label="羲和二号公开载荷配置示意图">
      <span class="xihe-part bus ${has("deploy") ? "on" : ""}">平台</span>
      <span class="xihe-part wing left ${has("deploy") ? "on" : ""}">太阳翼</span>
      <span class="xihe-part wing right ${has("deploy") ? "on" : ""}">太阳翼</span>
      <span class="xihe-part imager ${has("photo") ? "on" : ""}">LECI / IMPACH</span>
      <span class="xihe-part magnet ${has("magnet") ? "on" : ""}">SMT / PINS</span>
      <span class="xihe-part heart ${has("heart") ? "on" : ""}">HEART</span>
      <span class="xihe-part signal ${has("warning") ? "on" : ""}">预警链路</span>
    </div>
  `;
}

function renderMineralMatch(mineral) {
  const slots = ["Ti", "Fe", "Nd", "Pr", "Pt"].map((symbol) => {
    return `
      <button class="match-slot" data-action="matchL5" data-mineral="${mineral.id}" data-slot="${symbol}">
        <span class="button-title">${symbol}</span>
        <span class="button-desc">元素卡片</span>
      </button>
    `;
  });
  return `
    <div class="mineral-card">
      <h3>矿物扫描：${mineral.name}</h3>
      <p>扫描仪先给出矿物名称和用途：${mineral.use}。请根据任务知识把它配到合适的元素符号。</p>
      <div class="match-grid" data-question="${mineral.name} 的主要元素应配对到哪个元素符号？">
        <span class="sample-chip" draggable="true" data-mineral-id="${mineral.id}">${mineral.name}</span>
        ${slots.join("")}
      </div>
    </div>
  `;
}

function renderQuizPanel() {
  const quiz = runtime.quiz;
  const questionIndex = quiz.order[quiz.index];
  const item = QUIZ_QUESTIONS[questionIndex];
  const choiceOrder = getQuizChoiceOrder(item, questionIndex);
  const choices = choiceOrder
    .map((answerIndex, position) => {
      const answer = item.answers[answerIndex];
      let extra = "";
      if (quiz.answered) {
        if (answerIndex === item.correct) extra = " correct";
        if (answerIndex === quiz.chosen && answerIndex !== item.correct) extra = " error";
      }
      return `
        <button class="answer-button${extra}" data-action="answerQuiz" data-index="${answerIndex}" ${quiz.answered ? "disabled" : ""}>
          <span class="button-title">${String.fromCharCode(65 + position)}) ${answer}</span>
        </button>
      `;
    })
    .join("");
  return `
      <section class="panel quiz-panel">
        <h2>拉格朗日小博士测试</h2>
      <p>题库 20 题，每次随机抽 6 题作为通关考核，并尽量避开重复考点。答错也会给出解释，没有惩罚。</p>
      <div class="status-grid">
        <div class="status-item"><span class="status-label">题目</span><span class="status-value">${quiz.index + 1}/${quiz.order.length}</span></div>
        <div class="status-item"><span class="status-label">得分</span><span class="status-value">${quiz.correct}</span></div>
      </div>
      <div class="answer-grid" data-question="${item.q}">${choices}</div>
      ${quiz.feedback ? `<div class="feedback ${quiz.feedback.startsWith("答错") ? "error" : ""}">${quiz.feedback}<br>${item.explain}</div>` : ""}
      ${quiz.answered ? `<div class="button-row"><button class="primary-button" data-action="nextQuiz">${quiz.index >= quiz.order.length - 1 ? "完成测试" : "下一题"}</button></div>` : ""}
    </section>
  `;
}

function getQuizChoiceOrder(item, questionIndex) {
  const order = item.answers.map((_, index) => index);
  let seed = (questionIndex + 3) * 97 + item.topic.length * 17;
  for (let i = order.length - 1; i > 0; i -= 1) {
    seed = (seed * 9301 + 49297) % 233280;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

function freePointDescription(label) {
  return {
    L1: "复习太阳风预警和 150 万公里测距。",
    L2: "重新观察系外行星光谱和韦伯望远镜。",
    L3: "查看太阳背后的通信难题。",
    L4: "复习 2010 TK7、2020 XL5 和 L4 尘埃观测。",
    L5: "复习 800 天轨道挑战和羲和二号太阳预警。",
  }[label];
}

function getLaunchStage(now = performance.now()) {
  const defaultIndex = state.screen === "intro" ? 0 : LAUNCH_FLOW.length - 1;
  const index = clamp(runtime.launchStep ?? defaultIndex, 0, LAUNCH_FLOW.length - 1);
  const step = LAUNCH_FLOW[index];
  const fromIndex = clamp(runtime.launchFromStep ?? Math.max(0, index - 1), 0, LAUNCH_FLOW.length - 1);
  const fromStep = LAUNCH_FLOW[fromIndex];
  const duration = step.duration || 3600;
  const phaseProgress = index === 0 ? 1 : clamp((now - runtime.screenStart) / duration, 0, 1);
  const eased = easeInOut(phaseProgress);
  const progress = fromStep.progress + (step.progress - fromStep.progress) * eased;
  return {
    progress,
    stage: step.stage,
    step,
    index,
    phaseProgress,
    animating: index > 0 && phaseProgress < 1,
  };
}

function getGravityExperiment() {
  const gravity = runtime.gravity || { probe: { x: 0.48, y: 0.56 }, found: [], hint: "" };
  const probe = gravity.probe;
  const entries = [
    ["L1", "l1", POINTS.l1],
    ["L2", "l2", POINTS.l2],
    ["L3", "l3", POINTS.l3],
    ["L4", "l4", POINTS.l4],
    ["L5", "l5", POINTS.l5],
  ];
  const nearest = entries
    .map(([label, key, p]) => ({ label, key, point: p, dist: Math.hypot(probe.x - p.x, probe.y - p.y) }))
    .sort((a, b) => a.dist - b.dist)[0];
  const score = clamp(1 - nearest.dist / 0.13, 0, 1);
  const sunPull = gravityPull(probe, POINTS.sun, 1);
  const earthPull = gravityPull(probe, POINTS.earth, 0.18);
  const drift = {
    x: (nearest.point.x - probe.x) * (1 - score) * 1.4,
    y: (nearest.point.y - probe.y) * (1 - score) * 1.4,
  };
  const message =
    score > 0.86
      ? `${nearest.label} 附近：两边引力和绕太阳运动配合得很好，探测器相对太阳、地球几乎不漂移。`
      : score > 0.58
        ? `接近 ${nearest.label}：白色合力/漂移箭头正在变短，再微调一下。`
        : "还不稳定：太阳和地球会把探测器拉走，白色箭头越长，越需要燃料修正。";
  return { probe, nearest, score, sunPull, earthPull, drift, message };
}

function getGravityRecords() {
  if (!state.flags || !Array.isArray(state.flags.gravityRecords)) {
    state.flags = state.flags || {};
    state.flags.gravityRecords = [];
  }
  const records = state.flags.gravityRecords;
  return GRAVITY_POINT_LABELS.filter((label) => records.includes(label));
}

function nextGravityTargetLabel() {
  const records = getGravityRecords();
  return GRAVITY_POINT_LABELS.find((label) => !records.includes(label)) || "";
}

function gravityPull(from, to, mass) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distSq = Math.max(0.004, dx * dx + dy * dy);
  const dist = Math.sqrt(distSq);
  const strength = mass / distSq;
  return { x: (dx / dist) * strength, y: (dy / dist) * strength, strength };
}

function showModal(title, body, buttons = [{ label: "我知道了", action: closeModal, primary: true }]) {
  stopSpeech();
  modalBackdrop.querySelectorAll(".speech-toolbar").forEach((toolbar) => toolbar.remove());
  modalBackdrop.querySelectorAll(".choice-prompt").forEach((prompt) => prompt.remove());
  modalBackdrop.querySelectorAll("[data-speech-enhanced]").forEach((node) => {
    delete node.dataset.speechEnhanced;
  });
  modalTitle.textContent = title;
  modalBody.innerHTML = body;
  modalHandlers = {};
  modalActions.dataset.question = "";
  modalActions.innerHTML = buttons
    .map((button, index) => {
      const id = `modal-${index}`;
      modalHandlers[id] = button.action || closeModal;
      return `<button class="${button.primary ? "primary-button modal-next-button" : "secondary-button modal-next-button"}" data-modal-action="${id}">${button.label}</button>`;
    })
    .join("");
  modalBackdrop.classList.add("open");
  modalBackdrop.setAttribute("aria-hidden", "false");
  enhanceInteractionGuidance(modalBackdrop);
  enhanceSpeechControls(modalBackdrop);
}

function closeModal() {
  stopSpeech();
  modalBackdrop.classList.remove("open");
  modalBackdrop.setAttribute("aria-hidden", "true");
  modalHandlers = {};
}

function showKnowledge(key, afterClose) {
  const note = NOTES[key];
  addNote(key);
  saveState();
  showModal(
    note.title,
    `<p>${note.body}</p>`,
    [
      {
        label: "我知道了",
        primary: true,
        action: () => {
          closeModal();
          if (afterClose) afterClose();
        },
      },
    ]
  );
}

function openNotebook() {
  const keys = Object.keys(SCIENCE_BADGES);
  const cards = keys.map((key) => {
    const badge = SCIENCE_BADGES[key];
    const note = NOTES[key];
    const earned = state.notes.includes(key) || state.badges.includes(badge.name);
    return `
      <details class="badge-card ${earned ? "earned" : "locked"}" ${earned ? "" : "aria-disabled=\"true\""}>
        <summary>
          <span class="badge-icon">${badge.icon}</span>
          <span>
            <strong>${badge.name}</strong>
            <small>${earned ? badge.title : "完成对应任务后点亮"}</small>
          </span>
        </summary>
        <p>${earned ? note.body : "这个知识徽章还没有获得。继续完成任务，宸宸会把它点亮。"}</p>
      </details>
    `;
  }).join("");
  showModal("科学徽章", `<div class="badge-book">${cards}</div>`);
}

function showNusepThanks(afterClose) {
  addNote("nusep");
  saveState();
  showModal(
    "继续学习 NuSEP《三体问题仿真》实验",
    `
      <div class="source-card">
        <img src="assets/nusep-three-body.png" alt="NuSEP 三体问题仿真实验截图">
        <p>元旦号小游戏的拉格朗日点任务，参考了 NuSEP 实验里关于三体运动和拉格朗日点的知识介绍。我们把原本抽象的物理仿真，改写成可以观察、选择、操作和复盘的儿童探险任务。</p>
        <a class="source-credit source-credit-link" href="${NUSEP_URL}" target="_blank" rel="noopener">
          <img src="assets/nusep-three-body.png" alt="">
          <span>
            <strong>打开 NuSEP《三体问题仿真》实验</strong>
            <small>在原实验里继续观察太阳、地球和探测器组成的三体系统。</small>
          </span>
        </a>
      </div>
    `,
    [
      {
        label: "继续",
        primary: true,
        action: () => {
          closeModal();
          if (afterClose) afterClose();
        },
      },
    ]
  );
}

function showLightEgg() {
  state.flags.lightEggDone = true;
  addNote("light");
  addBadge("光速小子");
  saveState();
  showModal(
    "隐藏彩蛋：光速小子",
    `
      <div class="light-egg-card">
        <div class="light-ray-demo">
          <span class="ray vacuum"></span>
          <span class="ray water"></span>
          <span class="ray air"></span>
          <span class="photon-dot"></span>
        </div>
        <p><strong>光速：</strong>真空中的光每秒约 299,792 公里，儿童版可以记作每秒约 30 万公里。</p>
        <p><strong>怎样传播：</strong>在宇宙真空中，光近似沿直线前进；进入水或玻璃时速度变慢，方向会弯折，这叫折射。</p>
        <p><strong>费马原理：</strong>光会选择用时最短的路径。看起来像“聪明地绕路”，其实是自然规律。</p>
        <p><strong>光的属性：</strong>光有时像波，会干涉和衍射；有时像粒子，一份一份地传递能量，我们叫它光子。</p>
        <a class="source-link" href="${NIST_LIGHT_SPEED_URL}" target="_blank" rel="noopener">科学来源：NIST 光速常数</a>
      </div>
    `,
    [{ label: "领取徽章：光速小子", primary: true, action: () => { closeModal(); renderUI(); } }]
  );
}

function showSlingshotEgg() {
  showModal(
    "隐藏彩蛋：太空飞行专家",
    `
      <div class="slingshot-egg-card">
        <div class="flight-law-card">
          <strong>飞船飞行法则</strong>
          <span>耗能最少、能量最优、顺势而行。</span>
          <small>先记住这句话，再看为什么“最快”不一定等于“距离最短”。</small>
        </div>
        <div class="gravity-assist-demo">
          <span class="planet-demo"></span>
          <span class="ship-dot-demo"></span>
          <span class="path before"></span>
          <span class="path after"></span>
        </div>
        <p><strong>引力弹弓是什么？</strong>航天器靠近行星时，会被行星引力拉弯轨道。如果设计得好，它离开时速度和方向都会改变，相当于顺势借了行星一把力。</p>
        <p><strong>蓝线为什么快？</strong>红线只看直线距离，绿线绕得更远；蓝线先靠近地球，利用地球引力加速和变轨，所以模拟用时最短。</p>
        <figure class="source-card mini-source-card">
          <img src="assets/space/cassini-gravity-assist.jpg" alt="NASA Cassini spacecraft gravity assist example">
          <figcaption>真实案例：NASA 的 Cassini 等深空任务曾利用多次行星引力辅助前往远方目标。</figcaption>
        </figure>
        <div class="source-link-row">
          <a class="source-link" href="${NASA_GRAVITY_ASSIST_URL}" target="_blank" rel="noopener">NASA Cassini 引力辅助资料</a>
          <a class="source-link" href="${NASA_SPACE_FLIGHT_URL}" target="_blank" rel="noopener">NASA 航天基础教材</a>
        </div>
        <p class="summary-line">借力星球引力，顺势加速变轨，省油又省力，太空远行必备！</p>
        <div class="badge-earned-preview">即将获得徽章：太空飞行专家</div>
      </div>
    `,
    [{
      label: "领取徽章：太空飞行专家",
      primary: true,
      action: () => {
        state.flags.slingshotDone = true;
        state.flags.slingshotEggDone = true;
        addNote("slingshot");
        addBadge("太空飞行专家");
        saveState();
        closeModal();
        enterScreen("l2Approach");
      },
    }]
  );
}

function startMeteorShow() {
  if (state.screen !== "celebration") return;
  if (runtime.meteorStarted) return;
  runtime.meteorStarted = true;
  runtime.meteorStartTime = performance.now();
  renderUI();
}

function showComingSoonFreeMode() {
  showModal(
    "自由探索模式敬请期待",
    "<p>自由探索模式暂时关闭，后续会再设计。现在可以继续在任务执行模式里选择关卡重玩。</p>",
    [
      { label: "选择关卡重玩", primary: true, action: () => { closeModal(); enterScreen("missionReplay"); } },
      { label: "返回主界面", action: () => { closeModal(); enterScreen("modeSelect"); } },
    ]
  );
}

function replayMission(pointLabel) {
  runtime.hint = "";
  if (pointLabel === "G") {
    replayGravityIntro();
    return;
  }
  if (pointLabel === "L1") {
    state.flags.l1Arrived = false;
    saveState();
    enterScreen("l1Flight");
    return;
  }
  if (pointLabel === "L2") {
    state.flags.slingshotDone = false;
    state.flags.l2RouteTrials = [];
    state.flags.slingshotEggDone = false;
    state.flags.l2Rendezvous = false;
    saveState();
    enterScreen("l2Route");
    return;
  }
  if (pointLabel === "L3") {
    enterScreen("l3");
    return;
  }
  if (pointLabel === "L4") {
    resetL4ObservationStage();
    saveState();
    enterScreen("l4Intro");
    return;
  }
  if (pointLabel === "L5") {
    state.l5 = clone(DEFAULT_STATE.l5);
    state.completed.l5a = false;
    state.completed.l5b = false;
    saveState();
    enterScreen("l5Intro");
  }
}

function replayGravityIntro() {
  state.flags.gravitySeen = false;
  state.flags.gravityIntroLearned = false;
  state.flags.gravityRecords = [];
  saveState();
  enterScreen("gravityIntro");
}

function handleAction(action, target) {
  const dataset = target?.dataset || {};
  if (isIntroVideoBlocking() && (action === "advanceLaunch" || action === "skipIntro")) return;
  switch (action) {
    case "skipIntro":
      addNote("launch");
      saveState();
      enterScreen("overview");
      break;
    case "advanceLaunch":
      if (getLaunchStage().animating) break;
      runtime.launchFromStep = runtime.launchStep || 0;
      runtime.launchStep = Math.min((runtime.launchStep || 0) + 1, LAUNCH_FLOW.length - 1);
      runtime.screenStart = performance.now();
      renderUI();
      break;
    case "replayIntro":
      enterScreen("intro");
      break;
    case "endingAnimation":
      enterScreen("celebration");
      break;
    case "goBack":
      goBackOneScreen();
      break;
    case "nextStep":
      goNextOneScreen();
      break;
    case "showLaunchCard":
      showKnowledge("launch");
      break;
    case "reset":
      resetState();
      break;
    case "menu":
      enterScreen("modeSelect");
      break;
    case "notebook":
    case "report":
      openNotebook();
      break;
    case "startTask":
      enterScreen(state.completed.quiz ? "missionReplay" : nextTaskScreen());
      break;
    case "missionReplay":
      enterScreen("missionReplay");
      break;
    case "replayGravityIntro":
      replayGravityIntro();
      break;
    case "replayMission":
      replayMission(dataset.point);
      break;
    case "freeMode":
    case "freeExplore":
      showComingSoonFreeMode();
      break;
    case "showLagrangeCard":
      showKnowledge("lagrange");
      break;
    case "selectGravityInfo":
      selectGravityInfo(dataset.point);
      break;
    case "speakGravityIntro":
      speakChenchenGravityIntro();
      break;
    case "testLPoint":
      moveProbeToLPoint(dataset.point);
      break;
    case "recordBalance":
      recordGravityBalance();
      break;
    case "startMeasure":
      runtime.measureStarted = true;
      runtime.counterStart = performance.now();
      runtime.l1MeasureDoneRendered = false;
      renderUI();
      break;
    case "chooseLightTime":
      runtime.l1LightChoice = dataset.choice;
      renderUI();
      if (dataset.choice === "5s") {
        showLightEgg();
      }
      break;
    case "showLightEgg":
      showLightEgg();
      break;
    case "showSlingshotEgg":
      showSlingshotEgg();
      break;
    case "auto":
      runtime.autopilot = !runtime.autopilot;
      if (runtime.autopilot && placeShipNearL4Target()) {
        runtime.autopilot = false;
      } else {
        runtime.hint = runtime.autopilot ? "自动靠近已开启，元旦号会温柔减速。" : "自动靠近已关闭。";
      }
      renderUI();
      break;
    case "recordL1A":
      completeTask("l1a");
      addNote("l1");
      saveState();
      showModal("任务记录完成", "<p>L1 到地球约 150 万公里，光行时间约 5 秒。你用距离除以光速完成了计算，数据已写入任务记录本。</p>", [
        { label: "继续监测太阳", primary: true, action: () => { closeModal(); enterScreen("l1b"); } },
      ]);
      break;
    case "startFlareAnimation":
      runtime.flareAnimationStarted = true;
      runtime.flareStart = performance.now();
      runtime.flareAnimationDoneRendered = false;
      runtime.hint = "动画开始：观察太阳黑子附近的磁力线怎样扭结、重联并释放能量。";
      renderUI();
      break;
    case "chooseFlareCause":
      runtime.flareCauseChoice = dataset.choice;
      runtime.hint = dataset.choice === "magnetic"
        ? "判断正确：耀斑来自磁场重联释放能量。下一步计算强光和 X 射线到达地球的时间。"
        : "再观察磁力线动画：关键不是撞击，而是太阳活动区磁场突然重联。";
      renderUI();
      break;
    case "chooseFlareTravel":
      runtime.flareTravelChoice = dataset.choice;
      runtime.hint = dataset.choice === "radiation-8m20s"
        ? "计算正确：强光和 X 射线约 8 分 20 秒到达地球。注意：高能粒子和 CME 通常更慢。"
        : "再算一次：太阳到地球约 1.5 亿公里，光速约每秒 30 万公里。";
      renderUI();
      break;
    case "runFlareImpactSim":
      if (runtime.flareTravelChoice !== "radiation-8m20s") {
        runtime.hint = "先完成到达时间计算，再运行地球影响模拟。";
        renderUI();
        break;
      }
      runtime.flareImpactSim = true;
      runtime.flareImpactStart = performance.now();
      runtime.flareImpactChoice = "";
      runtime.flareImpactDoneRendered = false;
      runtime.hint = "模拟开始：把 8 分 20 秒压缩成几秒钟，观察地球基地会收到哪些影响。";
      renderUI();
      break;
    case "chooseFlareImpact":
      runtime.flareImpactChoice = dataset.choice;
      runtime.flareAction = dataset.choice;
      runtime.hint = dataset.choice === "protect-earth"
        ? "处理正确：太阳风暴预警要优先保护卫星、通信、电网和航天员。"
        : "再想想：耀斑影响的是空间天气和地球技术系统，不是采矿任务。";
      renderUI();
      break;
    case "recordFlare":
      if (runtime.flareRecorded) {
        runtime.hint = "观测数据已经记录，可以生成太阳活动报告。";
        renderUI();
        break;
      }
      if (runtime.flareImpactChoice !== "protect-earth") {
        runtime.hint = "先完成原因、到达时间和地球影响选择，再记录观测数据。";
        renderUI();
        break;
      }
      runtime.flareRecorded = true;
      state.resources.science += 5;
      runtime.hint = "太阳耀斑观测数据已记录：磁重联原因、8 分 20 秒辐射到达计算、地球防护方案都已写入报告。科研数据 +5。";
      saveState();
      renderHud();
      renderUI();
      break;
    case "chooseFlareAction":
      runtime.flareAction = dataset.choice;
      runtime.hint = dataset.choice === "warn" ? "选择正确：太阳风暴预警要优先保护通信、电网和航天器。" : "这不是耀斑预警的优先行动。";
      renderUI();
      break;
    case "sendFlareReport":
      if (!runtime.flareRecorded || runtime.flareImpactChoice !== "protect-earth") {
        runtime.hint = "报告还不完整：先看动画、完成选择题、运行地球影响模拟并记录数据。";
        renderUI();
        break;
      }
      completeTask("l1b");
      addNote("flare");
      saveState();
      showModal("报告已送达", "<p>地球基地感谢你！报告包含：耀斑由磁重联引起；强光和 X 射线约 8 分 20 秒到达地球；高能粒子和 CME 更慢但可能影响卫星、航天员、电网和极光预警。地球基地已开始防护。</p>", [
        { label: "学习引力弹弓", primary: true, action: () => { closeModal(); enterScreen("l2Route"); } },
      ]);
      break;
    case "flareInfo":
      showKnowledge("flare");
      break;
    case "chooseRoute":
      chooseRoute(dataset.route);
      break;
    case "recordSpectrum":
      completeTask("l2");
      addNote("l2");
      saveState();
      showModal("L2 观测完成", "<p>5 张韦伯真实观测照片已存入任务记录本。你也判断出 L2 背向太阳、环境稳定，适合韦伯长期深空观测。</p>", [
        { label: "前往 L3 研究", primary: true, action: () => { closeModal(); enterScreen("l3"); } },
      ]);
      break;
    case "captureWebbPhoto":
      captureWebbPhoto();
      break;
    case "reviewWebbPhoto":
      reviewWebbPhoto(dataset.id);
      break;
    case "chooseWebbConclusion":
      chooseWebbConclusion(dataset.choice);
      break;
    case "chooseSpectrum":
      runtime.spectrumChoice = dataset.choice;
      runtime.hint = dataset.choice === "water" ? "判断正确：大气光谱的吸收线可以提示水蒸气等分子。" : "再看光谱任务：我们分析的是大气，不是矿物样本。";
      renderUI();
      break;
    case "chooseL3":
      chooseL3(dataset.choice);
      break;
    case "runL3Signal":
      runL3SignalTest();
      break;
    case "startL4":
      startL4Observation();
      break;
    case "l4Info":
      showKnowledge("l4l5");
      break;
    case "collect":
      collectNearby();
      break;
    case "build":
      buildStation();
      break;
    case "installStationModule":
      installStationModule(dataset.module);
      break;
    case "chooseStationReason":
      chooseStationReason(dataset.choice);
      break;
    case "matchL4":
      matchL4(dataset.sample, dataset.slot);
      break;
    case "startL5":
      enterScreen("l5Field");
      break;
    case "chooseL5Transfer":
      chooseL5Transfer(dataset.plan);
      break;
    case "resetL5Transfer":
      resetL5Transfer();
      break;
    case "applyL5Correction":
      applyL5Correction(dataset.correction);
      break;
    case "startXiheMission":
      startXiheMission();
      break;
    case "xiheTrack":
      xiheTrack();
      break;
    case "measureXiheField":
      measureXiheField();
      break;
    case "activateXiheHighEnergy":
      activateXiheHighEnergy();
      break;
    case "chooseXihePrediction":
      chooseXihePrediction(dataset.choice);
      break;
    case "sendXiheWarning":
      sendXiheWarning();
      break;
    case "skipXiheWarning":
      skipXiheWarning();
      break;
    case "scan":
      scanNearby();
      break;
    case "experiment":
      runExperiment();
      break;
    case "chooseIceUse":
      chooseIceUse(dataset.choice);
      break;
    case "matchL5":
      matchL5(dataset.mineral, dataset.slot);
      break;
    case "answerQuiz":
      answerQuiz(Number(dataset.index));
      break;
    case "nextQuiz":
      nextQuiz();
      break;
    case "showNusepThanks":
      showNusepThanks();
      break;
    case "startMeteorShow":
      startMeteorShow();
      break;
    case "continueExplore":
      addBadge("拉格朗日点专家");
      saveState();
      showComingSoonFreeMode();
      break;
    case "visitPoint":
      enterScreen("freePoint", { point: dataset.point });
      break;
    case "freeExperiment":
      runFreeExperiment(dataset.point);
      break;
    default:
      break;
  }
}

function chooseRoute(route) {
  if (runtime.routeAnim) return;
  const info = L2_ROUTE_INFO[route];
  if (!info) return;
  runtime.routeAnim = { route, start: performance.now(), done: false };
  runtime.routeFeedback = `元旦号正在沿${info.name}飞行：${info.desc}`;
  renderUI();
}

function captureWebbPhoto() {
  if (state.screen !== "l2Task") return;
  runtime.webbPhotos = runtime.webbPhotos || [];
  const item = WEBB_OBSERVATIONS.find((photo) => !runtime.webbPhotos.includes(photo.id));
  if (!item) {
    runtime.hint = "5 张照片已经拍完，请判断为什么 L2 适合韦伯观测。";
    renderUI();
    return;
  }
  showWebbQuestion(item);
}

function showWebbQuestion(item) {
  const buttons = item.choices.map(([choice, label]) => ({
    label,
    primary: false,
    action: () => answerWebbPhoto(item.id, choice),
  }));
  showModal(
    `第 ${(runtime.webbPhotos || []).length + 1} 张：${item.title}`,
    `
      <img class="webb-photo" src="${item.file}" alt="${item.title}" />
      <p>${item.question}</p>
      <a class="source-link" href="${item.source}" target="_blank" rel="noopener">NASA 官方图片来源</a>
    `,
    buttons
  );
}

function answerWebbPhoto(id, choice) {
  const item = WEBB_OBSERVATIONS.find((photo) => photo.id === id);
  if (!item) return;
  if (choice !== item.answer) {
    const wrong = item.choices.find((entry) => entry[0] === choice);
    showModal(
      "再观察一下",
      `<img class="webb-photo" src="${item.file}" alt="${item.title}" /><p>${wrong?.[2] || "这个判断不太适合这张照片。"}</p>`,
      [{ label: "重新判断", primary: true, action: () => showWebbQuestion(item) }]
    );
    return;
  }
  runtime.webbPhotos = runtime.webbPhotos || [];
  if (!runtime.webbPhotos.includes(item.id)) runtime.webbPhotos.push(item.id);
  runtime.hint = `已解读：${item.title}`;
  showWebbResult(item);
  renderUI();
}

function showWebbResult(item) {
  const allDone = (runtime.webbPhotos || []).length >= WEBB_OBSERVATIONS.length;
  showModal(
    `照片解读：${item.title}`,
    `
      <img class="webb-photo" src="${item.file}" alt="${item.title}" />
      <p>${item.explain}</p>
      <a class="source-link" href="${item.source}" target="_blank" rel="noopener">NASA 官方图片来源</a>
    `,
    [{ label: allDone ? "回到任务面板" : "继续拍摄", primary: true, action: closeModal }]
  );
}

function reviewWebbPhoto(id) {
  const item = WEBB_OBSERVATIONS.find((photo) => photo.id === id);
  if (item) showWebbResult(item);
}

function chooseWebbConclusion(choice) {
  runtime.webbConclusion = choice;
  runtime.hint =
    choice === "shade"
      ? "判断正确：韦伯在 L2 附近让太阳、地球大致在同一方向，遮阳板更容易保护望远镜。"
      : "再想想：韦伯是深空望远镜，L2 的重点是稳定和遮阳，不是采矿。";
  renderUI();
}

function moveProbeToLPoint(label) {
  if (state.screen !== "gravityIntro") return;
  const key = label.toLowerCase();
  const target = POINTS[key];
  if (!target) return;
  runtime.gravity = runtime.gravity || { probe: { x: 0.48, y: 0.56 }, found: [] };
  runtime.gravity.probe = { x: target.x, y: target.y };
  const nextTarget = nextGravityTargetLabel();
  runtime.gravity.targetLabel = nextTarget || label;
  runtime.gravity.lessonLabel = label;
  runtime.gravity.hint =
    nextTarget && label !== nextTarget
      ? `你现在靠近 ${label}，但本轮目标是 ${nextTarget}。请把滑钮拖回黄色标出的目标点。`
      : `${label} 已定位：白色漂移箭头几乎消失。请点击“记录 ${label}”，把这个稳定点写入数据表。`;
  renderUI();
}

function selectGravityInfo(label) {
  if (state.screen !== "gravityIntro" || !LAGRANGE_POINT_INFO[label]) return;
  runtime.gravity = runtime.gravity || { probe: { x: POINTS.l1.x, y: POINTS.l1.y }, found: [] };
  runtime.gravity.lessonLabel = label;
  const info = getLagrangePointInfo(label);
  runtime.gravity.hint = `正在认识 ${label} 的位置：${info.position}`;
  renderUI();
}

function recordGravityBalance() {
  if (state.screen !== "gravityIntro") return;
  const experiment = getGravityExperiment();
  const records = getGravityRecords();
  if (records.length >= GRAVITY_POINT_LABELS.length) {
    state.flags.gravitySeen = true;
    state.flags.gravityIntroLearned = true;
    addNote("lagrange");
    saveState();
    showModal(
      "五个平衡点全部记录完成",
      "<p>你已经依次找到并记录了 L1、L2、L3、L4、L5。现在可以把这个知识用到真正的任务里：先前往 L1，学习太阳预警。</p>",
      [{ label: "前往 L1", primary: true, action: () => { closeModal(); enterScreen("l1Flight"); } }]
    );
    return;
  }
  if (experiment.score <= 0.86) {
    runtime.gravity.hint = "还没有进入稳定区。把探测器拖到发光目标圈中间，让平衡雷达变成绿色再记录。";
    renderUI();
    return;
  }
  const label = experiment.nearest.label;
  const nextTarget = nextGravityTargetLabel();
  if (label !== nextTarget) {
    runtime.gravity.hint = `本轮要先记录 ${nextTarget}。现在靠近的是 ${label}，请把滑钮移到黄色标出的当前目标。`;
    renderUI();
    return;
  }
  if (records.includes(label)) {
    runtime.gravity.hint = `${label} 已经记录过了。请继续寻找下一个还没打勾的拉格朗日点。`;
    renderUI();
    return;
  }
  state.flags.gravityRecords = [...records, label];
  runtime.gravity.found = [...state.flags.gravityRecords];
  addNote("lagrange");
  const remaining = GRAVITY_POINT_LABELS.filter((item) => !state.flags.gravityRecords.includes(item));
  runtime.gravity.targetLabel = remaining[0] || "";
  runtime.gravity.lessonLabel = remaining[0] || label;
  runtime.gravity.hint = remaining.length
    ? `${label} 已记录。下一步：把探测器拖到 ${remaining[0]}，再记录数据。`
    : "五个拉格朗日点全部记录完成！点击“进入 L1 任务”。";
  saveState();
  if (!remaining.length) {
    state.flags.gravitySeen = true;
    state.flags.gravityIntroLearned = true;
    saveState();
    showModal(
      "五个平衡点全部记录完成",
      "<p>你已经把 L1、L2、L3、L4、L5 五个位置都拖到稳定区并记录了数据。下一关开始把这些知识用到 L1 太阳预警任务里。</p>",
      [{ label: "前往 L1", primary: true, action: () => { closeModal(); enterScreen("l1Flight"); } }]
    );
    return;
  }
  renderUI();
}

function chooseL3(choice) {
  if (choice === "go") {
    runtime.l3Choice = "go";
    runtime.l3Start = performance.now();
    runtime.l3Feedback = "元旦号飞向太阳背后，通信信号正在变弱……";
    renderUI();
    return;
  }

  runtime.l3Choice = "study";
  runtime.l3Feedback = "模拟器已准备好。请发射一束无线电信号，看看它能不能绕过太阳。";
  renderUI();
}

function runL3SignalTest() {
  if (state.screen !== "l3") return;
  runtime.l3SignalTest = true;
  completeTask("l3");
  addNote("l3");
  saveState();
  showModal("通信模拟完成", "<p>模拟无线电信号被太阳挡住，无法直接传回地球。真实航天任务不会轻易派探测器去 L3。你做出了科学决策！</p>", [
    { label: "前往 L4", primary: true, action: () => { closeModal(); enterScreen("l4Intro"); } },
  ]);
}

function showL3BraveryResult() {
  showModal(
    "L3 信号丢失",
    "<p>你真是一个勇敢又有挑战精神的孩子，轨道力学上没有禁区，只要有足够燃料，飞船可以绕到太阳对面接近 L3。但目前通讯完全阻断、L3 最不稳定且难坚守，目前人类还没去过。</p>",
    [
      {
        label: "继续",
        primary: true,
        action: () => {
          closeModal();
          showModal(
            "继续探寻其他拉格朗日点吧",
            "<p>元旦号已经安全返回可通信区域。让我们继续探寻其他拉格朗日点吧。</p>",
            [
              { label: "前往 L4", primary: true, action: () => { closeModal(); enterScreen("l4Intro"); } },
            ]
          );
        },
      },
    ]
  );
}

function getNearest(list, maxDistance = 0.09) {
  if (!runtime.ship) return null;
  let best = null;
  for (const item of list) {
    const d = distance(runtime.ship, item);
    if (d < maxDistance && (!best || d < best.d)) best = { item, d };
  }
  return best?.item || null;
}

function getNearestL4CollectTarget() {
  sanitizeL4Progress();
  const remaining = L4_ASTEROIDS.filter((a) => !state.l4.collected.includes(a.id));
  const nearby = getNearest(remaining, 0.13);
  if (nearby) return nearby;
  if (remaining.length === 1 && runtime.ship && distance(runtime.ship, remaining[0]) < 0.17) return remaining[0];
  return null;
}

function collectNearby() {
  if (state.screen === "l4Field") {
    if (isStationRefuelReady()) {
      completeStationRefuel();
      return;
    }
    sanitizeL4Progress();
    const asteroid = getNearestL4CollectTarget();
    if (!asteroid) {
      const target = getAutoTarget();
      runtime.hint = target
        ? `目标是 ${target.label}。点 A 自动靠近，或用方向键靠近后按 M。`
        : "再靠近 TK7、XL5 或尘埃计数区，然后按 M。";
      renderUI();
      return;
    }
    state.l4.collected.push(asteroid.id);
    runtime.hint = `${asteroid.type} 飞掠观测完成，请回答识别题。`;
    saveState();
    showModal(
      "真实目标已锁定",
      `<p><strong>${asteroid.type}</strong>：${asteroid.component}</p><p>${asteroid.quizKind === "element" ? `本次观测只给出元素符号 ${asteroid.symbol} 和质子数 ${asteroid.protons}，请你自己判断原子序数和类型。` : "请根据轨道观测判断它属于哪一类天体。"}</p>`
    );
    renderUI();
    return;
  }

  if (state.screen === "l5Field") {
    runtime.hint = "当前 L5 任务已经改为轨道挑战和羲和二号太阳侦探，不再采冰或挖矿。请按页面上的轨道修正、部署、成像、测磁场步骤继续。";
    renderUI();
  }
}

function getPendingL4Sample() {
  sanitizeL4Progress();
  return L4_ASTEROIDS.find((a) => state.l4.collected.includes(a.id) && !state.l4.matched.includes(a.id));
}

function matchL4(sampleId, slot) {
  sanitizeL4Progress();
  const sample = L4_ASTEROIDS.find((a) => a.id === sampleId);
  if (!sample) return;
  if (sample.slot !== slot) {
    runtime.hint = sample.quizKind === "element" ? "再想想：质子数等于原子序数，再判断它属于非金属、类金属还是金属。" : "再观察轨道：地球特洛伊会在日地 L4 附近做蝌蚪状漂移。";
    renderUI();
    return;
  }
  if (!state.l4.matched.includes(sample.id)) state.l4.matched.push(sample.id);
  state.resources.science += 10;
  addNote("l4l5");
  if (L4_ASTEROIDS.every((a) => state.l4.matched.includes(a.id))) completeTask("l4a");
  runtime.hint = `${sample.type} 判断正确，科研数据 +10。`;
  saveState();
  renderUI();
}

function sanitizeL4Progress() {
  const ids = new Set(L4_ASTEROIDS.map((a) => a.id));
  state.l4.collected = state.l4.collected.filter((id) => ids.has(id));
  state.l4.matched = state.l4.matched.filter((id) => ids.has(id));
}

function sanitizeStationProgress() {
  const ids = new Set(STATION_MODULES.map((module) => module.id));
  state.l4.stationSteps = (state.l4.stationSteps || []).filter((id, index, arr) => ids.has(id) && arr.indexOf(id) === index);
  if (state.flags.stationBuilt && state.l4.stationSteps.length < STATION_MODULES.length) {
    state.l4.stationSteps = STATION_MODULES.map((module) => module.id);
    state.l4.stationBuildStarted = true;
  }
}

function getL4ObservedCount() {
  sanitizeL4Progress();
  return state.l4.collected.length;
}

function getL4SolvedCount() {
  sanitizeL4Progress();
  return state.l4.matched.length;
}

function isL4ObservationComplete() {
  sanitizeL4Progress();
  return L4_ASTEROIDS.every((a) => state.l4.matched.includes(a.id));
}

function getStationBuildProgress() {
  sanitizeStationProgress();
  return { done: state.l4.stationSteps.length, total: STATION_MODULES.length };
}

function getNextStationModule() {
  sanitizeStationProgress();
  return STATION_MODULES.find((module) => !state.l4.stationSteps.includes(module.id));
}

function isStationModuleAvailable(moduleId) {
  sanitizeStationProgress();
  const index = STATION_MODULES.findIndex((module) => module.id === moduleId);
  if (index < 0 || state.l4.stationSteps.includes(moduleId)) return false;
  if (index === 0) return true;
  return state.l4.stationSteps.includes(STATION_MODULES[index - 1].id);
}

function formatStationCost(cost) {
  const parts = [];
  if (cost.fuel) parts.push(`燃料 ${cost.fuel}`);
  if (cost.minerals) parts.push(`矿物 ${cost.minerals}`);
  if (cost.parts) parts.push(`零件 ${cost.parts}`);
  return parts.length ? `消耗：${parts.join("，")}` : "消耗：无，进行系统检查";
}

function formatStationReward(module) {
  return module.rewardFuel ? `完成奖励：元旦号燃料 +${module.rewardFuel}` : "";
}

function canAffordStationModule(module) {
  return (!module.cost.fuel || state.resources.fuel >= module.cost.fuel) &&
    (!module.cost.minerals || state.resources.minerals >= module.cost.minerals) &&
    (!module.cost.parts || state.resources.parts >= module.cost.parts);
}

function spendStationCost(cost) {
  state.resources.fuel -= cost.fuel || 0;
  state.resources.minerals -= cost.minerals || 0;
  state.resources.parts -= cost.parts || 0;
}

function chooseStationReason(choice) {
  if (choice !== "stable") {
    runtime.hint = "选址不是看谁离太阳近，而是看能不能长期稳定停靠、少耗燃料。";
    renderUI();
    return;
  }
  state.l4.stationReason = true;
  runtime.hint = "判断正确：L4 稳定，像太空停车位，适合做服务区。";
  saveState();
  renderUI();
}

function buildStation() {
  if (state.screen !== "l4Field") return;
  sanitizeStationProgress();
  if (!isL4ObservationComplete()) {
    runtime.hint = "先完成 L4-A 的三个真实目标识别题，再建造加油站。";
    renderUI();
    return;
  }
  if (!state.l4.stationReason) {
    runtime.hint = "先回答选址理由：为什么 L4 适合建长期服务区？";
    renderUI();
    return;
  }
  if (state.flags.stationBuilt) {
    runtime.hint = "深空加油站已经建好，可以免费补充燃料。";
    renderUI();
    return;
  }
  state.l4.stationBuildStarted = true;
  const next = getNextStationModule();
  runtime.hint = next ? `建造台已打开。下一步：安装${next.name}。` : "所有模块已经安装完成。";
  saveState();
  renderUI();
}

function installStationModule(moduleId) {
  if (state.screen !== "l4Field") return;
  sanitizeStationProgress();
  const module = STATION_MODULES.find((item) => item.id === moduleId);
  if (!module) return;
  if (!state.l4.stationBuildStarted) {
    runtime.hint = "先按 B 打开深空加油站建造台。";
    renderUI();
    return;
  }
  if (!isStationModuleAvailable(module.id)) {
    const next = getNextStationModule();
    runtime.hint = next ? `请先安装 ${next.name}，建造需要按顺序进行。` : "所有模块已经安装完毕。";
    renderUI();
    return;
  }
  if (module.id === "refuel") {
    completeStationRefuel();
    return;
  }
  if (!canAffordStationModule(module)) {
    runtime.hint = `${module.name} 资源不足，需要 ${formatStationCost(module.cost).replace("消耗：", "")}。`;
    renderUI();
    return;
  }
  spendStationCost(module.cost);
  state.l4.stationSteps.push(module.id);
  runtime.hint = `${module.name} 完成：${module.purpose}`;
  if (getNextStationModule()?.id === "refuel") {
    runtime.hint = "前 7 个工程模块完成。第 8 步请控制当前元旦号飞到右侧对接口，靠近后按 M 对接补给；点 A 可以自动靠近。";
  }
  saveState();
  renderHud();
  renderUI();
}
function sanitizeL5Progress() {
  if (!Array.isArray(state.l5.corrections)) state.l5.corrections = [];
  if (!Array.isArray(state.l5.xiheSteps)) state.l5.xiheSteps = [];
  state.l5.corrections = state.l5.corrections.filter((id) => L5_CORRECTIONS.some((step) => step.id === id));
  state.l5.xiheSteps = state.l5.xiheSteps.filter((id) => XIHE_STEPS.some((step) => step.id === id));
  if (typeof state.l5.transferFuel !== "number") state.l5.transferFuel = 60;
  if (typeof state.l5.transferDay !== "number") state.l5.transferDay = 0;
  if (typeof state.l5.stormScore !== "number") state.l5.stormScore = 100;
}

function getNextL5Correction() {
  sanitizeL5Progress();
  return L5_CORRECTIONS[state.l5.corrections.length] || null;
}

function chooseL5Transfer(plan) {
  const option = L5_TRANSFER_OPTIONS.find((item) => item.id === plan);
  if (!option) return;
  state.l5.transferPlan = option.id;
  state.l5.corrections = [];
  state.l5.transferDay = 0;
  state.l5.transferFuel = 60;
  state.l5.orbitArrived = false;
  if (option.id === "slingshot") {
    runtime.hint = "试算结果可行。现在按顺序执行 4 次微弱修正，看看怎样在 800 天内进入 L5。";
  } else {
    runtime.hint = `${option.result} 请回到方案选择，找一个既省燃料又能赶上窗口的办法。`;
  }
  saveState();
  renderHud();
  renderUI();
}

function resetL5Transfer() {
  state.l5.transferPlan = "";
  state.l5.corrections = [];
  state.l5.transferDay = 0;
  state.l5.transferFuel = 60;
  runtime.hint = "重新打开轨道设计板。观察用时和燃料，不要只看路线像不像直线。";
  saveState();
  renderUI();
}

function applyL5Correction(correctionId) {
  sanitizeL5Progress();
  if (state.completed.l5a) {
    runtime.hint = "元旦号已经进入 L5 驻留轨道，可以开始羲和二号任务。";
    renderUI();
    return;
  }
  if (state.l5.transferPlan !== "slingshot") {
    runtime.hint = "先选择试算可行的转移方案，再执行轨道修正。";
    renderUI();
    return;
  }
  const next = getNextL5Correction();
  const step = correctionId ? L5_CORRECTIONS.find((item) => item.id === correctionId) : next;
  if (!next || !step) return;
  if (step.id !== next.id) {
    runtime.hint = `顺序不对。下一步应该执行：${next.name}。`;
    renderUI();
    return;
  }
  if (state.l5.transferFuel < step.fuel || state.resources.fuel < step.fuel) {
    runtime.hint = "燃料不够，不能硬推。先回到轨道方案，选择更省燃料的修正序列。";
    renderUI();
    return;
  }
  state.l5.corrections.push(step.id);
  state.l5.transferFuel -= step.fuel;
  state.l5.transferDay = step.day;
  state.resources.fuel -= step.fuel;
  runtime.hint = `${step.name}完成：${step.purpose}`;

  if (state.l5.corrections.length === L5_CORRECTIONS.length) {
    state.l5.orbitArrived = true;
    state.l5.transferDay = 800;
    completeTask("l5a");
    addNote("l5");
    state.resources.science += 10;
    runtime.ship = { x: POINTS.l5.x + 0.03, y: POINTS.l5.y - 0.03, vx: 0, vy: 0 };
    saveState();
    renderHud();
    renderUI();
    showModal(
      "抵达 L5",
      "<p>元旦号用引力弹弓和 4 次微弱修正，在 800 天内进入 L5 附近驻留轨道。L5 与太阳、地球构成等边三角形，飞船可以用很少燃料长期保持相对位置。</p>",
      [{ label: "架设羲和二号望远镜", primary: true, action: () => { closeModal(); renderUI(); } }]
    );
    return;
  }

  saveState();
  renderHud();
  renderUI();
}

function startXiheMission() {
  sanitizeL5Progress();
  if (!state.completed.l5a) {
    runtime.hint = "先完成 800 天轨道挑战，抵达 L5 后才能架设望远镜。";
    renderUI();
    return;
  }
  state.l5.xiheDeployed = true;
  if (!state.l5.xiheSteps.includes("deploy")) state.l5.xiheSteps.push("deploy");
  runtime.hint = "羲和二号服务舱、太阳翼和超稳指向平台已部署。公开资料尚无在轨真机照，这里使用载荷配置示意模型。";
  saveState();
  renderUI();
}

function xiheTrack() {
  sanitizeL5Progress();
  if (!state.l5.xiheDeployed) {
    runtime.hint = "先架设 L5 太阳望远镜，再追踪太阳黑子。";
    renderUI();
    return;
  }
  if (!state.l5.xiheSteps.includes("photo")) state.l5.xiheSteps.push("photo");
  runtime.hint = "LECI/IMPACH 成像完成：L5 侧视角发现一个太阳黑子群，几天后会随太阳自转转向地球。";
  saveState();
  renderUI();
}

function measureXiheField() {
  sanitizeL5Progress();
  if (!state.l5.xiheSteps.includes("photo")) {
    runtime.hint = "先拍摄太阳黑子，再测量磁场。";
    renderUI();
    return;
  }
  if (!state.l5.xiheSteps.includes("magnet")) state.l5.xiheSteps.push("magnet");
  runtime.hint = "SMT/PINS 数据：黑子群附近磁场扭结明显，太阳风粒子也在增强。下一步用 HEART 做高能辐射确认。";
  saveState();
  renderUI();
}

function activateXiheHighEnergy() {
  sanitizeL5Progress();
  if (!state.l5.xiheSteps.includes("magnet")) {
    runtime.hint = "先完成侧视成像和磁场/太阳风测量，再启动 HEART 高能太阳望远镜。";
    renderUI();
    return;
  }
  if (!state.l5.xiheSteps.includes("heart")) state.l5.xiheSteps.push("heart");
  runtime.hint = "HEART 高能太阳望远镜确认：活动区有高能增强，结合磁场扭结，需要做空间天气预报判断。";
  saveState();
  renderUI();
}

function chooseXihePrediction(choice) {
  sanitizeL5Progress();
  if (!state.l5.xiheSteps.includes("photo") || !state.l5.xiheSteps.includes("magnet") || !state.l5.xiheSteps.includes("heart")) {
    runtime.hint = "数据还不够。先完成 LECI/IMPACH 成像、SMT/PINS 测量和 HEART 高能确认，再做预报判断。";
    renderUI();
    return;
  }
  state.l5.prediction = choice;
  if (choice === "active-region") {
    if (!state.l5.xiheSteps.includes("predict")) state.l5.xiheSteps.push("predict");
    runtime.hint = "判断正确：黑子群和扭结磁场一起出现，需要提前 4-5 天给地球预警。";
  } else {
    state.l5.stormScore = Math.max(0, state.l5.stormScore - 10);
    runtime.hint = "判断偏晚，预警分 -10。L5 的优势就是比地球正面观测更早看见活动区。";
  }
  saveState();
  renderUI();
}

function sendXiheWarning() {
  sanitizeL5Progress();
  if (!state.completed.l5a) {
    runtime.hint = "先抵达 L5，再发送空间天气预警。";
    renderUI();
    return;
  }
  if (state.l5.prediction !== "active-region") {
    runtime.hint = "还不能发正式预警。先用照片和磁场数据判断空间天气风险。";
    renderUI();
    return;
  }
  if (!state.l5.xiheSteps.includes("warning")) state.l5.xiheSteps.push("warning");
  completeTask("l5b");
  addNote("l5");
  state.resources.science += 15;
  runtime.hint = "预警发送成功：地球基地有 4-5 天准备时间。";
  saveState();
  renderHud();
  renderUI();
  showModal("L5 太阳侦探完成", `<p>羲和二号从日地 L5 侧视太阳，追踪太阳黑子、测量磁场，并把耀斑和日冕物质抛射风险提前发回地球。当前空间天气预警分：${state.l5.stormScore}。</p>`, [
    { label: "参加通关考核", primary: true, action: () => { closeModal(); enterScreen("quiz"); } },
  ]);
}

function skipXiheWarning() {
  if (state.completed.l5b) return;
  state.l5.stormMissed = true;
  state.l5.stormScore = Math.max(0, state.l5.stormScore - 20);
  runtime.hint = "错过预警：地磁暴影响卫星通信，预警分 -20。重新分析照片和磁场，及时发送预警。";
  saveState();
  renderUI();
}

function getPendingL5Mineral() {
  return L5_MINERALS.find((m) => state.l5.scanned.includes(m.id) && !state.l5.matched.includes(m.id));
}

function scanNearby() {
  runtime.hint = state.screen === "l5Field"
    ? "当前 L5 任务不做矿物扫描。请按羲和二号流程完成成像、磁场和高能观测。"
    : "当前页面没有扫描任务。";
  renderUI();
}

function runExperiment() {
  runtime.hint = state.screen === "l5Field"
    ? "当前 L5 任务不做采冰实验。请继续羲和二号太阳侦探任务。"
    : "当前页面没有实验任务。";
  renderUI();
}

function chooseIceUse(choice) {
  if (choice !== "life") {
    runtime.hint = "冰不是装饰品。它能提供水，分解后还能得到氧气和燃料。";
    renderUI();
    return;
  }
  state.l5.iceUse = true;
  runtime.hint = "判断正确：冰可以变成水、氧气和火箭燃料。现在按 Q 做实验。";
  saveState();
  renderUI();
}

function matchL5(mineralId, slot) {
  const mineral = L5_MINERALS.find((m) => m.id === mineralId);
  if (!mineral) return;
  if (slot !== mineral.element) {
    runtime.hint = `${mineral.name} 的主要配对元素不是 ${slot}，再看扫描结果。`;
    renderUI();
    return;
  }
  if (!state.l5.matched.includes(mineral.id)) state.l5.matched.push(mineral.id);
  state.resources.science += 10;
  runtime.hint = "配对成功，科研数据 +10，元素周期表小图鉴解锁一项。";
  if (L5_MINERALS.every((m) => state.l5.matched.includes(m.id))) {
    completeTask("l5b");
    addNote("l4l5");
  }
  saveState();
  renderUI();

  if (state.completed.l5a && state.completed.l5b) {
    showModal("L4 和 L5 总结", "<p>L4 和 L5 是拉格朗日点中的黄金地带，既有资源又稳定。未来深空探索可以从这里开始！</p>", [
      { label: "参加知识测试", primary: true, action: () => { closeModal(); enterScreen("quiz"); } },
    ]);
  }
}

function answerQuiz(index) {
  const quiz = runtime.quiz;
  if (quiz.answered) return;
  const item = QUIZ_QUESTIONS[quiz.order[quiz.index]];
  quiz.answered = true;
  quiz.chosen = index;
  if (index === item.correct) {
    quiz.correct += 1;
    quiz.feedback = "答对了，+1 分。";
  } else {
    quiz.feedback = "答错也没关系。";
  }
  renderUI();
}

function nextQuiz() {
  const quiz = runtime.quiz;
  if (quiz.index >= quiz.order.length - 1) {
    showQuizPassModal();
    return;
  }
  quiz.index += 1;
  quiz.answered = false;
  quiz.chosen = null;
  quiz.feedback = "";
  renderUI();
}

function showQuizPassModal() {
  const quiz = runtime.quiz;
  showModal(
    "恭喜你通关啦！",
    `<p>你完成了拉格朗日小博士测试，得分 ${quiz.correct}/${quiz.order.length}。让我们一起点亮太空，去看元旦号的人工流星雨庆祝任务！</p>`,
    [
      {
        label: "点亮太空",
        primary: true,
        action: () => {
          completeTask("quiz");
          addBadge(quiz.correct === quiz.order.length ? "三体问题小专家" : "拉格朗日点专家");
          addBadge("拉格朗日点专家");
          saveState();
          closeModal();
          enterScreen("celebration");
        },
      },
    ]
  );
}

function runFreeExperiment(pointLabel) {
  const rewards = {
    L1: "重新生成太阳活动报告，科研数据 +5。",
    L2: "重新记录系外行星光谱，科研数据 +5。",
    L3: "完成一次 L3 通信模拟，科研数据 +5。",
    L4: "检查深空加油站并补充燃料，燃料 +10。",
    L5: "复做一次 L5 空间天气预警演练，科研数据 +5。",
  };
  if (pointLabel === "L4") state.resources.fuel += 10;
  else if (pointLabel === "L5") state.resources.science += 5;
  else state.resources.science += 5;
  runtime.hint = rewards[pointLabel];
  saveState();
  renderUI();
}

function update(now) {
  const dt = Math.min(40, now - lastTick);
  lastTick = now;

  if (state.screen === "overview" && elapsed(now) > 2200) {
    state.flags.overviewSeen = true;
    saveState();
    enterScreen("modeSelect");
  }
  if (state.screen === "intro") {
    const launch = getLaunchStage(now);
    if (launch.animating) runtime.launchAnimating = true;
    if (runtime.launchAnimating && !launch.animating) {
      runtime.launchAnimating = false;
      renderUI();
    }
  }
  if (state.screen === "l3" && runtime.l3Choice === "go" && now - runtime.l3Start > 3800 && !runtime.l3Done) {
    runtime.l3Done = true;
    completeTask("l3");
    addNote("l3");
    addBadge("勇敢的探险家");
    saveState();
    showL3BraveryResult();
  }

  if (["l1Flight", "l2Approach", "l4Field", "l5Field"].includes(state.screen)) {
    updateShip(dt);
  }

  if (state.screen === "l4Field" && runtime.stationRefuelDemoStart) {
    const refuelElapsed = now - runtime.stationRefuelDemoStart;
    if (refuelElapsed < 5900 && now - lastDomRender > 260 && canAutoRenderUI(now)) {
      lastDomRender = now;
      renderUI();
    }
    if (refuelElapsed >= 5900 && !runtime.stationRefuelModalShown) {
      runtime.stationRefuelModalShown = true;
      runtime.hint = "深空加油站建成，元旦号燃料补给完成。";
      renderUI();
      showModal("深空加油站建成并补给完成", "<p>你按真实空间站思路完成了中心桁架、核心舱、电推进太阳翼、散热器、补给舱、对接口和加注管线。刚才的动画展示了机械臂伸展、元旦号对接、燃油粒子流动和补给完成灯光闪烁。未来从 L4 出发去更远星球会更从容。</p>", [
        { label: "前往 L5", primary: true, action: () => { closeModal(); enterScreen("l5Intro"); } },
      ]);
    }
  }

  if (state.screen === "l2Route" && runtime.routeAnim) {
    const routeElapsed = now - runtime.routeAnim.start;
    if (routeElapsed > 2500 && !runtime.routeAnim.done) {
      runtime.routeAnim.done = true;
      const route = runtime.routeAnim.route;
      const info = L2_ROUTE_INFO[route];
      state.flags.l2RouteTrials = Array.isArray(state.flags.l2RouteTrials) ? state.flags.l2RouteTrials : [];
      if (!state.flags.l2RouteTrials.includes(route)) state.flags.l2RouteTrials.push(route);
      saveState();
      runtime.routeAnim = null;
      const remaining = Object.keys(L2_ROUTE_INFO).filter((key) => !state.flags.l2RouteTrials.includes(key));
      if (!remaining.length) {
        saveState();
        runtime.routeFeedback = `${info.name}-${info.title}-用时 ${info.time}。三条路线都飞完了。宸宸，你选对了吗？你知道为什么最快的路不是距离最短的路吗？`;
        renderUI();
      } else {
        runtime.routeFeedback = `勇敢的宸宸，你有冒险家的精神！${info.name}-${info.title}-用时 ${info.time}。再尝试一下其他线路会有惊喜。`;
        renderUI();
      }
    }
  }

  if (state.screen === "l1b" && canAutoRenderUI(now)) {
    const flareDone = runtime.flareAnimationStarted && !runtime.flareAnimationDoneRendered && now - runtime.flareStart > 6400;
    const impactDone = runtime.flareImpactSim && !runtime.flareImpactDoneRendered && now - runtime.flareImpactStart > 4300;
    if (flareDone || impactDone) {
      runtime.flareAnimationDoneRendered = runtime.flareAnimationDoneRendered || flareDone;
      runtime.flareImpactDoneRendered = runtime.flareImpactDoneRendered || impactDone;
      renderUI();
    }
  }

  const dynamicScreens = ["overview", "gravityIntro", "l1Flight", "l2Approach", "l3"];
  const l1Elapsed = state.screen === "l1a" && runtime.measureStarted ? now - runtime.counterStart : 0;
  const l1aMeasuring = state.screen === "l1a" && runtime.measureStarted && l1Elapsed < 3200;
  const l1aMeasureReady = state.screen === "l1a" && runtime.measureStarted && l1Elapsed >= 2200 && !runtime.l1MeasureDoneRendered;
  if ((dynamicScreens.includes(state.screen) || l1aMeasuring || l1aMeasureReady) && now - lastDomRender > 250 && canAutoRenderUI(now)) {
    lastDomRender = now;
    renderUI();
    if (l1aMeasureReady) runtime.l1MeasureDoneRendered = true;
  }
}

function updateShip(dt) {
  const ship = runtime.ship;
  if (!ship) return;
  const accel = 0.00000062 * dt;
  const friction = state.screen === "l1Flight" || state.screen === "l2Approach" ? 0.992 : 0.986;
  let ax = 0;
  let ay = 0;

  if (keys.has("arrowleft") || keys.has("a")) ax -= accel;
  if (keys.has("arrowright") || keys.has("d")) ax += accel;
  if (keys.has("arrowup") || keys.has("w")) ay -= accel;
  if (keys.has("arrowdown") || keys.has("s")) ay += accel;

  if (runtime.autopilot) {
    const target = runtime.target || getAutoTarget();
    if (target) {
      const dx = target.x - ship.x;
      const dy = target.y - ship.y;
      const dist = Math.max(0.001, Math.hypot(dx, dy));
      const desiredSpeed = dist < 0.025 ? 0 : clamp(dist * 0.03, 0.00012, 0.00078);
      const desiredVx = (dx / dist) * desiredSpeed;
      const desiredVy = (dy / dist) * desiredSpeed;
      ax += (desiredVx - ship.vx) * 0.012;
      ay += (desiredVy - ship.vy) * 0.012;
      if (dist < 0.04 && state.screen === "l4Field") {
        runtime.hint = isStationRefuelReady()
          ? "已经靠近加油站对接口，可以按 M 对接补给。"
          : "已经靠近目标，可以按 M 飞掠观测。";
      }
    }
  }

  ship.vx += ax;
  ship.vy += ay;
  const maxSpeed = state.screen === "l1Flight" || state.screen === "l2Approach" ? 0.002 : 0.0016;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > maxSpeed) {
    ship.vx = (ship.vx / speed) * maxSpeed;
    ship.vy = (ship.vy / speed) * maxSpeed;
  }
  ship.x = clamp(ship.x + ship.vx * dt, 0.04, 0.96);
  ship.y = clamp(ship.y + ship.vy * dt, 0.08, 0.92);
  ship.vx *= friction;
  ship.vy *= friction;

  if (state.screen === "l1Flight") checkDock(POINTS.l1, 0.035, 0.00042, () => {
    state.flags.l1Arrived = true;
    saveState();
    showModal("L1 校准完成", "<p>元旦号已经稳定在太阳和地球之间，与两者保持直线。现在开始测距任务。</p>", [
      { label: "打开测距仪", primary: true, action: () => { closeModal(); enterScreen("l1a"); } },
    ]);
  });

  if (state.screen === "l2Approach") checkDock(runtime.target, 0.04, 0.0005, () => {
    state.flags.l2Rendezvous = true;
    saveState();
    showModal("会合成功", "<p>元旦号已经与詹姆斯·韦伯太空望远镜会合，可以协同观测系外行星了。</p>", [
      { label: "开始观测", primary: true, action: () => { closeModal(); enterScreen("l2Task"); } },
    ]);
  });
}

function getAutoTarget() {
  if (state.screen === "l4Field") {
    if (isStationRefuelReady()) return getStationDockTarget();
    sanitizeL4Progress();
    return L4_ASTEROIDS.find((a) => !state.l4.collected.includes(a.id)) || POINTS.l4;
  }
  if (state.screen === "l5Field") {
    return POINTS.l5;
  }
  return runtime.target;
}

function checkDock(target, radius, speedLimit, done) {
  const ship = runtime.ship;
  if (runtime.docked) return;
  const d = distance(ship, target);
  const speed = Math.hypot(ship.vx, ship.vy);
  if (d < radius && speed < speedLimit) {
    runtime.dockTimer = (runtime.dockTimer || 0) + 0.04;
    runtime.hint = "位置和速度都很好，正在校准。";
    if (runtime.dockTimer >= 1) {
      runtime.docked = true;
      done();
    }
  } else {
    runtime.dockTimer = Math.max(0, (runtime.dockTimer || 0) - 0.03);
    if (d < radius && speed >= speedLimit) runtime.hint = "速度太快了，轻轻反向喷气减速。";
  }
}

function draw(now) {
  ctx.clearRect(0, 0, viewW, viewH);
  drawSpace(now);

  switch (state.screen) {
    case "intro":
      drawIntro(now);
      break;
    case "overview":
    case "modeSelect":
    case "missionReplay":
    case "freeExplore":
      drawSystemMap(now);
      break;
    case "gravityIntro":
      drawGravityIntro(now);
      break;
    case "l1Flight":
    case "l1a":
    case "l1b":
      drawL1Scene(now);
      break;
    case "l2Route":
      drawL2Route(now);
      break;
    case "l2Approach":
    case "l2Task":
      drawL2Scene(now);
      break;
    case "l3":
      drawL3Scene(now);
      break;
    case "l4Intro":
    case "l4Field":
      drawL4Scene(now);
      break;
    case "l5Intro":
    case "l5Field":
      drawL5Scene(now);
      break;
    case "quiz":
      drawSystemMap(now);
      break;
    case "celebration":
      drawCelebration(now);
      break;
    case "freePoint":
      drawFreePoint(now, runtime.data.point || "L1");
      break;
    default:
      drawSystemMap(now);
  }
}

function drawSpace(now) {
  const theme = getSpaceTheme();
  const enhanced = isThreeVisualActive();
  const gradient = ctx.createLinearGradient(0, 0, 0, viewH);
  gradient.addColorStop(0, theme.top);
  gradient.addColorStop(0.52, theme.mid);
  gradient.addColorStop(1, theme.bottom);
  ctx.save();
  if (enhanced) ctx.globalAlpha = state.screen === "intro" ? 0.28 : 0.34;
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.restore();

  ctx.save();
  if (enhanced) ctx.globalAlpha = 0.55;
  drawNebulaLayer(now, theme);
  ctx.restore();

  for (const star of stars) {
    const drift = (now * 0.000006 * (0.25 + star.layer) + star.x) % 1;
    const alpha = 0.28 + Math.sin(now * 0.0015 + star.twinkle * Math.PI * 2) * 0.22 + star.layer * 0.18;
    ctx.globalAlpha = clamp(alpha, 0.08, 0.82) * (enhanced ? 0.52 : 1);
    ctx.fillStyle = star.color;
    ctx.beginPath();
    ctx.arc(drift * viewW, star.y * viewH, star.r * (0.62 + star.layer * 0.7), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.save();
  if (enhanced) ctx.globalAlpha = 0.42;
  drawScanRays(now, theme);
  ctx.restore();
}

function getSpaceTheme() {
  const groups = {
    intro: { top: "#07111d", mid: "#0c2634", bottom: "#123241", accent: "98, 217, 211", warm: "255, 178, 94" },
    sun: { top: "#090b15", mid: "#151627", bottom: "#211624", accent: "255, 177, 82", warm: "255, 98, 86" },
    deep: { top: "#060915", mid: "#0b1428", bottom: "#111b34", accent: "125, 183, 255", warm: "190, 147, 255" },
    trojan: { top: "#06100f", mid: "#0b1d22", bottom: "#10281e", accent: "130, 229, 124", warm: "255, 209, 102" },
    celebration: { top: "#050b16", mid: "#081827", bottom: "#102330", accent: "157, 232, 255", warm: "255, 138, 76" },
    default: { top: "#050b16", mid: "#081627", bottom: "#101a28", accent: "98, 217, 211", warm: "125, 183, 255" },
  };
  if (state.screen === "intro") return groups.intro;
  if (["l1Flight", "l1a", "l1b"].includes(state.screen)) return groups.sun;
  if (["l2Route", "l2Approach", "l2Task", "l3"].includes(state.screen)) return groups.deep;
  if (["l4Intro", "l4Field", "l5Intro", "l5Field"].includes(state.screen)) return groups.trojan;
  if (state.screen === "celebration") return groups.celebration;
  return groups.default;
}

function drawNebulaLayer(now, theme) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const clouds = [
    { x: 0.16, y: 0.24, r: 0.42, color: theme.accent, speed: 0.00011 },
    { x: 0.72, y: 0.14, r: 0.34, color: theme.warm, speed: -0.00009 },
    { x: 0.52, y: 0.78, r: 0.48, color: theme.accent, speed: 0.00007 },
  ];
  clouds.forEach((cloud, index) => {
    const wobbleX = Math.sin(now * cloud.speed + index * 1.7) * viewW * 0.045;
    const wobbleY = Math.cos(now * cloud.speed * 1.3 + index) * viewH * 0.035;
    const x = cloud.x * viewW + wobbleX;
    const y = cloud.y * viewH + wobbleY;
    const radius = Math.max(viewW, viewH) * cloud.r;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, `rgba(${cloud.color}, 0.16)`);
    glow.addColorStop(0.34, `rgba(${cloud.color}, 0.06)`);
    glow.addColorStop(1, `rgba(${cloud.color}, 0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, viewW, viewH);
  });
  ctx.restore();
}

function drawScanRays(now, theme) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = 0.22;
  const sweep = (now * 0.00005) % 1;
  const x = viewW * sweep;
  const beam = ctx.createLinearGradient(x - 90, 0, x + 90, 0);
  beam.addColorStop(0, `rgba(${theme.accent}, 0)`);
  beam.addColorStop(0.5, `rgba(${theme.accent}, 0.16)`);
  beam.addColorStop(1, `rgba(${theme.accent}, 0)`);
  ctx.fillStyle = beam;
  ctx.fillRect(x - 90, 0, 180, viewH);
  ctx.restore();
}

function drawIntro(now) {
  const launch = getLaunchStage(now);
  const { progress } = launch;
  const bounds = getSceneBounds();
  const groundY = bounds.y + bounds.h * 0.82;
  const padX = bounds.x + bounds.w * 0.2;
  const earthR = sceneSize() * 0.74;
  const earthCenter = { x: bounds.x + bounds.w * 0.38, y: bounds.y + bounds.h * 1.16 };

  drawEarthLaunchSurface(bounds, groundY, now);
  drawLaunchAtmosphere(earthCenter, earthR, progress);
  drawLaunchTrajectory(progress, now);
  drawIntroCinematicLight(bounds, progress, now);

  drawLaunchPad(padX, groundY);
  drawRunwayLights(padX, groundY, now);

  if (progress < 0.2) {
    const introCharacters = getIntroCharacterLayout(progress);
    const boardRun = introCharacters.boardRun;
    drawBoardingRamp(padX, groundY);
    if (boardRun < 0.94) {
      const movingToShip = boardRun > 0.02;
      drawDog(introCharacters.dog.x, introCharacters.dog.y, now, { moving: movingToShip });
      drawBoy(introCharacters.boy.x, introCharacters.boy.y, now, { moving: movingToShip });
      if (boardRun < 0.12) {
        const compactLandscape = isCompactLandscapeLayout();
        const speechBounds = getSceneBounds();
        const speechX = compactLandscape
          ? Math.min(introCharacters.boy.x + 92, speechBounds.x + speechBounds.w - 120)
          : introCharacters.boy.x + 160;
        const speechMaxWidth = compactLandscape ? Math.max(230, Math.min(330, speechBounds.w - 28)) : 410;
        const speechY = Math.max(speechBounds.y + 96, introCharacters.boy.footY - (compactLandscape ? 142 : 160));
        drawSpeechBubble(CHENCHEN_OPENING_LINE, speechX, speechY, { maxWidth: speechMaxWidth, fontSize: compactLandscape ? 14 : 17 });
      }
    } else {
      drawLabelBox("宸宸和元旦已进舱", padX + 150, groundY - 210, 16, "#82e57c");
    }
  }

  if (launch.step.id === "countdown") {
    const count = launch.phaseProgress < 0.34 ? "3" : launch.phaseProgress < 0.67 ? "2" : "1";
    drawFloatingText(count, padX + 110, groundY - 190, 62, "#ffd166");
  }

  const rocket = getLaunchPosition(progress);
  drawLaunchRocket(rocket.x, rocket.y, rocket.angle, 1.08, progress > 0.17 && progress < 0.94, now);
  drawLaunchTelemetry(progress, rocket, now);
}

function getIntroCharacterLayout(progress = 0) {
  const bounds = getSceneBounds();
  const groundY = bounds.y + bounds.h * 0.82;
  const padX = bounds.x + bounds.w * 0.2;
  const boardRun = clamp(progress / 0.12, 0, 1);
  const t = easeInOut(boardRun);
  const startBoy = { x: bounds.x + bounds.w * 0.56, y: groundY - 18 };
  const startDog = { x: bounds.x + bounds.w * 0.72, y: groundY - 10 };
  const endBoy = { x: padX - 42, y: groundY - 22 };
  const endDog = { x: padX + 62, y: groundY - 12 };
  const boy = {
    x: startBoy.x + (endBoy.x - startBoy.x) * t,
    y: startBoy.y + (endBoy.y - startBoy.y) * t - Math.sin(boardRun * Math.PI) * 6,
  };
  const dog = {
    x: startDog.x + (endDog.x - startDog.x) * t,
    y: startDog.y + (endDog.y - startDog.y) * t - Math.sin(boardRun * Math.PI) * 4,
  };
  boy.footY = boy.y + 28;
  dog.footY = dog.y + 16;
  return { boy, dog, boardRun };
}

function drawEarthLaunchSurface(bounds, groundY, now) {
  const cx = bounds.x + bounds.w * 0.43;
  const cy = bounds.y + bounds.h * 1.31;
  const r = Math.max(bounds.w * 0.56, bounds.h * 0.86);
  const earthTexture = getEarthGlobeTexture();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  if (earthTexture) {
    const spin = Math.sin(now * 0.00018) * r * 0.025;
    ctx.drawImage(earthTexture, cx - r + spin, cy - r, r * 2.08, r * 2);
  } else {
    const ocean = ctx.createRadialGradient(cx - r * 0.28, cy - r * 0.42, r * 0.08, cx, cy, r);
    ocean.addColorStop(0, "#bcefff");
    ocean.addColorStop(0.24, "#286fb5");
    ocean.addColorStop(0.62, "#123a78");
    ocean.addColorStop(1, "#05152d");
    ctx.fillStyle = ocean;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  const night = ctx.createLinearGradient(cx - r * 0.62, cy - r * 0.85, cx + r * 0.82, cy - r * 0.2);
  night.addColorStop(0, "rgba(255, 255, 255, 0.06)");
  night.addColorStop(0.48, "rgba(20, 64, 92, 0.04)");
  night.addColorStop(0.86, "rgba(0, 6, 20, 0.56)");
  ctx.fillStyle = night;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = 0.42;
  for (let i = 0; i < 9; i += 1) {
    const px = cx - r * 0.62 + i * r * 0.19;
    const py = cy - r * (0.58 + Math.sin(now * 0.0008 + i) * 0.025);
    ctx.fillStyle = "rgba(255,255,255,0.42)";
    ctx.beginPath();
    ctx.ellipse(px, py, r * (0.08 + (i % 3) * 0.018), r * 0.018, -0.18 + i * 0.06, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.restore();

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 4; i += 1) {
    ctx.strokeStyle = `rgba(127, 219, 255, ${0.36 - i * 0.07})`;
    ctx.lineWidth = 7 + i * 8;
    ctx.beginPath();
    ctx.arc(cx, cy, r + i * 14, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.34;
  const aurora = ctx.createLinearGradient(bounds.x, groundY - bounds.h * 0.32, bounds.x + bounds.w, groundY - bounds.h * 0.08);
  aurora.addColorStop(0, "rgba(98,217,211,0)");
  aurora.addColorStop(0.36, "rgba(98,217,211,0.23)");
  aurora.addColorStop(0.58, "rgba(130,229,124,0.16)");
  aurora.addColorStop(1, "rgba(98,217,211,0)");
  ctx.strokeStyle = aurora;
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(bounds.x + bounds.w * 0.08, groundY - 124);
  ctx.bezierCurveTo(bounds.x + bounds.w * 0.32, groundY - 180, bounds.x + bounds.w * 0.58, groundY - 126, bounds.x + bounds.w * 0.9, groundY - 168);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  const padShadow = ctx.createLinearGradient(0, groundY - 10, 0, viewH);
  padShadow.addColorStop(0, "rgba(5, 12, 18, 0.08)");
  padShadow.addColorStop(0.24, "rgba(8, 15, 22, 0.58)");
  padShadow.addColorStop(1, "rgba(2, 8, 14, 0.92)");
  ctx.fillStyle = padShadow;
  ctx.fillRect(0, groundY - 10, viewW, viewH - groundY + 10);

  const deck = ctx.createLinearGradient(0, groundY - 30, 0, groundY + 18);
  deck.addColorStop(0, "rgba(126, 148, 164, 0.7)");
  deck.addColorStop(1, "rgba(30, 45, 58, 0.92)");
  ctx.fillStyle = deck;
  ctx.beginPath();
  ctx.moveTo(bounds.x, groundY + 2);
  ctx.lineTo(bounds.x + bounds.w * 0.44, groundY - 46);
  ctx.lineTo(bounds.x + bounds.w * 0.92, groundY + 8);
  ctx.lineTo(bounds.x + bounds.w, viewH);
  ctx.lineTo(bounds.x, viewH);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(192, 226, 255, 0.34)";
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 13]);
  ctx.beginPath();
  ctx.moveTo(bounds.x + bounds.w * 0.06, groundY + 18);
  ctx.quadraticCurveTo(bounds.x + bounds.w * 0.44, groundY - 38, bounds.x + bounds.w * 0.82, groundY + 14);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < 8; i += 1) {
    const px = bounds.x + bounds.w * (0.1 + i * 0.1);
    const py = groundY - 110 + Math.sin(now * 0.0016 + i * 0.7) * 10;
    ctx.fillStyle = `rgba(255,255,255,${0.12 + (i % 3) * 0.05})`;
    ctx.beginPath();
    ctx.ellipse(px, py, bounds.w * (0.035 + (i % 2) * 0.012), bounds.h * 0.01, 0.03, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";

  drawFloatingText("地球发射场", bounds.x + bounds.w * 0.2, groundY + 38, 18, "#c7f5ff");
  ctx.restore();
}

function drawIntroCinematicLight(bounds, progress, now) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const sunX = bounds.x + bounds.w * 0.1;
  const sunY = bounds.y + bounds.h * 0.18;
  const flare = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, bounds.w * 0.42);
  flare.addColorStop(0, "rgba(255, 204, 128, 0.18)");
  flare.addColorStop(0.2, "rgba(255, 178, 94, 0.08)");
  flare.addColorStop(1, "rgba(255, 178, 94, 0)");
  ctx.fillStyle = flare;
  ctx.fillRect(0, 0, viewW, viewH);

  const liftGlow = clamp((progress - 0.16) / 0.16, 0, 1);
  if (liftGlow > 0) {
    const padX = bounds.x + bounds.w * 0.2;
    const groundY = bounds.y + bounds.h * 0.82;
    const glow = ctx.createRadialGradient(padX, groundY - 48, 0, padX, groundY - 48, 220);
    glow.addColorStop(0, `rgba(255, 136, 64, ${0.35 * liftGlow})`);
    glow.addColorStop(0.38, `rgba(255, 209, 102, ${0.18 * liftGlow})`);
    glow.addColorStop(1, "rgba(255, 136, 64, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(padX - 230, groundY - 260, 460, 360);
  }
  ctx.restore();
}

function getLaunchPathPoints() {
  const bounds = getSceneBounds();
  const groundY = bounds.y + bounds.h * 0.82;
  return {
    p0: { x: bounds.x + bounds.w * 0.2, y: groundY - 118 },
    p1: { x: bounds.x + bounds.w * 0.2, y: bounds.y + bounds.h * 0.36 },
    p2: { x: bounds.x + bounds.w * 0.36, y: bounds.y + bounds.h * 0.18 },
    p3: { x: bounds.x + bounds.w * 0.54, y: bounds.y + bounds.h * 0.1 },
    p4: { x: bounds.x + bounds.w * 0.69, y: bounds.y + bounds.h * 0.13 },
    p5: { x: bounds.x + bounds.w * 0.83, y: bounds.y + bounds.h * 0.09 },
  };
}

function sampleLaunchFlight(u) {
  const { p0, p1, p2, p3, p4, p5 } = getLaunchPathPoints();
  if (u <= 0.55) return bezier(p0, p1, p2, easeInOut(u / 0.55));
  if (u <= 0.78) return bezier(p2, p3, p4, easeInOut((u - 0.55) / 0.23));
  const bounds = getSceneBounds();
  return bezier(p4, { x: bounds.x + bounds.w * 0.8, y: bounds.y + bounds.h * 0.09 }, p5, easeInOut((u - 0.78) / 0.22));
}

function getLaunchPosition(progress) {
  const { p0 } = getLaunchPathPoints();
  const lift = 0.18;
  if (progress < lift) return { ...p0, angle: -Math.PI / 2, flight: 0 };
  const flight = clamp((progress - lift) / 0.78, 0, 1);
  const p = sampleLaunchFlight(flight);
  if (flight < 0.016) return { ...p, angle: -Math.PI / 2, flight };
  const prev = sampleLaunchFlight(clamp(flight - 0.012, 0, 1));
  return { ...p, angle: Math.atan2(p.y - prev.y, p.x - prev.x), flight };
}

function drawLaunchAtmosphere(center, radius, progress) {
  ctx.save();
  for (let i = 0; i < 3; i += 1) {
    ctx.strokeStyle = `rgba(125, 183, 255, ${0.16 - i * 0.035})`;
    ctx.lineWidth = 18 - i * 4;
    ctx.beginPath();
    ctx.ellipse(center.x, center.y, radius + 44 + i * 34, radius * 0.38 + i * 18, -0.02, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
  }
  ctx.setLineDash([8, 10]);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(center.x, center.y, radius + 122, radius * 0.46, -0.02, Math.PI * 1.08, Math.PI * 1.85);
  ctx.stroke();
  ctx.setLineDash([]);
  const bounds = getSceneBounds();
  if (progress > 0.56) drawFloatingText("近地停泊轨道", bounds.x + bounds.w * 0.58, bounds.y + bounds.h * 0.1, 18, "#9de8ff");
  ctx.restore();
}

function drawLaunchTrajectory(progress, now) {
  const lift = 0.18;
  const flightProgress = clamp((progress - lift) / 0.78, 0, 1);
  const samples = Array.from({ length: 70 }, (_, i) => sampleLaunchFlight(i / 69));

  ctx.save();
  ctx.lineCap = "round";
  ctx.setLineDash([9, 12]);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  samples.forEach((p, index) => (index ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.stroke();
  ctx.setLineDash([]);

  const visible = Math.max(1, Math.floor(samples.length * flightProgress));
  const gradient = ctx.createLinearGradient(samples[0].x, samples[0].y, samples[samples.length - 1].x, samples[samples.length - 1].y);
  gradient.addColorStop(0, "#ff8a4c");
  gradient.addColorStop(0.45, "#ffd166");
  gradient.addColorStop(1, "#62d9d3");
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 5;
  ctx.beginPath();
  samples.slice(0, visible).forEach((p, index) => (index ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.stroke();

  const compactLandscape = isCompactLandscapeLayout();
  drawLaunchMarker(samples[8], "垂直爬升", "#ffb36a");
  drawLaunchMarker(samples[26], "程序转弯", "#ffd166");
  drawLaunchMarker(samples[48], "获得横向速度", "#9de8ff", compactLandscape ? { dx: -128, dy: -28, fontSize: 12 } : {});
  drawLaunchMarker(samples[62], "转移轨道", "#62d9d3", compactLandscape ? { dx: 12, dy: -50, fontSize: 12 } : {});

  if (progress > 0.5 && progress < 0.74) {
    const drop = sampleLaunchFlight(0.42);
    drawBoosterDrop(drop.x - 34, drop.y + 44 + Math.sin(now * 0.004) * 5, now);
  }
  ctx.restore();
}

function drawLaunchMarker(p, text, color, options = {}) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = "rgba(5, 11, 22, 0.75)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fill();
  drawLabelBox(text, p.x + (options.dx ?? 18), p.y + (options.dy ?? -22), options.fontSize || 13, color, { align: options.align || "left" });
  ctx.restore();
}

function drawLaunchTelemetry(progress, rocket, now) {
  if (progress < 0.18) return;
  const altitude = Math.round(clamp((progress - 0.18) / 0.55, 0, 1) * 220);
  const speed = Math.round(clamp((progress - 0.22) / 0.6, 0, 1) * 28000);
  const text = progress < 0.38 ? "先向上，离开发射台" : progress < 0.58 ? "开始重力转弯" : progress < 0.78 ? "横向速度增加，准备入轨" : "点火进入转移轨道";
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = "rgba(5, 13, 26, 0.58)";
  ctx.strokeStyle = "rgba(157, 232, 255, 0.36)";
  ctx.lineWidth = 1;
  const w = 220;
  const h = 76;
  const bounds = getSceneBounds();
  const safeRight = bounds.x + bounds.w;
  const preferredX = rocket.x + 28 + w > safeRight ? rocket.x - w - 34 : rocket.x + 28;
  const x = clamp(preferredX, bounds.x + 8, safeRight - w - 8);
  const y = clamp(rocket.y + 70, bounds.y + 8, bounds.y + bounds.h - h - 8);
  roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 15px sans-serif";
  ctx.fillText(text, x + 12, y + 23);
  ctx.fillStyle = "#b8c9dc";
  ctx.font = "13px sans-serif";
  ctx.fillText(`高度约 ${altitude} km`, x + 12, y + 47);
  ctx.fillText(`速度约 ${speed.toLocaleString("zh-CN")} km/h`, x + 112, y + 47);
  ctx.restore();
}

function drawLaunchPad(x, groundY) {
  ctx.save();
  ctx.strokeStyle = "rgba(88, 116, 138, 0.62)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 74, groundY + 8);
  ctx.lineTo(x + 74, groundY - 198);
  ctx.lineTo(x + 124, groundY - 176);
  ctx.lineTo(x + 124, groundY + 8);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(157, 232, 255, 0.28)";
  for (let i = 0; i < 7; i += 1) {
    const y = groundY - 176 + i * 28;
    ctx.beginPath();
    ctx.moveTo(x + 74, y);
    ctx.lineTo(x + 124, y + 18);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255, 209, 102, 0.86)";
  ctx.beginPath();
  ctx.arc(x + 125, groundY - 174, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "rgba(220, 235, 255, 0.55)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 55, groundY);
  ctx.lineTo(x - 15, groundY - 105);
  ctx.lineTo(x + 15, groundY - 105);
  ctx.lineTo(x + 55, groundY);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 209, 102, 0.7)";
  ctx.beginPath();
  ctx.moveTo(x - 62, groundY - 16);
  ctx.lineTo(x + 62, groundY - 16);
  ctx.stroke();
  ctx.restore();
}

function drawBoardingRamp(x, groundY) {
  ctx.save();
  ctx.strokeStyle = "rgba(157, 232, 255, 0.72)";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 88, groundY - 8);
  ctx.lineTo(x - 18, groundY - 84);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 209, 102, 0.52)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const t = i / 4;
    ctx.beginPath();
    ctx.moveTo(x - 82 + t * 60, groundY - 14 - t * 64);
    ctx.lineTo(x - 72 + t * 60, groundY - 4 - t * 64);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRunwayLights(x, groundY, now) {
  ctx.save();
  for (let i = 0; i < 7; i += 1) {
    const pulse = 0.5 + Math.sin(now * 0.006 + i) * 0.5;
    ctx.fillStyle = i % 2 ? "#62d9d3" : "#ffd166";
    ctx.globalAlpha = 0.38 + pulse * 0.45;
    ctx.beginPath();
    ctx.arc(x - 130 + i * 28, groundY - 8, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBoy(x, y, now, options = {}) {
  const moving = !!options.moving;
  if (drawPhotoCharacter("chenchen-full", x, y + 28, 128, "宸宸", now, {
    sway: moving ? 2.6 : 0,
    breath: !moving,
    tilt: moving ? Math.sin(now * 0.016) * 0.035 : Math.sin(now * 0.0016) * 0.006,
    labelOffset: 18,
  })) return;

  ctx.save();
  ctx.translate(x, y);
  const run = moving ? Math.sin(now * 0.018) : 0;
  const step = moving ? run * 5.5 : 0;
  const lean = moving ? Math.sin(now * 0.009) * 1.2 : Math.sin(now * 0.0016) * 0.35;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
  ctx.shadowBlur = 10;
  ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
  ctx.beginPath();
  ctx.ellipse(2, 22, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.translate(lean, 0);

  ctx.strokeStyle = "#152c52";
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.moveTo(-10, -5);
  ctx.lineTo(-21, 19 + step);
  ctx.moveTo(10, -5);
  ctx.lineTo(19, 19 - step);
  ctx.stroke();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-21, 20 + step);
  ctx.lineTo(-32, 20 + step);
  ctx.moveTo(19, 20 - step);
  ctx.lineTo(31, 20 - step);
  ctx.stroke();
  ctx.strokeStyle = "#62d9d3";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-32, 22 + step);
  ctx.lineTo(-23, 22 + step);
  ctx.moveTo(22, 22 - step);
  ctx.lineTo(31, 22 - step);
  ctx.stroke();

  const shirt = ctx.createLinearGradient(0, -45, 0, 3);
  shirt.addColorStop(0, "#eef2ff");
  shirt.addColorStop(0.52, "#dfe6ff");
  shirt.addColorStop(1, "#bfc9ef");
  ctx.fillStyle = shirt;
  ctx.strokeStyle = "#16294a";
  ctx.lineWidth = 2.6;
  roundRect(-24, -43, 48, 45, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#233b68";
  roundRect(-30, -37, 14, 33, 7);
  ctx.fill();
  roundRect(16, -37, 14, 33, 7);
  ctx.fill();
  ctx.fillStyle = "#9cc5cf";
  ctx.beginPath();
  ctx.moveTo(-19, -38);
  ctx.lineTo(-5, -25);
  ctx.lineTo(-22, -23);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(19, -38);
  ctx.lineTo(5, -25);
  ctx.lineTo(22, -23);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(22, 41, 74, 0.38)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-15, -19);
  ctx.quadraticCurveTo(0, -13, 15, -19);
  ctx.stroke();
  ctx.fillStyle = "#16324f";
  ctx.font = "900 8.5px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("宸宸", 0, -16);

  ctx.strokeStyle = "#ffd7b8";
  ctx.lineWidth = 6.8;
  ctx.beginPath();
  ctx.moveTo(-21, -28);
  ctx.lineTo(-36, -20 + step * 0.2);
  ctx.moveTo(21, -28);
  ctx.lineTo(36, moving ? -34 - step * 0.15 : -40 + Math.sin(now * 0.004) * 2.5);
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 215, 184, 0.92)";
  ctx.beginPath();
  ctx.roundRect?.(-6, -51, 12, 9, 5);
  if (!ctx.roundRect) roundRect(-6, -51, 12, 9, 5);
  ctx.fill();

  drawChenchenBadge(0, -65, 22);

  drawFloatingText("宸宸", 0, 34, 13, "#ffffff");
  ctx.restore();
}

function drawDog(x, y, now, options = {}) {
  const moving = !!options.moving;
  if (drawPhotoCharacter("yuandan-full", x + 6, y + 16, 70, "元旦", now, {
    sway: moving ? 1.6 : 0,
    breath: !moving,
    phase: 1.2,
    tilt: moving ? Math.sin(now * 0.017 + 1.2) * 0.025 : 0,
    labelOffset: 12,
  })) return;

  ctx.save();
  ctx.translate(x, y);
  const wag = Math.sin(now * 0.022) * 0.55;
  const bounce = moving ? Math.sin(now * 0.018) * 1.5 : 0;
  ctx.translate(0, bounce);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
  ctx.beginPath();
  ctx.ellipse(2, 3, 28, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#eef7ff";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-17, -20);
  ctx.quadraticCurveTo(-36, -34 - wag * 10, -37, -16);
  ctx.stroke();

  ctx.fillStyle = "#f7fbff";
  ctx.strokeStyle = "#b9c7d5";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, -19, 20, 13, 0.02, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (let i = 0; i < 14; i += 1) {
    const angle = (Math.PI * 2 * i) / 12 + 0.2;
    const px = 21 + Math.cos(angle) * 13.5;
    const py = -27 + Math.sin(angle) * 13.5;
    ctx.fillStyle = "rgba(255,255,255,0.94)";
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  drawYuandanBadge(22, -29, 20);

  ctx.strokeStyle = "#f7fbff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, -8);
  ctx.lineTo(-12, 3);
  ctx.moveTo(9, -8);
  ctx.lineTo(10, 3);
  ctx.stroke();
  drawFloatingText("元旦", 12, 20, 13, "#ffffff");
  ctx.restore();
}

function drawPhotoCharacter(assetKey, x, footY, height, label, now, options = {}) {
  const img = imageAssets[assetKey];
  if (!img?.complete || !img.naturalWidth) return false;
  const bob = Math.sin(now * 0.018 + (options.phase || 0)) * (options.sway || 0);
  const breath = options.breath ? 1 + Math.sin(now * 0.0022 + (options.phase || 0)) * 0.006 : 1;
  const tilt = options.tilt || 0;
  const drawH = height;
  const drawW = drawH * (img.naturalWidth / img.naturalHeight);
  ctx.save();
  ctx.translate(x, footY + bob);
  ctx.rotate(tilt);
  ctx.scale(breath, breath);
  if (options.flip) ctx.scale(-1, 1);
  ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
  ctx.beginPath();
  ctx.ellipse(0, 4, drawW * 0.34, Math.max(5, drawH * 0.045), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = "rgba(0, 0, 0, 0.32)";
  ctx.shadowBlur = 12;
  ctx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
  ctx.shadowBlur = 0;
  ctx.restore();
  if (label) drawFloatingText(label, x, footY + (options.labelOffset || 16), 13, "#ffffff");
  return true;
}

function drawChenchenBadge(x, y, r) {
  const img = imageAssets["chenchen-head"];
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  if (img?.complete && img.naturalWidth) {
    ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
  } else {
    const skin = ctx.createRadialGradient(x - r * 0.2, y - r * 0.24, r * 0.1, x, y, r);
    skin.addColorStop(0, "#ffe2c9");
    skin.addColorStop(1, "#d59a75");
    ctx.fillStyle = skin;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.ellipse(x, y - r * 0.45, r * 0.85, r * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = Math.max(1.4, r * 0.14);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 209, 102, 0.82)";
  ctx.lineWidth = Math.max(0.8, r * 0.055);
  ctx.beginPath();
  ctx.arc(x, y, r + Math.max(1.2, r * 0.16), -2.55, Math.PI * 0.85);
  ctx.stroke();
  ctx.restore();
}

function drawYuandanBadge(x, y, r) {
  const img = imageAssets["yuandan-badge"];
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  if (img?.complete && img.naturalWidth) {
    ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
  } else {
    const badgeGradient = ctx.createRadialGradient(x - r * 0.18, y - r * 0.28, r * 0.12, x, y, r);
    badgeGradient.addColorStop(0, "#ffffff");
    badgeGradient.addColorStop(1, "#dfe9f6");
    ctx.fillStyle = badgeGradient;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.fillStyle = "#111827";
    ctx.beginPath();
    ctx.arc(x - r * 0.28, y - r * 0.12, r * 0.09, 0, Math.PI * 2);
    ctx.arc(x + r * 0.24, y - r * 0.12, r * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.16, r * 0.17, r * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = Math.max(1.4, r * 0.14);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(98, 217, 211, 0.82)";
  ctx.lineWidth = Math.max(0.8, r * 0.055);
  ctx.beginPath();
  ctx.arc(x, y, r + Math.max(1.2, r * 0.16), -0.8, Math.PI * 1.32);
  ctx.stroke();
  ctx.restore();
}

function drawLaunchRocket(x, y, angle, scale, flame, now) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  const pulse = 0.5 + Math.sin(now * 0.006) * 0.5;
  ctx.shadowColor = "rgba(98, 217, 211, 0.34)";
  ctx.shadowBlur = flame ? 18 : 6;

  if (flame) {
    const flicker = 44 + Math.sin(now * 0.04) * 8;
    const flameGradient = ctx.createLinearGradient(-44, 0, -44 - flicker, 0);
    flameGradient.addColorStop(0, "#fff6b8");
    flameGradient.addColorStop(0.4, "#ff9f43");
    flameGradient.addColorStop(1, "rgba(255, 82, 82, 0)");
    ctx.fillStyle = flameGradient;
    ctx.beginPath();
    ctx.moveTo(-44, -13);
    ctx.quadraticCurveTo(-44 - flicker, 0, -44, 13);
    ctx.closePath();
    ctx.fill();

    ctx.globalAlpha = 0.56;
    const ionGradient = ctx.createLinearGradient(-36, 0, -88, 0);
    ionGradient.addColorStop(0, "#b8f7ff");
    ionGradient.addColorStop(0.55, "#62d9d3");
    ionGradient.addColorStop(1, "rgba(98, 217, 211, 0)");
    ctx.fillStyle = ionGradient;
    ctx.beginPath();
    ctx.moveTo(-36, -7);
    ctx.quadraticCurveTo(-78, 0, -36, 7);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  ctx.shadowBlur = 0;
  const boosterGradient = ctx.createLinearGradient(-36, -24, 22, 24);
  boosterGradient.addColorStop(0, "#d8f7ff");
  boosterGradient.addColorStop(0.5, "#ffffff");
  boosterGradient.addColorStop(1, "#7aa7d9");
  ctx.fillStyle = boosterGradient;
  ctx.strokeStyle = "#173657";
  ctx.lineWidth = 2;
  for (const offset of [-22, 22]) {
    roundRect(-34, offset - 7, 44, 14, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#62d9d3";
    roundRect(-16, offset - 5, 12, 10, 5);
    ctx.fill();
    ctx.fillStyle = "#1d3557";
    ctx.fillRect(-39, offset - 5, 8, 10);
    ctx.fillStyle = boosterGradient;
  }

  ctx.strokeStyle = "rgba(157, 232, 255, 0.8)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(2, -18);
  ctx.lineTo(-2, -34);
  ctx.lineTo(9, -39);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(11, -40, 3 + pulse * 1.2, 0, Math.PI * 2);
  ctx.stroke();

  const bodyGradient = ctx.createLinearGradient(-42, -18, 40, 18);
  bodyGradient.addColorStop(0, "#b8c7db");
  bodyGradient.addColorStop(0.35, "#ffffff");
  bodyGradient.addColorStop(0.64, "#edf8ff");
  bodyGradient.addColorStop(1, "#71b7ff");
  ctx.fillStyle = bodyGradient;
  ctx.strokeStyle = "#183452";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(51, 0);
  ctx.quadraticCurveTo(30, -25, -38, -18);
  ctx.lineTo(-47, 0);
  ctx.lineTo(-38, 18);
  ctx.quadraticCurveTo(30, 25, 51, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#173657";
  ctx.beginPath();
  ctx.moveTo(-39, -15);
  ctx.lineTo(-51, 0);
  ctx.lineTo(-39, 15);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#62d9d3";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-47, -7);
  ctx.lineTo(-35, -7);
  ctx.moveTo(-47, 7);
  ctx.lineTo(-35, 7);
  ctx.stroke();

  const finGradient = ctx.createLinearGradient(-46, -34, -14, 34);
  finGradient.addColorStop(0, "#ffb36b");
  finGradient.addColorStop(1, "#ff6f59");
  ctx.fillStyle = finGradient;
  ctx.beginPath();
  ctx.moveTo(-20, -16);
  ctx.lineTo(-49, -34);
  ctx.lineTo(-35, -7);
  ctx.closePath();
  ctx.moveTo(-20, 16);
  ctx.lineTo(-49, 34);
  ctx.lineTo(-35, 7);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(98, 217, 211, 0.24)";
  roundRect(-29, -8, 24, 16, 7);
  ctx.fill();
  ctx.strokeStyle = "rgba(98, 217, 211, 0.92)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-30, -12);
  ctx.lineTo(20, -13);
  ctx.moveTo(-29, 12);
  ctx.lineTo(19, 13);
  ctx.moveTo(-1, -13);
  ctx.lineTo(6, -6);
  ctx.lineTo(18, -6);
  ctx.stroke();

  drawYuandanBadge(-13, 0, 10);

  const cockpitGradient = ctx.createRadialGradient(16, -5, 3, 17, 0, 14);
  cockpitGradient.addColorStop(0, "#dffcff");
  cockpitGradient.addColorStop(0.5, "#62d9d3");
  cockpitGradient.addColorStop(1, "#1d5f91");
  ctx.fillStyle = cockpitGradient;
  ctx.strokeStyle = "#08324a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(18, -1, 13, 10, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawChenchenBadge(16, -1, 7.2);
  ctx.fillStyle = "#ffffff";
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.ellipse(13, -6, 5, 2.2, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.restore();
}

function drawBoosterDrop(x, y, now) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.7 + Math.sin(now * 0.005) * 0.18);
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = "#dcecff";
  ctx.strokeStyle = "#7db7ff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  roundRect(-24, -7, 48, 14, 7);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([3, 6]);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
  ctx.beginPath();
  ctx.moveTo(-8, 10);
  ctx.quadraticCurveTo(-24, 42, -36, 72);
  ctx.stroke();
  ctx.restore();
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSystemMap(now) {
  const sun = point(POINTS.sun);
  const earth = point(POINTS.earth);
  const size = sceneSize();
  drawOrbit();
  drawSun(sun.x, sun.y, size * 0.085, now);
  drawEarth(earth.x, earth.y, size * 0.044);
  drawLPoints(now, true);
  drawLine(sun, earth, "rgba(255,255,255,0.16)", [7, 8]);
  drawSunEarthLabels(sun, earth, size);
}

function drawSunEarthLabels(sun, earth, size) {
  drawFloatingText("太阳 Sun", sun.x, sun.y + size * 0.14, 15, "#ffd166");
  drawFloatingText("地球 Earth", earth.x, earth.y + size * 0.075, 15, "#9de8ff");
}

function drawGravityIntro(now) {
  const experiment = getGravityExperiment();
  const sun = point(POINTS.sun);
  const earth = point(POINTS.earth);
  const probe = point(experiment.probe);
  const size = sceneSize();

  drawOrbit();
  drawLine(sun, earth, "rgba(255,255,255,0.18)", [7, 8]);
  drawTriangle(POINTS.sun, POINTS.earth, POINTS.l4, "rgba(255, 209, 102, 0.44)");
  drawTriangle(POINTS.sun, POINTS.earth, POINTS.l5, "rgba(98, 217, 211, 0.36)");
  drawSun(sun.x, sun.y, size * 0.085, now);
  drawEarth(earth.x, earth.y, size * 0.046);

  const records = getGravityRecords();
  const targetLabel = runtime.gravity?.targetLabel || nextGravityTargetLabel();
  const lessonLabel = runtime.gravity?.lessonLabel || targetLabel;
  for (const key of ["l1", "l2", "l3", "l4", "l5"]) {
    const p = point(POINTS[key]);
    const label = key.toUpperCase();
    const recorded = records.includes(label);
    const target = label === targetLabel;
    const lesson = label === lessonLabel;
    const active = experiment.nearest.key === key;
    ctx.save();
    ctx.globalAlpha = active || target || recorded || lesson ? 1 : 0.5;
    ctx.strokeStyle = recorded ? "#82e57c" : target ? "#ffd166" : lesson ? "#b69cff" : active ? "#9de8ff" : "rgba(255,255,255,0.38)";
    ctx.setLineDash([4, 6]);
    ctx.lineWidth = target ? 4 : active || recorded || lesson ? 3 : 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, target ? 42 + Math.sin(now * 0.006) * 4 : active ? 34 : 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    drawFloatingText(recorded ? `${label} ✓` : label, p.x, p.y - (target || active || lesson ? 48 : 31), target || active || lesson ? 20 : 16, recorded ? "#82e57c" : target ? "#ffd166" : lesson ? "#d9c9ff" : active ? "#9de8ff" : "#d8e8ff");
    ctx.restore();
  }

  if (targetLabel) {
    const targetPoint = point(POINTS[targetLabel.toLowerCase()]);
    drawLabelBox(`当前目标：拖到 ${targetLabel}`, targetPoint.x, targetPoint.y + 50, 13, "#ffd166");
  }
  if (lessonLabel && lessonLabel !== targetLabel) {
    const lessonPoint = point(POINTS[lessonLabel.toLowerCase()]);
    drawLabelBox(`正在认识：${lessonLabel}`, lessonPoint.x, lessonPoint.y + 50, 13, "#b69cff");
  }

  const sunDir = normalizeVector(experiment.sunPull);
  const earthDir = normalizeVector(experiment.earthPull);
  const sunLength = clamp(46 + Math.log(1 + experiment.sunPull.strength) * 18, 42, 112);
  const earthLength = clamp(38 + Math.log(1 + experiment.earthPull.strength) * 18, 34, 96);
  drawArrow(probe, { x: probe.x + sunDir.x * sunLength, y: probe.y + sunDir.y * sunLength }, "#ffd166", "太阳引力", { labelOffset: { x: -24, y: -26 } });
  drawArrow(probe, { x: probe.x + earthDir.x * earthLength, y: probe.y + earthDir.y * earthLength }, "#7db7ff", "地球引力", { labelOffset: { x: 26, y: 6 } });

  const driftLength = Math.hypot(experiment.drift.x, experiment.drift.y) * size * 2.2;
  if (experiment.score > 0.86) {
    ctx.save();
    ctx.strokeStyle = "#82e57c";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(probe.x, probe.y, 38 + Math.sin(now * 0.005) * 4, 0, Math.PI * 2);
    ctx.stroke();
    drawFloatingText("相对稳定", probe.x, probe.y + 52, 18, "#82e57c");
    ctx.restore();
  } else {
    const driftDir = normalizeVector(experiment.drift);
    drawArrow(
      probe,
      { x: probe.x + driftDir.x * clamp(driftLength, 28, 110), y: probe.y + driftDir.y * clamp(driftLength, 28, 110) },
      "#f6fbff",
      "合力/漂移",
      { labelOffset: { x: 0, y: -24 } }
    );
  }

  drawProbe(probe.x, probe.y, now);
  if (experiment.score <= 0.86) drawFloatingText("拖我", probe.x, probe.y - 34, 14, "#ffffff");
}

function drawL1Scene(now) {
  drawSystemMap(now);
  const l1 = point(POINTS.l1);
  const earth = point(POINTS.earth);
  if (state.screen === "l1a") {
    drawLine(l1, earth, "rgba(98, 217, 211, 0.85)", [5, 7]);
    const measureProgress = runtime.measureStarted ? clamp((performance.now() - runtime.counterStart) / 2200, 0, 1) : 0;
    const label = measureProgress >= 1 ? "≈ 1,500,000 km" : runtime.measureStarted ? "测距中..." : "等待测距";
    drawFloatingText(label, (l1.x + earth.x) / 2, l1.y - 24, 20, "#62d9d3");
    drawL1MeasurementZoom(now, measureProgress);
  }
  if (state.screen === "l1b") {
    const sun = point(POINTS.sun);
    drawFlare(sun.x, sun.y, now);
  }
  const ship = runtime.ship || POINTS.l1;
  drawShipAt(ship.x, ship.y, now);
}

function drawL1MeasurementZoom(now, progress) {
  const bounds = getSceneBounds();
  const x = bounds.x + bounds.w * 0.04;
  const y = bounds.y + bounds.h * 0.12;
  const w = Math.min(560, bounds.w * 0.62);
  const h = Math.min(250, bounds.h * 0.34);
  const p = runtime.measureStarted ? progress : 0;
  const distanceKm = Math.round(p * 1500000);
  const left = { x: x + 58, y: y + h * 0.56 };
  const right = { x: x + w - 72, y: y + h * 0.56 };
  const pulse = runtime.measureStarted ? fract((now - runtime.counterStart) / 1000) : 0;

  ctx.save();
  ctx.fillStyle = "rgba(5, 13, 24, 0.72)";
  ctx.strokeStyle = "rgba(157, 232, 255, 0.28)";
  ctx.lineWidth = 1.4;
  roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#c8fbff";
  ctx.font = '900 16px "Microsoft YaHei", sans-serif';
  ctx.textAlign = "left";
  ctx.fillText("L1 到地球测距放大动画", x + 16, y + 24);
  ctx.fillStyle = "rgba(220,236,255,0.85)";
  ctx.font = '800 12px "Microsoft YaHei", sans-serif';
  ctx.fillText("测距仪发出光信号，沿 L1-地球方向传播，再把距离读出来。", x + 16, y + 46);

  ctx.setLineDash([7, 8]);
  ctx.strokeStyle = "rgba(98, 217, 211, 0.68)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(left.x, left.y);
  ctx.lineTo(right.x, right.y);
  ctx.stroke();
  ctx.setLineDash([]);

  drawProbe(left.x, left.y, now);
  drawEarth(right.x, right.y, 30);
  drawFloatingText("L1", left.x, left.y + 54, 14, "#62d9d3");
  drawFloatingText("地球", right.x, right.y + 54, 14, "#9de8ff");

  if (runtime.measureStarted) {
    const beamX = left.x + (right.x - left.x) * easeInOut(pulse);
    ctx.strokeStyle = "rgba(255, 209, 102, 0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(Math.max(left.x, beamX - 52), left.y);
    ctx.lineTo(beamX, left.y);
    ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.shadowColor = "#ffd166";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(beamX, left.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  ctx.fillStyle = "#ffffff";
  ctx.font = '900 22px "Microsoft YaHei", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(`${distanceKm.toLocaleString("zh-CN")} km`, (left.x + right.x) / 2, y + h - 46);
  ctx.fillStyle = "#ffd166";
  ctx.font = '900 13px "Microsoft YaHei", sans-serif';
  ctx.fillText("光速：约 299,792 km/s（可记作约 30 万 km/s）", (left.x + right.x) / 2, y + h - 20);
  if (p >= 1) drawLabelBox("请在右侧选择光行时间", (left.x + right.x) / 2, left.y - 42, 12, "#ffd166");
  ctx.restore();
}

function drawL2Route(now) {
  drawSystemMap(now);
  const l1 = point(POINTS.l1);
  const l2 = point(POINTS.l2);
  const earth = point(POINTS.earth);
  const trials = Array.isArray(state.flags.l2RouteTrials) ? state.flags.l2RouteTrials : [];
  const activeRoute = runtime.routeAnim?.route || "";
  drawCurve([l1, l2], "#ff6b7a", [8, 8]);
  drawCurve([l1, { x: earth.x - 10, y: earth.y + 70 }, l2], "#7db7ff", [8, 8]);
  drawCurve([l1, { x: earth.x + 55, y: earth.y - 105 }, l2], "#82e57c", [8, 8]);
  const routeLabel = (route, prefix) => {
    const info = L2_ROUTE_INFO[route];
    if (trials.includes(route)) return `${prefix}：${info.title}，用时 ${info.time}`;
    if (activeRoute === route) return `${prefix}：试飞中，抵达后公布用时`;
    return `${prefix}：待试飞`;
  };
  drawLabelBox(routeLabel("direct", "红线"), (l1.x + l2.x) / 2, l1.y - 42, 12, "#ffb0bb");
  drawLabelBox(routeLabel("earth", "蓝线"), earth.x - 16, earth.y + 96, 12, "#b9d8ff");
  drawLabelBox(routeLabel("moon", "绿线"), earth.x + 72, earth.y - 122, 12, "#c9ffc7");

  if (runtime.routeAnim) {
    const t = clamp((now - runtime.routeAnim.start) / 2500, 0, 1);
    let p;
    if (runtime.routeAnim.route === "earth") p = bezier(l1, { x: earth.x - 10, y: earth.y + 70 }, l2, t);
    else if (runtime.routeAnim.route === "moon") p = bezier(l1, { x: earth.x + 55, y: earth.y - 105 }, l2, t);
    else p = { x: l1.x + (l2.x - l1.x) * t, y: l1.y + (l2.y - l1.y) * t };
    drawShipShape(p.x, p.y, 0, 0.85, true);
  }
}

function drawL2Scene(now) {
  drawSystemMap(now);
  const telescope = point(runtime.target || { x: 0.87, y: 0.45 });
  drawWebb(telescope.x, telescope.y, now);
  if (state.screen === "l2Task") {
    const exoplanet = point({ x: 0.5, y: 0.38 });
    drawExoplanet(exoplanet.x, exoplanet.y, now);
  }
  const ship = runtime.ship || { x: 0.82, y: 0.62 };
  drawShipAt(ship.x, ship.y, now);
}

function drawL3Scene(now) {
  drawSystemMap(now);
  const l3 = point(POINTS.l3);
  drawFloatingText("?", l3.x, l3.y - 46, 42, "#ffd166");
  if (runtime.l3Choice === "go") {
    const t = clamp((now - runtime.l3Start) / 3800, 0, 1);
    const start = point(POINTS.earth);
    const end = point(POINTS.l3);
    const x = start.x + (end.x - start.x) * t;
    const y = start.y + (end.y - start.y) * t + Math.sin(t * Math.PI) * -55;
    drawShipShape(x, y, Math.PI, 0.82, true);
    ctx.globalAlpha = t * 0.45;
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 80; i += 1) {
      const px = fract(Math.sin(i * 31.7 + now * 0.01) * 999) * viewW;
      const py = fract(Math.cos(i * 17.4 + now * 0.01) * 999) * viewH;
      ctx.fillRect(px, py, 2, 1);
    }
    ctx.globalAlpha = 1;
  }
}

function drawL4Scene(now) {
  drawSystemMap(now);
  drawTriangle(POINTS.sun, POINTS.earth, POINTS.l4, "#ffd166");
  for (const asteroid of L4_ASTEROIDS) {
    const p = point(asteroid);
    if (asteroid.id === "dust") drawDustCloud(p.x, p.y, asteroid.radius, state.l4.collected.includes(asteroid.id), now);
    else drawAsteroid(p.x, p.y, asteroid.color, asteroid.radius, state.l4.collected.includes(asteroid.id));
    drawFloatingText(asteroid.label, p.x, p.y - asteroid.radius - 20, 13, asteroid.id === "dust" ? "#d7c68c" : "#ffd166");
  }
  if (state.screen === "l4Field" && (state.flags.stationBuilt || state.l4.stationBuildStarted)) {
    const station = point(L4_STATION_POINT);
    const refuelActive = runtime.stationRefuelDemoStart && now - runtime.stationRefuelDemoStart < 6200;
    const stationSteps = refuelActive ? (state.l4.stationSteps || []).filter((step) => step !== "refuel") : (state.l4.stationSteps || []);
    drawStation(station.x, station.y, now, stationSteps);
    if (refuelActive) drawStationRefuelDemo(station.x, station.y, now);
  }
  const ship = runtime.ship || POINTS.l4;
  drawShipAt(ship.x, ship.y, now);
}

function drawL5Scene(now) {
  drawSystemMap(now);
  drawTriangle(POINTS.sun, POINTS.earth, POINTS.l5, "#62d9d3");
  drawL5TransferPath(now);
  drawL5StableZone(now);
  if (state.completed.l5a) {
    const l5 = point(POINTS.l5);
    drawXiheProbe(l5.x + sceneSize() * 0.08, l5.y - sceneSize() * 0.04, now, state.l5.xiheSteps || []);
    if (state.l5.xiheDeployed) drawSolarWeatherFromL5(now);
    const ship = runtime.ship || POINTS.l5;
    drawShipAt(ship.x, ship.y, now);
  } else {
    const routeShip = getL5RouteVisualPoint();
    drawShipShape(routeShip.x, routeShip.y, routeShip.angle, 0.82, state.l5.transferPlan === "slingshot");
  }
}

function drawL5TransferPath(now) {
  const earth = point(POINTS.earth);
  const l5 = point(POINTS.l5);
  const bounds = getSceneBounds();
  const control = point({ x: 0.77, y: 0.82 });
  const samples = Array.from({ length: 70 }, (_, i) => bezier(earth, control, l5, i / 69));
  ctx.save();
  ctx.setLineDash([7, 10]);
  ctx.strokeStyle = state.l5.transferPlan === "hard-push" ? "rgba(255, 107, 122, 0.45)" : "rgba(98, 217, 211, 0.35)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  samples.forEach((p, index) => (index ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.stroke();
  ctx.setLineDash([]);

  const progress = state.completed.l5a ? 1 : clamp((state.l5.corrections?.length || 0) / L5_CORRECTIONS.length, 0.06, 0.96);
  const visible = Math.max(2, Math.floor(samples.length * progress));
  const gradient = ctx.createLinearGradient(earth.x, earth.y, l5.x, l5.y);
  gradient.addColorStop(0, "#7db7ff");
  gradient.addColorStop(0.5, "#ffd166");
  gradient.addColorStop(1, "#62d9d3");
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 5;
  ctx.beginPath();
  samples.slice(0, visible).forEach((p, index) => (index ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.stroke();

  const dayText = state.completed.l5a ? "800 天抵达 L5" : `${state.l5.transferDay || 0} / 800 天`;
  drawFloatingText(dayText, bounds.x + bounds.w * 0.62, bounds.y + bounds.h * 0.72, 16, "#9de8ff");
  drawFloatingText("地球引力弹弓", earth.x + 20, earth.y + 56, 14, "#ffd166");
  ctx.restore();
}

function drawL5StableZone(now) {
  const l5 = point(POINTS.l5);
  ctx.save();
  ctx.strokeStyle = "#62d9d3";
  ctx.lineWidth = 3;
  ctx.setLineDash([5, 8]);
  ctx.beginPath();
  ctx.arc(l5.x, l5.y, 34 + Math.sin(now * 0.004) * 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  drawFloatingText("L5 少燃料驻留区", l5.x + 8, l5.y + 46, 15, "#62d9d3");
  ctx.restore();
}

function getL5RouteVisualPoint() {
  const earth = point(POINTS.earth);
  const l5 = point(POINTS.l5);
  const control = point({ x: 0.77, y: 0.82 });
  const progress = state.l5.transferPlan === "slingshot"
    ? clamp((state.l5.corrections?.length || 0) / L5_CORRECTIONS.length, 0.04, 0.98)
    : state.l5.transferPlan ? 0.22 : 0.06;
  const p = bezier(earth, control, l5, progress);
  const prev = bezier(earth, control, l5, clamp(progress - 0.02, 0, 1));
  return { ...p, angle: Math.atan2(p.y - prev.y, p.x - prev.x) };
}

function drawXiheProbe(x, y, now, steps = state.l5?.xiheSteps || []) {
  const installed = new Set(steps);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(now * 0.0014) * 0.05);
  ctx.shadowColor = "rgba(98, 217, 211, 0.38)";
  ctx.shadowBlur = 18;
  if (!installed.has("deploy")) {
    ctx.strokeStyle = "rgba(157, 232, 255, 0.5)";
    ctx.setLineDash([5, 6]);
    ctx.strokeRect(-52, -28, 104, 56);
    ctx.setLineDash([]);
    ctx.restore();
    drawFloatingText("羲和二号装配区", x, y + 48, 14, "#9de8ff");
    return;
  }

  ctx.lineWidth = 2;
  ctx.fillStyle = "#dcecff";
  ctx.strokeStyle = "#16324f";
  roundRect(-34, -20, 68, 40, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#25445e";
  roundRect(-18, -13, 36, 26, 5);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = "#183c6f";
  ctx.strokeStyle = "#7db7ff";
  for (const side of [-1, 1]) {
    ctx.fillRect(side < 0 ? -118 : 38, -13, 80, 26);
    ctx.strokeRect(side < 0 ? -118 : 38, -13, 80, 26);
    ctx.strokeStyle = "rgba(157, 232, 255, 0.35)";
    for (let i = 1; i < 4; i += 1) {
      const px = (side < 0 ? -118 : 38) + i * 20;
      ctx.beginPath();
      ctx.moveTo(px, -13);
      ctx.lineTo(px, 13);
      ctx.stroke();
    }
    ctx.strokeStyle = "#7db7ff";
  }

  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#dcecff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(0, -54);
  ctx.stroke();
  ctx.fillStyle = "#dcecff";
  ctx.beginPath();
  ctx.arc(0, -60, 10, 0, Math.PI * 2);
  ctx.fill();

  if (installed.has("photo")) {
    ctx.fillStyle = "#7db7ff";
    roundRect(-28, 21, 22, 36, 5);
    ctx.fill();
    ctx.fillStyle = "#62d9d3";
    roundRect(6, 21, 22, 36, 5);
    ctx.fill();
    drawFloatingText("LECI/IMPACH", 0, 72, 11, "#9de8ff");
  }

  if (installed.has("magnet")) {
    ctx.strokeStyle = "#9de8ff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(34, -8);
    ctx.lineTo(78, -38);
    ctx.stroke();
    ctx.fillStyle = "#82e57c";
    ctx.beginPath();
    ctx.arc(84, -42, 6, 0, Math.PI * 2);
    ctx.fill();
    drawFloatingText("SMT/PINS", 82, -54, 11, "#82e57c");
  }

  if (installed.has("heart")) {
    ctx.fillStyle = "#b69cff";
    ctx.strokeStyle = "#ffffff";
    roundRect(-50, -7, 18, 14, 4);
    ctx.fill();
    ctx.stroke();
    drawFloatingText("HEART", -58, -20, 11, "#d7c8ff");
  }

  if (installed.has("warning")) {
    ctx.strokeStyle = "rgba(255, 209, 102, 0.62)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(0, -60, 18 + i * 12 + Math.sin(now * 0.005) * 2, -1.1, 0.1);
      ctx.stroke();
    }
  }

  ctx.strokeStyle = "#9de8ff";
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(0, -58);
  ctx.moveTo(-10, -50);
  ctx.lineTo(0, -62);
  ctx.lineTo(10, -50);
  ctx.stroke();
  ctx.restore();
  drawFloatingText("羲和二号", x, y + 46, 15, "#ffd166");
}

function drawSolarWeatherFromL5(now) {
  const sun = point(POINTS.sun);
  ctx.save();
  for (let i = 0; i < 4; i += 1) {
    const angle = -0.8 + i * 0.22 + Math.sin(now * 0.001 + i) * 0.03;
    const r = sceneSize() * 0.08;
    const x = sun.x + Math.cos(angle) * r;
    const y = sun.y + Math.sin(angle) * r;
    ctx.fillStyle = i % 2 ? "#7a3a18" : "#593014";
    ctx.beginPath();
    ctx.ellipse(x, y, 8 + i * 1.4, 5 + i, angle, 0, Math.PI * 2);
    ctx.fill();
  }
  const l5 = point(POINTS.l5);
  drawLine(l5, { x: sun.x + sceneSize() * 0.09, y: sun.y - sceneSize() * 0.05 }, "rgba(255, 209, 102, 0.36)", [5, 8]);
  if (state.l5.stormMissed && !state.completed.l5b) {
    drawFloatingText("地磁暴扣分", point(POINTS.earth).x, point(POINTS.earth).y - 52, 18, "#ff6b7a");
  }
  ctx.restore();
}

function drawHeartPath(targetCtx, x, y, size) {
  targetCtx.beginPath();
  targetCtx.moveTo(x, y + size * 0.35);
  targetCtx.bezierCurveTo(x - size * 0.92, y - size * 0.28, x - size * 0.5, y - size * 1.02, x, y - size * 0.48);
  targetCtx.bezierCurveTo(x + size * 0.5, y - size * 1.02, x + size * 0.92, y - size * 0.28, x, y + size * 0.35);
  targetCtx.closePath();
}

function getMeteorGlyphPoints() {
  if (meteorGlyphCache) return meteorGlyphCache;
  const offscreen = document.createElement("canvas");
  const offW = 820;
  const offH = 240;
  offscreen.width = offW;
  offscreen.height = offH;
  const g = offscreen.getContext("2d");
  g.clearRect(0, 0, offW, offH);
  g.fillStyle = "#ffffff";
  g.textBaseline = "middle";
  g.textAlign = "center";
  g.font = '900 98px "Microsoft YaHei", "SimHei", sans-serif';
  g.fillText("NuSEP", offW * 0.5, offH * 0.36);
  g.font = '900 82px "Microsoft YaHei", "SimHei", sans-serif';
  g.fillText("宸宸加油", offW * 0.5, offH * 0.72);

  const pixels = g.getImageData(0, 0, offW, offH).data;
  const points = [];
  for (let y = 8; y < offH - 8; y += 4) {
    for (let x = 8; x < offW - 8; x += 4) {
      const alpha = pixels[(y * offW + x) * 4 + 3];
      if (alpha < 64) continue;
      const seed = fract(Math.sin((x + 13) * 12.9898 + (y + 7) * 78.233) * 43758.5453);
      if (seed < 0.32) continue;
      points.push({
        x: x / offW,
        y: y / offH,
        seed,
        delay: clamp((x / offW) * 0.72 + seed * 0.18, 0, 0.86),
        material: Math.floor(seed * METEOR_MATERIALS.length) % METEOR_MATERIALS.length,
      });
    }
  }

  let sampled = points;
  if (points.length > 1250) {
    const step = points.length / 1250;
    sampled = Array.from({ length: 1250 }, (_, index) => points[Math.floor(index * step)]);
  }
  meteorGlyphCache = { points: sampled };
  return meteorGlyphCache;
}

function drawMeteorTrail(from, to, material, alpha, width = 2.3) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const tail = 34 + width * 8;
  const back = { x: to.x - Math.cos(angle) * tail, y: to.y - Math.sin(angle) * tail };
  ctx.save();
  ctx.globalAlpha = alpha;
  const gradient = ctx.createLinearGradient(back.x, back.y, to.x, to.y);
  gradient.addColorStop(0, "rgba(255,255,255,0)");
  gradient.addColorStop(0.38, material.color);
  gradient.addColorStop(1, "#ffffff");
  ctx.strokeStyle = gradient;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(back.x, back.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.fillStyle = material.color;
  ctx.shadowColor = material.color;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(to.x, to.y, 1.8 + width * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMeteorMaterialLegend(x, y) {
  ctx.save();
  ctx.font = '800 13px "Microsoft YaHei", sans-serif';
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  METEOR_MATERIALS.forEach((item, index) => {
    const px = x + (index % 2) * 148;
    const py = y + Math.floor(index / 2) * 30;
    ctx.fillStyle = "rgba(5, 13, 24, 0.62)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 1;
    roundRect(px, py - 13, 132, 25, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = item.color;
    ctx.shadowColor = item.color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(px + 13, py, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#eaf5ff";
    ctx.fillText(`${item.symbol} ${item.name}：${item.glow}`, px + 26, py);
  });
  ctx.restore();
}

function getMeteorProgress(now) {
  if (!runtime.meteorStarted || !runtime.meteorStartTime) return { phase: 0, started: false, done: false };
  const elapsedInCycle = (now - runtime.meteorStartTime) % METEOR_CELEBRATION_DURATION;
  const phase = elapsedInCycle < METEOR_ANIMATION_DURATION
    ? elapsedInCycle / METEOR_ANIMATION_DURATION
    : 1;
  return { phase, started: true, done: false };
}

function getMeteorProcessBoardLayout(bounds) {
  const compact = isCompactLandscapeLayout();
  const w = compact ? Math.min(380, bounds.w * 0.78) : Math.min(510, bounds.w * 0.62);
  const h = compact ? 238 : 306;
  return {
    x: bounds.x + bounds.w * 0.035,
    y: bounds.y + bounds.h * (compact ? 0.34 : 0.49),
    w,
    h,
    compact,
  };
}

function drawCanvasWrappedText(text, x, y, maxWidth, lineHeight, maxLines) {
  let line = "";
  let lines = 0;
  for (const char of text) {
    const test = line + char;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines += 1;
      line = char;
      if (lines >= maxLines) return;
    } else {
      line = test;
    }
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
}

function drawMeteorProcessBoard(bounds, progress) {
  const { x, y, w, h, compact } = getMeteorProcessBoardLayout(bounds);
  const phase = progress.phase;
  const activeStep = !progress.started ? 0 : phase < 0.2 ? 1 : phase < 0.4 ? 2 : phase < 0.68 ? 3 : 4;
  const fontSize = compact ? 9.4 : 10.7;
  const rowH = compact ? 23 : 25;
  const startButton = {
    x: x + w - (compact ? 102 : 126),
    y: y + 13,
    w: compact ? 90 : 112,
    h: 30,
  };
  runtime.meteorStartButton = startButton;

  ctx.save();
  ctx.fillStyle = "rgba(5, 13, 24, 0.76)";
  ctx.strokeStyle = "rgba(157, 232, 255, 0.32)";
  ctx.lineWidth = 1.3;
  roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = `900 ${compact ? 13 : 16}px "Microsoft YaHei", sans-serif`;
  ctx.fillStyle = "#c8fbff";
  ctx.fillText("人工流星雨-点亮夜空", x + 14, y + 19);

  const buttonLabel = progress.started ? "自动循环" : "启动";
  ctx.fillStyle = progress.started && !progress.done ? "rgba(130, 229, 124, 0.24)" : "rgba(255, 177, 64, 0.92)";
  ctx.strokeStyle = "rgba(255, 240, 160, 0.78)";
  roundRect(startButton.x, startButton.y, startButton.w, startButton.h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#241100";
  ctx.font = `900 ${compact ? 11 : 13}px "Microsoft YaHei", sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText(buttonLabel, startButton.x + startButton.w / 2, startButton.y + startButton.h / 2);
  ctx.textAlign = "left";

  ctx.fillStyle = "#dbeaff";
  ctx.font = `800 ${compact ? 8.8 : 10}px "Microsoft YaHei", sans-serif`;
  drawCanvasWrappedText(
    "元旦号先在400-500公里近地轨道释放微小金属颗粒，颗粒再入高层大气时高速摩擦烧蚀发光，像可解释的流星雨。",
    x + 14,
    y + (compact ? 48 : 50),
    w - 28,
    compact ? 11 : 13,
    2
  );

  const steps = [
    ["01", "元旦号进入400-500 km近地轨道"],
    ["02", "点击启动，按队列撒出微粒"],
    ["03", "80-120 km再入，摩擦烧蚀发光"],
    ["04", "队列完成，等待图案显现"],
  ];
  const stepsTop = y + (compact ? 74 : 82);
  steps.forEach((step, index) => {
    const rowY = stepsTop + index * rowH;
    const isActive = activeStep === index + 1;
    ctx.fillStyle = isActive ? "rgba(255, 209, 102, 0.22)" : index % 2 ? "rgba(255, 255, 255, 0.05)" : "rgba(255, 255, 255, 0.08)";
    ctx.strokeStyle = isActive ? "rgba(255, 209, 102, 0.55)" : "rgba(255,255,255,0)";
    roundRect(x + 10, rowY - rowH / 2 + 2, w - 20, rowH - 5, 7);
    ctx.fill();
    if (isActive) ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.font = `900 ${fontSize}px "Microsoft YaHei", sans-serif`;
    ctx.fillText(step[0], x + 20, rowY);
    ctx.fillStyle = "#eaf5ff";
    ctx.font = `800 ${fontSize}px "Microsoft YaHei", sans-serif`;
    ctx.fillText(step[1], x + 50, rowY);
  });

  const materialTop = stepsTop + steps.length * rowH + (compact ? 4 : 8);
  ctx.fillStyle = "#c8fbff";
  ctx.font = `900 ${compact ? 10.5 : 12}px "Microsoft YaHei", sans-serif`;
  ctx.fillText("元素发光解读", x + 14, materialTop + 8);

  const cardTop = materialTop + (compact ? 18 : 20);
  const gap = 8;
  const cardW = (w - 28 - gap) / 2;
  const cardH = compact ? 34 : 39;
  METEOR_MATERIALS.forEach((item, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const px = x + 14 + col * (cardW + gap);
    const py = cardTop + row * (cardH + 6);
    ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
    roundRect(px, py, cardW, cardH, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = item.color;
    ctx.shadowColor = item.color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(px + 12, py + 13, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#eaf5ff";
    ctx.font = `900 ${compact ? 9 : 10.5}px "Microsoft YaHei", sans-serif`;
    ctx.fillText(`${item.symbol} ${item.name} → ${item.glow}`, px + 23, py + 12);
    ctx.fillStyle = "rgba(220, 236, 255, 0.78)";
    ctx.font = `800 ${compact ? 8 : 9}px "Microsoft YaHei", sans-serif`;
    ctx.fillText(`${item.atomicNumber}号元素，${item.protons}个质子`, px + 23, py + 27);
  });
  ctx.restore();
}

function drawMeteorGlyph(bounds, phase) {
  const glyph = getMeteorGlyphPoints();
  const box = {
    x: bounds.x + bounds.w * 0.04,
    y: bounds.y + bounds.h * 0.18,
    w: bounds.w * 0.9,
    h: bounds.h * 0.34,
  };
  const reveal = clamp((phase - 0.08) / 0.58, 0, 1);
  const hold = phase > 0.68 ? clamp((phase - 0.68) / 0.12, 0, 1) : 0;

  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  glyph.points.forEach((item, index) => {
    const material = METEOR_MATERIALS[item.material];
    const target = {
      x: box.x + item.x * box.w,
      y: box.y + item.y * box.h,
    };
    const start = {
      x: target.x - (48 + item.seed * 72),
      y: target.y - (62 + item.seed * 70),
    };
    const local = (reveal - item.delay) / 0.12;
    if (local <= 0 && hold <= 0) return;
    const p = clamp(local, 0, 1);
    const eased = easeInOut(p);
    const current = {
      x: start.x + (target.x - start.x) * eased,
      y: start.y + (target.y - start.y) * eased,
    };
    const alpha = local < 1 ? clamp(local, 0.12, 1) : clamp(0.9 - (local - 1) * 0.08 + hold * 0.28, 0.42, 1);
    const width = 1.3 + item.seed * 2.2;
    if (local < 1.12) drawMeteorTrail(start, current, material, alpha, width);
    if (local > 0.75 || hold > 0.08) {
      const previousComposite = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = clamp(0.24 + hold * 0.34, 0.2, 0.62);
      ctx.fillStyle = material.color;
      ctx.shadowColor = material.color;
      ctx.shadowBlur = 3 + hold * 5;
      ctx.beginPath();
      ctx.arc(target.x, target.y, 0.85 + (index % 3) * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = previousComposite;
    }
  });
  ctx.restore();

  if (hold > 0.2) drawLabelBox("NuSEP 与 宸宸加油由微流星轨迹排成", box.x + box.w * 0.5, box.y - 22, 14, "#c8fbff");
}

function drawCelebration(now) {
  const bounds = getSceneBounds();
  const progress = getMeteorProgress(now);
  const phase = progress.phase;
  const earthCenter = { x: bounds.x + bounds.w * 0.48, y: bounds.y + bounds.h * 1.18 };
  const earthR = Math.min(bounds.w, bounds.h) * 0.48;

  drawEarth(earthCenter.x, earthCenter.y, earthR);

  ctx.save();
  ctx.strokeStyle = "rgba(125, 183, 255, 0.38)";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.ellipse(earthCenter.x, earthCenter.y, earthR + 64, earthR * 0.32, -0.08, Math.PI * 1.03, Math.PI * 1.97);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "rgba(98, 217, 211, 0.28)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(earthCenter.x, earthCenter.y, earthR + 18, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 209, 102, 0.25)";
  ctx.beginPath();
  ctx.arc(earthCenter.x, earthCenter.y, earthR + 90, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.restore();

  const movePhase = progress.started ? clamp(phase / 0.22, 0, 1) : 0;
  const shipOrbit = Math.PI * 1.88 - easeInOut(movePhase) * Math.PI * 0.56;
  const ship = {
    x: earthCenter.x + Math.cos(shipOrbit) * (earthR + 70),
    y: earthCenter.y + Math.sin(shipOrbit) * (earthR * 0.34),
  };
  drawShipShape(ship.x, ship.y, -0.08, 0.78, false);
  if (!progress.started) {
    drawLabelBox("点击左侧“启动”，让元旦号开始撒微粒", ship.x + 12, ship.y - 48, 13, "#ffd166");
  } else if (phase < 0.22) {
    drawLabelBox("元旦号进入释放轨道", ship.x + 10, ship.y - 48, 13, "#9de8ff");
  } else if (phase < 0.42) {
    drawLabelBox("开始释放可控微粒", ship.x + 10, ship.y - 48, 13, "#ffd166");
  }

  if (progress.started) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const releasePhase = clamp((phase - 0.18) / 0.24, 0, 1);
    const burnPhase = clamp((phase - 0.34) / 0.32, 0, 1);
    for (let i = 0; i < 58; i += 1) {
      const seed = fract(Math.sin(i * 91.7) * 1000);
      const start = { x: ship.x - 18 + seed * 34, y: ship.y + 6 + Math.sin(seed * 8) * 12 };
      const staging = {
        x: bounds.x + bounds.w * (0.18 + seed * 0.56),
        y: bounds.y + bounds.h * (0.2 + fract(seed * 3.7) * 0.22),
      };
      const burn = {
        x: bounds.x + bounds.w * (0.17 + seed * 0.58),
        y: bounds.y + bounds.h * (0.34 + fract(seed * 5.1) * 0.28),
      };
      const releaseLocal = clamp((releasePhase - seed * 0.18) / 0.82, 0, 1);
      const burnLocal = clamp((burnPhase - seed * 0.12) / 0.88, 0, 1);
      const material = METEOR_MATERIALS[i % METEOR_MATERIALS.length];
      if (releaseLocal > 0 && burnPhase < 0.92) {
        const p = easeInOut(releaseLocal);
        const current = { x: start.x + (staging.x - start.x) * p, y: start.y + (staging.y - start.y) * p };
        drawMeteorTrail(start, current, material, 0.18 + p * 0.34, 1);
      }
      if (burnLocal > 0) {
        const p = easeInOut(burnLocal);
        const current = { x: staging.x + (burn.x - staging.x) * p, y: staging.y + (burn.y - staging.y) * p };
        drawMeteorTrail(staging, current, material, 0.22 + p * 0.48, 1.2);
      }
    }
    ctx.restore();
  }

  if (progress.started) drawMeteorGlyph(bounds, clamp((phase - 0.46) / 0.48, 0, 1));
  drawMeteorProcessBoard(bounds, progress);
}

function drawLanding(now) {
  const t = clamp(elapsed(now) / 12000, 0, 1);
  const bounds = getSceneBounds();
  const earth = point(POINTS.earth);
  const l5 = point(POINTS.l5);

  if (t < 0.34) {
    drawSystemMap(now);
    const progress = easeInOut(t / 0.34);
    const control = { x: bounds.x + bounds.w * 0.72, y: bounds.y + bounds.h * 0.86 };
    const ship = bezier(l5, control, { x: earth.x - bounds.w * 0.04, y: earth.y - bounds.h * 0.06 }, progress);
    const prev = bezier(l5, control, { x: earth.x - bounds.w * 0.04, y: earth.y - bounds.h * 0.06 }, Math.max(0, progress - 0.02));

    ctx.save();
    ctx.strokeStyle = "rgba(130, 229, 124, 0.62)";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(l5.x, l5.y);
    ctx.quadraticCurveTo(control.x, control.y, earth.x - bounds.w * 0.04, earth.y - bounds.h * 0.06);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    drawShipShape(ship.x, ship.y, Math.atan2(ship.y - prev.y, ship.x - prev.x), 0.9, progress < 0.88);
    drawFloatingText("L5 返航修正：少量燃料改变轨道", bounds.x + bounds.w * 0.58, bounds.y + bounds.h * 0.76, 15, "#82e57c");
    drawFloatingText("目标：进入地球再入走廊", earth.x, earth.y - bounds.h * 0.14, 15, "#9de8ff");
    return;
  }

  const earthCenter = { x: viewW * 0.5, y: viewH * 1.08 };
  const earthR = Math.min(viewW, viewH) * 0.46;
  drawEarth(earthCenter.x, earthCenter.y, earthR);
  drawReturnRecoverySite(earthCenter, earthR, now);

  if (t < 0.58) {
    const p = easeInOut((t - 0.34) / 0.24);
    const start = { x: viewW * 0.82, y: viewH * 0.12 };
    const end = { x: viewW * 0.45, y: viewH * 0.58 };
    const c = { x: viewW * 0.62, y: viewH * 0.18 };
    const ship = bezier(start, c, end, p);
    const prev = bezier(start, c, end, Math.max(0, p - 0.02));
    const heat = clamp((p - 0.18) / 0.62, 0, 1);
    drawReentryPlasma(ship.x, ship.y, Math.atan2(ship.y - prev.y, ship.x - prev.x), heat, now);
    drawShipShape(ship.x, ship.y, Math.atan2(ship.y - prev.y, ship.x - prev.x), 0.98, p < 0.28);
    drawFloatingText("再入走廊：角度太陡会过热，太浅会弹回太空", viewW * 0.54, viewH * 0.22, 15, "#ffd166");
    return;
  }

  if (t < 0.78) {
    const p = easeInOut((t - 0.58) / 0.2);
    const x = viewW * (0.45 + 0.06 * Math.sin(p * Math.PI));
    const y = viewH * (0.2 + 0.55 * p);
    drawParachute(x, y - 42, 1 + p * 0.18, now);
    drawShipShape(x, y, Math.PI / 2, 0.88, false);
    drawFloatingText("开伞减速：把高速返回变成可控缓降", viewW * 0.53, viewH * 0.28, 15, "#9de8ff");
    return;
  }

  const p = easeInOut((t - 0.78) / 0.22);
  const groundY = viewH * 0.78;
  const shipX = viewW * 0.44;
  const shipY = groundY - 78 + (1 - p) * 90;
  if (p < 0.98) drawParachute(shipX, shipY - 46, 0.9, now);
  drawShipShape(shipX, shipY, Math.PI / 2, 0.82, false);
  const chenchenX = viewW * 0.34;
  drawPhotoCharacter("chenchen-full", chenchenX, groundY - 2, 128, "宸宸", now, { sway: 1.2, labelOffset: 18 });
  drawPhotoCharacter("yuandan-full", chenchenX - 78, groundY + 2, 62, "元旦", now, { phase: 1.2, sway: 1, labelOffset: 12 });
  drawEvelyn(viewW * 0.62, groundY - 4, now);
  drawFloatingText("回收场确认：着陆支架锁定，通信正常", viewW * 0.47, groundY - 140, 15, "#82e57c");
  if (t > 0.86) {
    drawSpeechBubble("Evelyn，我们回来啦！", chenchenX + 42, groundY - 136);
  }
}

function drawReentryPlasma(x, y, angle, heat, now) {
  if (heat <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + Math.PI);
  ctx.globalAlpha = 0.32 + heat * 0.48;
  const glow = ctx.createLinearGradient(-14, 0, 72, 0);
  glow.addColorStop(0, "rgba(255, 255, 255, 0)");
  glow.addColorStop(0.22, "rgba(255, 237, 154, 0.9)");
  glow.addColorStop(0.55, "rgba(255, 122, 68, 0.72)");
  glow.addColorStop(1, "rgba(255, 82, 82, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.moveTo(-18, -28 - heat * 10);
  ctx.quadraticCurveTo(50 + Math.sin(now * 0.01) * 8, 0, -18, 28 + heat * 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawParachute(x, y, scale, now) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.82)";
  ctx.lineWidth = 2;
  const sway = Math.sin(now * 0.003) * 3;
  ctx.beginPath();
  ctx.moveTo(-46, 8);
  ctx.lineTo(-12 + sway, 72);
  ctx.moveTo(0, 6);
  ctx.lineTo(0 + sway, 72);
  ctx.moveTo(46, 8);
  ctx.lineTo(12 + sway, 72);
  ctx.stroke();
  const canopy = ctx.createLinearGradient(0, -34, 0, 18);
  canopy.addColorStop(0, "#ffffff");
  canopy.addColorStop(0.58, "#ffefd2");
  canopy.addColorStop(1, "#ff8a4c");
  ctx.fillStyle = canopy;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-58, 8);
  ctx.quadraticCurveTo(-42, -34, 0, -40);
  ctx.quadraticCurveTo(42, -34, 58, 8);
  ctx.quadraticCurveTo(28, 18, 0, 8);
  ctx.quadraticCurveTo(-28, 18, -58, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 138, 76, 0.72)";
  ctx.lineWidth = 2;
  for (const offset of [-30, 0, 30]) {
    ctx.beginPath();
    ctx.moveTo(offset, 10);
    ctx.quadraticCurveTo(offset * 0.45, -18, 0, -38);
    ctx.stroke();
  }
  ctx.restore();
}

function drawReturnRecoverySite(earthCenter, earthR, now) {
  const groundY = viewH * 0.78;
  ctx.save();
  const sky = ctx.createLinearGradient(0, groundY - 210, 0, viewH);
  sky.addColorStop(0, "rgba(80, 155, 180, 0.16)");
  sky.addColorStop(1, "rgba(17, 79, 82, 0.62)");
  ctx.fillStyle = sky;
  ctx.fillRect(0, groundY - 210, viewW, 260);

  ctx.fillStyle = "rgba(64, 120, 94, 0.86)";
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.bezierCurveTo(viewW * 0.24, groundY - 48, viewW * 0.55, groundY + 28, viewW, groundY - 36);
  ctx.lineTo(viewW, viewH);
  ctx.lineTo(0, viewH);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(157, 232, 255, 0.34)";
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 8]);
  ctx.beginPath();
  ctx.arc(earthCenter.x, earthCenter.y, earthR * 0.88, -2.2, -0.75);
  ctx.stroke();
  ctx.setLineDash([]);
  drawFloatingText("地球回收场", viewW * 0.66, groundY - 70, 16, "#ffffff");
  ctx.restore();
}

function drawEvelyn(x, groundY, now) {
  ctx.save();
  ctx.translate(x, groundY);
  const wave = Math.sin(now * 0.008) * 8;
  ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
  ctx.beginPath();
  ctx.ellipse(0, 12, 28, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#27476b";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-9, -24);
  ctx.lineTo(-18, 8);
  ctx.moveTo(9, -24);
  ctx.lineTo(17, 8);
  ctx.stroke();

  ctx.fillStyle = "#62d9d3";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -64);
  ctx.quadraticCurveTo(-28, -38, -20, -6);
  ctx.lineTo(20, -6);
  ctx.quadraticCurveTo(28, -38, 0, -64);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#ffd7b8";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-17, -42);
  ctx.lineTo(-34, -30);
  ctx.moveTo(17, -42);
  ctx.lineTo(34, -54 + wave);
  ctx.stroke();

  ctx.fillStyle = "#1b2435";
  ctx.beginPath();
  ctx.ellipse(0, -76, 24, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffd9bd";
  ctx.beginPath();
  ctx.ellipse(0, -72, 17, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1b2435";
  ctx.beginPath();
  ctx.ellipse(-10, -84, 9, 14, -0.5, 0, Math.PI * 2);
  ctx.ellipse(12, -84, 10, 15, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#16324f";
  ctx.beginPath();
  ctx.arc(-6, -72, 1.7, 0, Math.PI * 2);
  ctx.arc(7, -72, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#16324f";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(1, -66, 5, 0.1, Math.PI - 0.1);
  ctx.stroke();
  drawFloatingText("Evelyn", 0, 28, 14, "#ffffff");
  ctx.restore();
}

function drawSpeechBubble(text, x, y, options = {}) {
  ctx.save();
  const fontSize = options.fontSize || 18;
  const maxWidth = options.maxWidth || 280;
  ctx.font = `900 ${fontSize}px "Microsoft YaHei", sans-serif`;
  const words = Array.from(text);
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = `${line}${word}`;
    if (line && ctx.measureText(test).width > maxWidth - 34) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  const w = Math.min(maxWidth, Math.max(170, ...lines.map((item) => ctx.measureText(item).width + 34)));
  const h = Math.max(50, 24 + lines.length * (fontSize + 7));
  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  ctx.strokeStyle = "rgba(98, 217, 211, 0.92)";
  ctx.lineWidth = 3;
  roundRect(x - w * 0.5, y - h, w, h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 38, y - 3);
  ctx.lineTo(x - 18, y - 24);
  ctx.lineTo(x - 56, y - 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#16324f";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const startY = y - h + 18 + fontSize * 0.5;
  lines.forEach((item, index) => {
    ctx.fillText(item, x, startY + index * (fontSize + 7));
  });
  ctx.restore();
}

function drawFreePoint(now, label) {
  drawSystemMap(now);
  const key = label.toLowerCase();
  const p = POINTS[key];
  if (p) {
    const pp = point(p);
    drawShipShape(pp.x + 48, pp.y - 36, -0.4, 0.9, Math.sin(now * 0.004) > 0);
  }
}

function drawOrbit() {
  const sun = point(POINTS.sun);
  const earth = point(POINTS.earth);
  const bounds = getSceneBounds();
  ctx.strokeStyle = "rgba(125, 183, 255, 0.14)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(sun.x, sun.y, Math.abs(earth.x - sun.x), bounds.h * 0.34, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawSun(x, y, r, now) {
  ctx.save();
  const pulse = 0.5 + Math.sin(now * 0.0018) * 0.5;
  const corona = ctx.createRadialGradient(x, y, r * 0.85, x, y, r * 3.5);
  corona.addColorStop(0, "rgba(255, 236, 156, 0.8)");
  corona.addColorStop(0.34, "rgba(255, 163, 64, 0.34)");
  corona.addColorStop(0.68, "rgba(255, 95, 48, 0.12)");
  corona.addColorStop(1, "rgba(255, 95, 48, 0)");
  ctx.fillStyle = corona;
  ctx.beginPath();
  ctx.arc(x, y, r * (3.2 + pulse * 0.16), 0, Math.PI * 2);
  ctx.fill();

  ctx.lineCap = "round";
  for (let i = 0; i < 42; i += 1) {
    const angle = (Math.PI * 2 * i) / 42 + now * 0.00012;
    const length = r * (0.52 + fract(Math.sin(i * 14.31) * 999) * 0.56);
    const inner = r * (1.01 + (i % 3) * 0.018);
    ctx.strokeStyle = i % 2 ? "rgba(255, 215, 118, 0.1)" : "rgba(255, 129, 64, 0.08)";
    ctx.lineWidth = Math.max(1, r * (0.016 + (i % 4) * 0.004));
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(angle) * inner, y + Math.sin(angle) * inner);
    ctx.lineTo(x + Math.cos(angle) * (r + length), y + Math.sin(angle) * (r + length));
    ctx.stroke();
  }

  const disk = ctx.createRadialGradient(x - r * 0.25, y - r * 0.28, r * 0.12, x, y, r);
  disk.addColorStop(0, "#fff8b8");
  disk.addColorStop(0.34, "#ffe070");
  disk.addColorStop(0.68, "#ffaf3f");
  disk.addColorStop(1, "#d95420");
  ctx.fillStyle = disk;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  const sunTexture = imageAssets["sun-sdo-171"];
  const hasSunTexture = sunTexture && sunTexture.complete && sunTexture.naturalWidth > 0;
  if (hasSunTexture) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r * 0.995, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(sunTexture, x - r, y - r, r * 2, r * 2);
    const hotCore = ctx.createRadialGradient(x - r * 0.24, y - r * 0.28, r * 0.08, x, y, r);
    hotCore.addColorStop(0, "rgba(255, 250, 180, 0.28)");
    hotCore.addColorStop(0.55, "rgba(255, 176, 70, 0.08)");
    hotCore.addColorStop(1, "rgba(65, 12, 0, 0.18)");
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = hotCore;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.globalCompositeOperation = "source-over";
    ctx.restore();
  }

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.99, 0, Math.PI * 2);
  ctx.clip();
  if (!hasSunTexture) {
  for (let i = 0; i < 90; i += 1) {
    const angle = i * 2.399 + now * 0.00025;
    const dist = r * Math.sqrt(fract(Math.sin(i * 91.7) * 1000)) * 0.92;
    const px = x + Math.cos(angle) * dist;
    const py = y + Math.sin(angle) * dist;
    const grain = r * (0.018 + fract(Math.cos(i * 37.1) * 500) * 0.035);
    ctx.fillStyle = i % 3 ? "rgba(255, 238, 151, 0.18)" : "rgba(255, 126, 51, 0.12)";
    ctx.beginPath();
    ctx.ellipse(px, py, grain * 1.8, grain, angle, 0, Math.PI * 2);
    ctx.fill();
  }

  const spots = [
    [-0.28, -0.18, 0.075],
    [0.22, 0.14, 0.058],
    [0.08, -0.34, 0.038],
  ];
  for (const [sx, sy, sr] of spots) {
    ctx.fillStyle = "rgba(94, 42, 18, 0.42)";
    ctx.beginPath();
    ctx.ellipse(x + sx * r, y + sy * r, sr * r * 1.6, sr * r, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 194, 84, 0.22)";
    ctx.beginPath();
    ctx.ellipse(x + sx * r, y + sy * r, sr * r * 2.4, sr * r * 1.5, 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  }

  const limb = ctx.createRadialGradient(x, y, r * 0.72, x, y, r);
  limb.addColorStop(0, "rgba(255, 255, 255, 0)");
  limb.addColorStop(0.82, "rgba(255, 116, 42, 0.08)");
  limb.addColorStop(1, "rgba(94, 36, 10, 0.32)");
  ctx.fillStyle = limb;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "rgba(255, 244, 184, 0.78)";
  ctx.lineWidth = Math.max(1.5, r * 0.035);
  ctx.beginPath();
  ctx.arc(x, y, r * 1.005, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 96, 48, 0.42)";
  ctx.lineWidth = Math.max(2, r * 0.055);
  for (const arc of [0.22, 1.62, 4.95]) {
    ctx.beginPath();
    ctx.arc(x, y, r * 1.08, arc + Math.sin(now * 0.001) * 0.04, arc + 0.42, false);
    ctx.stroke();
  }
  ctx.restore();
}

function drawEarth(x, y, r) {
  ctx.save();
  const atmosphere = ctx.createRadialGradient(x - r * 0.18, y - r * 0.2, r * 0.68, x, y, r * 1.35);
  atmosphere.addColorStop(0, "rgba(161, 230, 255, 0)");
  atmosphere.addColorStop(0.72, "rgba(105, 196, 255, 0.08)");
  atmosphere.addColorStop(1, "rgba(127, 216, 255, 0.42)");
  ctx.fillStyle = atmosphere;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.28, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();

  const earthTexture = getEarthGlobeTexture();
  if (earthTexture) {
    ctx.drawImage(earthTexture, x - r, y - r, r * 2, r * 2);
    const daylight = ctx.createRadialGradient(x - r * 0.42, y - r * 0.44, r * 0.05, x, y, r);
    daylight.addColorStop(0, "rgba(255, 255, 255, 0.28)");
    daylight.addColorStop(0.42, "rgba(136, 218, 255, 0.08)");
    daylight.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = daylight;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.globalCompositeOperation = "source-over";
  } else {
  const ocean = ctx.createRadialGradient(x - r * 0.34, y - r * 0.32, r * 0.12, x, y, r * 1.05);
  ocean.addColorStop(0, "#c9fbff");
  ocean.addColorStop(0.22, "#3aa2ff");
  ocean.addColorStop(0.58, "#1762c7");
  ocean.addColorStop(1, "#071b58");
  ctx.fillStyle = ocean;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);

  ctx.strokeStyle = "rgba(155, 221, 255, 0.18)";
  ctx.lineWidth = Math.max(1, r * 0.018);
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x, y + i * r * 0.22, r * 1.05, r * 0.09, 0.1, 0, Math.PI * 2);
    ctx.stroke();
  }

  const landColor = "#4fbf78";
  const dryColor = "#b8b36a";
  drawEarthLand(x, y, r, [
    [-0.72, -0.28], [-0.56, -0.46], [-0.35, -0.38], [-0.29, -0.18],
    [-0.42, 0.02], [-0.28, 0.28], [-0.44, 0.43], [-0.64, 0.22],
    [-0.76, -0.02],
  ], landColor);
  drawEarthLand(x, y, r, [
    [0.02, -0.5], [0.28, -0.58], [0.56, -0.42], [0.63, -0.14],
    [0.38, -0.06], [0.34, 0.2], [0.14, 0.35], [-0.04, 0.16],
    [0.08, -0.1],
  ], dryColor);
  drawEarthLand(x, y, r, [
    [0.35, 0.36], [0.52, 0.3], [0.68, 0.42], [0.58, 0.58], [0.4, 0.56],
  ], landColor);
  drawEarthLand(x, y, r, [
    [-0.05, 0.48], [0.12, 0.5], [0.18, 0.68], [-0.02, 0.74], [-0.2, 0.62],
  ], "#d2c779");

  ctx.globalAlpha = 0.62;
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 11; i += 1) {
    const angle = -0.45 + i * 0.58;
    const px = x + Math.cos(angle * 1.7) * r * (0.1 + (i % 4) * 0.18);
    const py = y + Math.sin(angle) * r * 0.62;
    ctx.beginPath();
    ctx.ellipse(px, py, r * (0.11 + (i % 3) * 0.025), r * 0.032, angle * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  }

  const shadow = ctx.createLinearGradient(x - r * 0.35, y, x + r * 1.05, y);
  shadow.addColorStop(0, "rgba(0, 0, 0, 0)");
  shadow.addColorStop(0.62, "rgba(0, 10, 28, 0.08)");
  shadow.addColorStop(1, "rgba(0, 8, 32, 0.48)");
  ctx.fillStyle = shadow;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();

  ctx.strokeStyle = "rgba(167, 231, 255, 0.92)";
  ctx.lineWidth = Math.max(1.2, r * 0.035);
  ctx.beginPath();
  ctx.arc(x, y, r * 1.01, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function getEarthGlobeTexture() {
  const source = imageAssets["earth-globe"];
  if (!source || !source.complete || !source.naturalWidth) return null;
  return source;
}

function drawEarthLand(x, y, r, points, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = "rgba(232, 255, 219, 0.22)";
  ctx.lineWidth = Math.max(0.6, r * 0.014);
  ctx.beginPath();
  points.forEach(([px, py], index) => {
    const cx = x + px * r;
    const cy = y + py * r;
    if (index === 0) ctx.moveTo(cx, cy);
    else ctx.lineTo(cx, cy);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawLPoints(now, withLabels) {
  const entries = [
    ["L1", POINTS.l1, "#62d9d3"],
    ["L2", POINTS.l2, "#7db7ff"],
    ["L3", POINTS.l3, "#b69cff"],
    ["L4", POINTS.l4, "#ffd166"],
    ["L5", POINTS.l5, "#82e57c"],
  ];
  for (const [label, p, color] of entries) {
    const pp = point(p);
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = color;
    ctx.setLineDash([4, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pp.x, pp.y, 17 + Math.sin(now * 0.004) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(pp.x, pp.y, 4, 0, Math.PI * 2);
    ctx.fill();
    if (withLabels) drawFloatingText(`日地 ${label}`, pp.x, pp.y - 26, 15, color);
    ctx.restore();
  }
}

function drawLine(a, b, color, dash = []) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.restore();
}

function normalizeVector(v) {
  const len = Math.hypot(v.x, v.y) || 1;
  return { x: v.x / len, y: v.y / len };
}

function drawArrow(from, to, color, label, options = {}) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(to.x, to.y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(to.x - Math.cos(angle - 0.55) * 15, to.y - Math.sin(angle - 0.55) * 15);
  ctx.lineTo(to.x - Math.cos(angle + 0.55) * 15, to.y - Math.sin(angle + 0.55) * 15);
  ctx.closePath();
  ctx.fill();
  if (label) {
    ctx.font = '800 14px "Microsoft YaHei", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(4, 8, 14, 0.86)";
    const labelOffset = options.labelOffset || { x: 0, y: -15 };
    const lx = (from.x + to.x) / 2 + labelOffset.x;
    const ly = (from.y + to.y) / 2 + labelOffset.y;
    ctx.strokeText(label, lx, ly);
    ctx.fillText(label, lx, ly);
  }
  ctx.restore();
}

function drawCurve(points, color, dash = []) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  if (points.length === 2) ctx.lineTo(points[1].x, points[1].y);
  else ctx.quadraticCurveTo(points[1].x, points[1].y, points[2].x, points[2].y);
  ctx.stroke();
  ctx.restore();
}

function drawTriangle(a, b, c, color) {
  const pa = point(a);
  const pb = point(b);
  const pc = point(c);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 7]);
  ctx.beginPath();
  ctx.moveTo(pa.x, pa.y);
  ctx.lineTo(pb.x, pb.y);
  ctx.lineTo(pc.x, pc.y);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawFloatingText(text, x, y, size, color) {
  ctx.save();
  ctx.font = `800 ${size}px "Microsoft YaHei", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineWidth = Math.max(3, size / 7);
  ctx.strokeStyle = "rgba(2, 8, 14, 0.82)";
  ctx.fillStyle = color;
  ctx.strokeText(text, x, y);
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawLabelBox(text, x, y, size, color, options = {}) {
  ctx.save();
  ctx.font = `900 ${size}px "Microsoft YaHei", sans-serif`;
  ctx.textBaseline = "middle";
  const paddingX = Math.max(8, size * 0.72);
  const paddingY = Math.max(5, size * 0.45);
  const width = ctx.measureText(text).width + paddingX * 2;
  const height = size + paddingY * 2;
  const align = options.align || "center";
  const left = align === "left" ? x : x - width / 2;
  const top = y - height / 2;
  ctx.fillStyle = options.background || "rgba(5, 13, 24, 0.72)";
  ctx.strokeStyle = options.border || "rgba(157, 232, 255, 0.28)";
  ctx.lineWidth = 1.4;
  roundRect(left, top, width, height, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.strokeStyle = "rgba(2, 8, 14, 0.78)";
  ctx.lineWidth = Math.max(2, size / 8);
  const textX = align === "left" ? left + paddingX : x;
  ctx.strokeText(text, textX, y);
  ctx.fillText(text, textX, y);
  ctx.restore();
}

function drawShipAt(nx, ny, now) {
  const ship = runtime.ship || { x: nx, y: ny, vx: 0, vy: 0 };
  const angle = Math.atan2(ship.vy, ship.vx || -0.0001);
  const p = point({ x: nx, y: ny });
  drawShipShape(p.x, p.y, angle, 0.92, Math.hypot(ship.vx, ship.vy) > 0.0002 || runtime.autopilot);
}

function drawShipShape(x, y, angle, scale, flame) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  if (flame) {
    const flicker = 22 + Math.sin(performance.now() * 0.035) * 5;
    const gradient = ctx.createLinearGradient(-30, 0, -66, 0);
    gradient.addColorStop(0, "#fff2a7");
    gradient.addColorStop(0.45, "#ff8a4c");
    gradient.addColorStop(1, "rgba(255, 107, 122, 0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(-28, -12);
    ctx.lineTo(-28 - flicker, 0);
    ctx.lineTo(-28, 12);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.58;
    const ion = ctx.createLinearGradient(-25, 0, -55, 0);
    ion.addColorStop(0, "#c9fbff");
    ion.addColorStop(0.65, "#62d9d3");
    ion.addColorStop(1, "rgba(98, 217, 211, 0)");
    ctx.fillStyle = ion;
    ctx.beginPath();
    ctx.moveTo(-25, -6);
    ctx.quadraticCurveTo(-54, 0, -25, 6);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  ctx.fillStyle = "#173657";
  ctx.beginPath();
  ctx.moveTo(-28, -13);
  ctx.lineTo(-43, -26);
  ctx.lineTo(-34, -5);
  ctx.closePath();
  ctx.moveTo(-28, 13);
  ctx.lineTo(-43, 26);
  ctx.lineTo(-34, 5);
  ctx.closePath();
  ctx.fill();

  const body = ctx.createLinearGradient(-35, -18, 37, 18);
  body.addColorStop(0, "#b9cadf");
  body.addColorStop(0.38, "#ffffff");
  body.addColorStop(0.72, "#e8f8ff");
  body.addColorStop(1, "#69b4ff");
  ctx.fillStyle = body;
  ctx.strokeStyle = "#123250";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(39, 0);
  ctx.quadraticCurveTo(12, -24, -31, -16);
  ctx.lineTo(-38, 0);
  ctx.lineTo(-31, 16);
  ctx.quadraticCurveTo(12, 24, 39, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(98, 217, 211, 0.22)";
  roundRect(-25, -7, 17, 14, 6);
  ctx.fill();
  ctx.strokeStyle = "rgba(98, 217, 211, 0.9)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-27, -10);
  ctx.lineTo(14, -12);
  ctx.moveTo(-27, 10);
  ctx.lineTo(14, 12);
  ctx.moveTo(-1, -12);
  ctx.lineTo(5, -6);
  ctx.lineTo(15, -6);
  ctx.stroke();

  drawYuandanBadge(-10, 0, 7.5);

  const cockpit = ctx.createRadialGradient(13, -5, 2, 13, 0, 11);
  cockpit.addColorStop(0, "#e6ffff");
  cockpit.addColorStop(0.52, "#62d9d3");
  cockpit.addColorStop(1, "#1e6091");
  ctx.fillStyle = cockpit;
  ctx.strokeStyle = "#08324a";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(15, -1, 10, 8, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawChenchenBadge(14, -1, 5.4);

  ctx.fillStyle = "#ff9f43";
  ctx.beginPath();
  ctx.moveTo(-18, -14);
  ctx.lineTo(-41, -28);
  ctx.lineTo(-29, -7);
  ctx.moveTo(-18, 14);
  ctx.lineTo(-41, 28);
  ctx.lineTo(-29, 7);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawProbe(x, y, now) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#e8f2ff";
  ctx.strokeStyle = "#7db7ff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#ffd166";
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  ctx.lineTo(28, 0);
  ctx.stroke();
  ctx.fillStyle = "#62d9d3";
  ctx.fillRect(-42, -8, 16, 16);
  ctx.fillRect(26, -8, 16, 16);
  ctx.restore();
}

function drawFlare(x, y, now) {
  ctx.save();
  const started = !!runtime.flareAnimationStarted;
  const t = started ? clamp((now - runtime.flareStart) / 6200, 0, 1) : 0;
  const pulse = 0.5 + Math.sin(now * 0.008) * 0.5;
  const flareX = x + 38;
  const flareY = y - 32;

  ctx.strokeStyle = "rgba(98, 217, 211, 0.58)";
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.arc(flareX - 10, flareY + 8, 28 + Math.sin(now * 0.004) * 4, -0.8, 2.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(flareX + 8, flareY + 6, 34 + Math.cos(now * 0.003) * 5, 0.2, 3.8);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.globalAlpha = 0.42 + pulse * 0.36;
  ctx.fillStyle = "#fff176";
  ctx.beginPath();
  ctx.arc(flareX, flareY, 8 + pulse * 10 + t * 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  if (started) {
    ctx.strokeStyle = "rgba(255, 209, 102, 0.8)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i += 1) {
      const angle = -0.55 + i * 0.18 + Math.sin(now * 0.004 + i) * 0.04;
      const len = 28 + t * 88 + i * 5;
      ctx.beginPath();
      ctx.moveTo(flareX, flareY);
      ctx.lineTo(flareX + Math.cos(angle) * len, flareY + Math.sin(angle) * len);
      ctx.stroke();
    }

    const earth = point(POINTS.earth);
    const origin = { x: flareX + 18, y: flareY + 2 };
    const target = { x: earth.x - 18, y: earth.y - 18 };
    drawCurve([origin, { x: (origin.x + target.x) / 2, y: origin.y - sceneSize() * 0.09 }, target], "rgba(255, 209, 102, 0.46)", [6, 8]);
    drawCurve([origin, { x: (origin.x + target.x) / 2, y: origin.y + sceneSize() * 0.08 }, target], "rgba(98, 217, 211, 0.36)", [4, 10]);
    for (let i = 0; i < 9; i += 1) {
      const u = fract(t * 1.35 + i * 0.12);
      const p = bezier(origin, { x: (origin.x + target.x) / 2, y: origin.y - sceneSize() * (i % 2 ? 0.04 : 0.09) }, target, u);
      ctx.fillStyle = i % 2 ? "#ffd166" : "#62d9d3";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.6 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    if (runtime.flareImpactSim) {
      const progress = clamp((now - runtime.flareImpactStart) / 4200, 0, 1);
      ctx.strokeStyle = progress > 0.7 ? "rgba(255, 107, 122, 0.75)" : "rgba(255, 209, 102, 0.62)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(earth.x, earth.y, 30 + progress * 34 + Math.sin(now * 0.01) * 3, 0, Math.PI * 2);
      ctx.stroke();
      if (progress > 0.45) drawFloatingText("无线电 / 卫星预警", earth.x + 6, earth.y - 68, 14, "#ffd166");
    }
  }

  drawFloatingText("太阳活动区", flareX + 28, flareY - 34, 13, "#ffd166");
  ctx.restore();
}

function drawWebb(x, y, now) {
  const img = imageAssets["webb-telescope"];
  const size = sceneSize();
  if (img?.complete && img.naturalWidth) {
    ctx.save();
    ctx.translate(x, y);
    const pulse = 0.5 + Math.sin(now * 0.002) * 0.5;
    ctx.shadowColor = "rgba(255, 209, 102, 0.45)";
    ctx.shadowBlur = 22 + pulse * 10;
    const w = size * 0.2;
    const h = w * 0.78;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
    drawFloatingText("JWST", x, y + size * 0.11, 16, "#ffd166");
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(now * 0.001) * 0.08);
  for (let i = 0; i < 9; i += 1) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    ctx.fillStyle = i % 2 ? "#f6c45d" : "#ffe08a";
    hexagon((col - 1) * 17, (row - 1) * 15, 10);
    ctx.fill();
  }
  ctx.fillStyle = "#dcecff";
  ctx.fillRect(-48, 36, 96, 10);
  ctx.fillStyle = "#91a4b8";
  ctx.fillRect(-38, 48, 76, 8);
  ctx.restore();
}

function hexagon(x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = (Math.PI / 3) * i;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawExoplanet(x, y, now) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.25);
  ctx.strokeStyle = "rgba(255, 209, 102, 0.62)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 86, 24, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.rotate(0.25);
  const gradient = ctx.createRadialGradient(-18, -18, 8, 0, 0, 55);
  gradient.addColorStop(0, "#fff0b0");
  gradient.addColorStop(0.5, "#b36bff");
  gradient.addColorStop(1, "#4c2b87");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, 55, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAsteroid(x, y, color, r, marked) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = marked ? "rgba(130, 229, 124, 0.58)" : color;
  ctx.strokeStyle = marked ? "#82e57c" : "rgba(255,255,255,0.28)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = (Math.PI * 2 * i) / 10;
    const rr = r * (0.72 + fract(Math.sin(i * 12.91 + x) * 100) * 0.45);
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (marked) drawFloatingText("✓", 0, 0, 20, "#ffffff");
  ctx.restore();
}

function drawDustCloud(x, y, r, marked, now) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = marked ? 0.82 : 0.58;
  for (let i = 0; i < 28; i += 1) {
    const angle = i * 2.399 + now * 0.0003;
    const dist = r * (0.25 + fract(Math.sin(i * 14.13) * 1000) * 1.4);
    const px = Math.cos(angle) * dist;
    const py = Math.sin(angle * 1.7) * dist * 0.62;
    ctx.fillStyle = i % 3 ? "#d7c68c" : "#9de8ff";
    ctx.beginPath();
    ctx.arc(px, py, 1.6 + (i % 4) * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = marked ? "#82e57c" : "rgba(215, 198, 140, 0.45)";
  ctx.setLineDash([3, 7]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.65, r, -0.22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  if (marked) drawFloatingText("✓", 0, 0, 20, "#ffffff");
  ctx.restore();
}

function drawStationRefuelDemo(x, y, now) {
  const elapsed = now - runtime.stationRefuelDemoStart;
  const progress = clamp(elapsed / 5600, 0, 1);
  const arm = clamp((progress - 0.08) / 0.3, 0, 1);
  const fuel = clamp((progress - 0.3) / 0.46, 0, 1);
  const complete = progress > 0.82;
  const dock = { x: x + 136, y };
  const shipPoint = runtime.ship ? point(runtime.ship) : { x: dock.x + 54, y: dock.y + 12 };
  const shipX = shipPoint.x;
  const shipY = shipPoint.y;
  const armEnd = {
    x: dock.x + (shipX - dock.x - 14) * easeInOut(arm),
    y: dock.y + (shipY - dock.y + 4) * easeInOut(arm),
  };

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(dock.x, dock.y);
  ctx.quadraticCurveTo(dock.x + 24, dock.y - 32, armEnd.x, armEnd.y);
  ctx.stroke();
  ctx.strokeStyle = "rgba(157, 232, 255, 0.8)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(dock.x + 5, dock.y + 8);
  ctx.quadraticCurveTo(dock.x + 36, dock.y + 34, armEnd.x + 6, armEnd.y + 8);
  ctx.stroke();

  if (fuel > 0) {
    const count = 34;
    for (let i = 0; i < count; i += 1) {
      const local = fract(fuel * 1.8 + i / count);
      const px = dock.x + (shipX - dock.x - 14) * local;
      const py = dock.y + (shipY - dock.y + 4) * local + Math.sin(local * Math.PI) * -18;
      const alpha = clamp(fuel * 1.4, 0.15, 1) * (0.45 + Math.sin(now * 0.012 + i) * 0.25);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = i % 3 ? "#82e57c" : "#ffd166";
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(px, py, 2.2 + (i % 3) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  const barW = 210;
  const barX = x - barW / 2 + 28;
  const barY = y + 92;
  ctx.fillStyle = "rgba(5, 13, 24, 0.78)";
  ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
  ctx.lineWidth = 1;
  roundRect(barX, barY, barW, 18, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#dbeaff";
  ctx.font = '900 12px "Microsoft YaHei", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("燃料补给进度", barX + barW / 2, barY - 12);
  const fill = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  fill.addColorStop(0, "#82e57c");
  fill.addColorStop(0.55, "#ffd166");
  fill.addColorStop(1, "#ff8a4c");
  ctx.fillStyle = fill;
  roundRect(barX + 3, barY + 3, Math.max(0, (barW - 6) * progress), 12, 6);
  ctx.fill();

  if (complete) {
    const pulse = 0.45 + Math.sin(now * 0.018) * 0.35;
    ctx.globalCompositeOperation = "lighter";
    for (const light of [
      { x: x - 96, y: y - 28 },
      { x: x + 66, y },
      { x: shipX - 22, y: shipY - 20 },
      { x: shipX + 12, y: shipY + 18 },
    ]) {
      ctx.fillStyle = `rgba(130, 229, 124, ${0.35 + pulse})`;
      ctx.beginPath();
      ctx.arc(light.x, light.y, 7 + pulse * 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    drawLabelBox("补给完成：当前元旦号已锁定", x + 80, y - 80, 13, "#82e57c");
  } else {
    drawLabelBox("正在给当前元旦号补给", x + 86, y - 78, 13, "#ffd166");
  }
  ctx.restore();
}
function drawStation(x, y, now, steps = STATION_MODULES.map((module) => module.id)) {
  const installed = new Set(steps);
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = "#dcecff";
  ctx.lineWidth = 3;

  if (installed.has("truss")) {
    ctx.strokeStyle = "rgba(220, 236, 255, 0.92)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-100, 0);
    ctx.lineTo(116, 0);
    ctx.stroke();
    ctx.lineWidth = 2;
    for (let i = -90; i <= 100; i += 20) {
      ctx.beginPath();
      ctx.moveTo(i, -8);
      ctx.lineTo(i + 16, 8);
      ctx.stroke();
    }
  }

  if (installed.has("core")) {
    ctx.strokeStyle = "#dcecff";
    ctx.fillStyle = "#7db7ff";
    roundRect(-34, -16, 68, 32, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#dcecff";
    ctx.beginPath();
    ctx.arc(-38, 0, 9, 0, Math.PI * 2);
    ctx.arc(38, 0, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  if (installed.has("power")) {
    ctx.fillStyle = "#1c4d7a";
    ctx.strokeStyle = "#9de8ff";
    ctx.fillRect(-176, -18, 70, 36);
    ctx.fillRect(110, -18, 70, 36);
    ctx.strokeRect(-176, -18, 70, 36);
    ctx.strokeRect(110, -18, 70, 36);
    ctx.strokeStyle = "rgba(157, 232, 255, 0.42)";
    for (const start of [-176, 110]) {
      for (let i = 1; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(start + i * 17, -18);
        ctx.lineTo(start + i * 17, 18);
        ctx.stroke();
      }
    }
  }

  if (installed.has("radiator")) {
    ctx.fillStyle = "rgba(220, 236, 255, 0.7)";
    ctx.strokeStyle = "#dcecff";
    for (const yy of [-34, 28]) {
      ctx.fillRect(-72, yy, 42, 8);
      ctx.fillRect(36, yy, 42, 8);
      ctx.strokeRect(-72, yy, 42, 8);
      ctx.strokeRect(36, yy, 42, 8);
    }
  }

  if (installed.has("depot")) {
    ctx.fillStyle = "#ff8a4c";
    ctx.strokeStyle = "#ffd166";
    roundRect(46, -18, 42, 36, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(66, 0, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (installed.has("dock")) {
    ctx.strokeStyle = "#dcecff";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(88, 0);
    ctx.lineTo(126, 0);
    ctx.stroke();
    ctx.fillStyle = "#dcecff";
    ctx.beginPath();
    ctx.arc(136, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#82e57c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(136, 0, 18, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (installed.has("lines")) {
    ctx.strokeStyle = "#82e57c";
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(66, 18);
    ctx.quadraticCurveTo(98, 42, 136, 18);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#82e57c";
    ctx.beginPath();
    ctx.arc(136, 18, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  if (installed.has("refuel")) {
    ctx.fillStyle = Math.sin(now * 0.008) > 0 ? "#82e57c" : "#ffd166";
    ctx.beginPath();
    ctx.arc(150, 18, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (!steps.length) drawFloatingText("建造台", 0, -22, 13, "#ffd166");
  ctx.restore();
}

function bezier(a, b, c, t) {
  const inv = 1 - t;
  return {
    x: inv * inv * a.x + 2 * inv * t * b.x + t * t * c.x,
    y: inv * inv * a.y + 2 * inv * t * b.y + t * t * c.y,
  };
}

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

document.addEventListener("click", (event) => {
  if (event.target.closest("#uiLayer, #hud, #actionBar, #modalBackdrop")) {
    lastUiInteraction = performance.now();
  }

  const speechButton = event.target.closest("[data-speech-action]");
  if (speechButton) {
    handleSpeechButton(speechButton);
    return;
  }

  const close = event.target.closest("[data-modal-close]");
  if (close) {
    closeModal();
    return;
  }

  const modalButton = event.target.closest("[data-modal-action]");
  if (modalButton) {
    const handler = modalHandlers[modalButton.dataset.modalAction];
    if (handler) handler();
    return;
  }

  const action = event.target.closest("[data-action]");
  if (!action || action.disabled) return;
  handleAction(action.dataset.action, action);
});

function pressFlightControlButton(button) {
  const key = button?.dataset?.controlKey;
  if (!key) return;
  keys.add(key);
  activeControlKeys.add(key);
  nudgeShipWithTouchControl(key);
  button.classList.add("is-pressed");
  lastUiInteraction = performance.now();
}

function nudgeShipWithTouchControl(key) {
  if (!runtime.ship || !hasFlightControls()) return;
  const impulse = state.screen === "l1Flight" || state.screen === "l2Approach" ? 0.00055 : 0.00045;
  if (key === "arrowleft") runtime.ship.vx -= impulse;
  if (key === "arrowright") runtime.ship.vx += impulse;
  if (key === "arrowup") runtime.ship.vy -= impulse;
  if (key === "arrowdown") runtime.ship.vy += impulse;
}

function releaseFlightControlButtons() {
  if (!activeControlKeys.size) return;
  activeControlKeys.forEach((key) => keys.delete(key));
  activeControlKeys.clear();
  document.querySelectorAll(".flight-control-button.is-pressed").forEach((button) => button.classList.remove("is-pressed"));
  lastUiInteraction = performance.now();
}

document.addEventListener("pointerdown", (event) => {
  const controlButton = event.target.closest("[data-control-key]");
  if (controlButton) {
    event.preventDefault();
    pressFlightControlButton(controlButton);
  }
  if (event.target.closest("#uiLayer, #hud, #actionBar, #modalBackdrop")) {
    uiPointerActive = true;
    lastUiInteraction = performance.now();
  }
});

document.addEventListener("pointerup", () => {
  releaseFlightControlButtons();
  lastUiInteraction = performance.now();
  uiPointerActive = false;
});

document.addEventListener("pointercancel", () => {
  releaseFlightControlButtons();
  lastUiInteraction = performance.now();
  uiPointerActive = false;
});

document.addEventListener("wheel", (event) => {
  if (event.target.closest("#uiLayer, #hud, #actionBar, #modalBackdrop")) {
    lastUiInteraction = performance.now();
  }
}, { passive: true });

document.addEventListener("dragstart", (event) => {
  const sample = event.target.closest("[data-sample-id]");
  const mineral = event.target.closest("[data-mineral-id]");
  if (sample) {
    event.dataTransfer.setData("text/plain", `sample:${sample.dataset.sampleId}`);
    selectedMatchId = sample.dataset.sampleId;
  }
  if (mineral) {
    event.dataTransfer.setData("text/plain", `mineral:${mineral.dataset.mineralId}`);
  }
});

document.addEventListener("dragover", (event) => {
  if (event.target.closest(".match-slot")) event.preventDefault();
});

document.addEventListener("drop", (event) => {
  const slot = event.target.closest(".match-slot");
  if (!slot) return;
  event.preventDefault();
  const payload = event.dataTransfer.getData("text/plain");
  if (payload.startsWith("sample:")) matchL4(payload.slice(7), slot.dataset.slot);
  if (payload.startsWith("mineral:")) matchL5(payload.slice(8), slot.dataset.slot);
});

document.addEventListener("input", (event) => {
  const slider = event.target.closest("[data-gravity-slider]");
  if (!slider || state.screen !== "gravityIntro") return;
  lastUiInteraction = performance.now();
  const index = Number(slider.value);
  const label = GRAVITY_POINT_LABELS[clamp(index, 0, GRAVITY_POINT_LABELS.length - 1)];
  if (label) moveProbeToLPoint(label);
});

document.addEventListener("click", (event) => {
  const sample = event.target.closest("[data-sample-id]");
  if (sample) {
    selectedMatchId = sample.dataset.sampleId;
    renderUI();
  }
});

canvas.addEventListener("pointerdown", (event) => {
  if (state.screen === "celebration" && handleCelebrationCanvasPointer(event)) return;
  if (state.screen !== "gravityIntro") return;
  event.preventDefault();
  canvas.setPointerCapture(event.pointerId);
  runtime.gravity = runtime.gravity || { probe: { x: 0.48, y: 0.56 }, found: [] };
  runtime.gravity.dragging = true;
  setGravityProbeFromPointer(event);
});

canvas.addEventListener("pointermove", (event) => {
  if (state.screen !== "gravityIntro" || !runtime.gravity?.dragging) return;
  event.preventDefault();
  setGravityProbeFromPointer(event);
});

canvas.addEventListener("pointerup", (event) => {
  if (state.screen !== "gravityIntro" || !runtime.gravity) return;
  runtime.gravity.dragging = false;
});

canvas.addEventListener("pointercancel", () => {
  if (runtime.gravity) runtime.gravity.dragging = false;
});

function setGravityProbeFromPointer(event) {
  const rect = canvas.getBoundingClientRect();
  const bounds = getSceneBounds();
  const x = clamp((event.clientX - rect.left - bounds.x) / bounds.w, 0.04, 0.94);
  const y = clamp((event.clientY - rect.top - bounds.y) / bounds.h, 0.10, 0.90);
  runtime.gravity.probe = { x, y };
  const experiment = getGravityExperiment();
  const records = getGravityRecords();
  const nextTarget = nextGravityTargetLabel();
  runtime.gravity.targetLabel = nextTarget || experiment.nearest.label;
  if (experiment.score > 0.86) runtime.gravity.lessonLabel = experiment.nearest.label;
  if (experiment.score > 0.86 && !records.includes(experiment.nearest.label) && experiment.nearest.label === nextTarget) {
    runtime.gravity.hint = `${experiment.nearest.label} 稳定区找到了！点击“记录 ${experiment.nearest.label}”，把它写入数据表。`;
  } else if (nextTarget && experiment.score > 0.86 && experiment.nearest.label !== nextTarget) {
    runtime.gravity.hint = `这里是 ${experiment.nearest.label}，但当前目标是 ${nextTarget}。先按顺序完成黄色目标点。`;
  } else {
    runtime.gravity.hint = experiment.message;
  }
  renderUI();
}

function handleCelebrationCanvasPointer(event) {
  const button = runtime.meteorStartButton;
  if (!button) return false;
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const inside = x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h;
  if (!inside) return false;
  event.preventDefault();
  startMeteorShow();
  return true;
}

function handleL5ShortcutKey(key) {
  sanitizeL5Progress();
  if (!state.completed.l5a) {
    if (key === "m" && state.l5.transferPlan === "slingshot") handleAction("applyL5Correction");
    return;
  }
  if (state.completed.l5b) return;
  const done = new Set(state.l5.xiheSteps || []);
  if (key === "b" && !state.l5.xiheDeployed) {
    handleAction("startXiheMission");
    return;
  }
  if (key === "s") {
    if (state.l5.xiheDeployed && !done.has("photo")) handleAction("xiheTrack");
    else if (done.has("photo") && !done.has("magnet")) handleAction("measureXiheField");
    return;
  }
  if (key === "q") {
    if (done.has("magnet") && !done.has("heart")) handleAction("activateXiheHighEnergy");
    else if (state.l5.prediction === "active-region") handleAction("sendXiheWarning");
  }
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(key)) {
    keys.add(key);
    event.preventDefault();
  }
  if (event.repeat) return;
  if (state.screen === "l5Field" && ["m", "s", "b", "q"].includes(key)) {
    handleL5ShortcutKey(key);
    return;
  }
  if (key === "m") handleAction("collect");
  if (key === "s" && !["input", "textarea"].includes(document.activeElement.tagName.toLowerCase())) handleAction("scan");
  if (key === "b") handleAction("build");
  if (key === "q") handleAction("experiment");
  if (key === "r") handleAction("report");
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.key.toLowerCase());
});

window.addEventListener("blur", () => {
  releaseFlightControlButtons();
  keys.clear();
});

function getBootRoute() {
  const pathname = window.location.pathname || "";
  if (pathname.includes("test-l4-refuel-ready")) {
    prepareL4RefuelReadyState();
    return {
      screen: "l4Field",
      hint: "第 8 步已准备好：请控制当前元旦号靠近加油站对接口，或点 A 自动靠近，再按 M 对接补给。",
    };
  }
  return { screen: "intro", hint: "" };
}

function boot() {
  navigationHistory = [];
  initThreeWorld();
  const route = getBootRoute();
  enterScreen(route.screen, {}, { skipHistory: true });
  if (route.hint) {
    runtime.hint = route.hint;
    renderUI();
    renderActions();
  }
  requestAnimationFrame(function frame(now) {
    update(now);
    renderThreeWorld(now);
    draw(now);
    requestAnimationFrame(frame);
  });
}

boot();
