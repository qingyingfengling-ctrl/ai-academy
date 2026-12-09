(() => {
  const form = document.getElementById('personal-plan-form');
  const result = document.getElementById('personal-plan-result');
  const resultTitle = document.getElementById('personal-plan-result-title');
  const summary = document.getElementById('personal-plan-summary');
  const steps = document.getElementById('personal-plan-steps');
  const lessonLink = document.getElementById('personal-plan-lesson');
  const prompt = document.getElementById('personal-plan-prompt');
  const copyStatus = document.getElementById('personal-plan-copy-status');

  const lessons = [
    {
      name: '第一讲《AI 的前世今生》',
      link: '#lesson-handout',
      study: '阅读「机器学习」和「生成式 AI」，找出预测售罄率和生成商品文案的区别。'
    },
    {
      name: '第二讲《大语言模型是如何思考的》',
      link: '#lesson-02',
      study: '阅读「Token（词元）」和「下一词元预测」，在实验里观察输入怎样改变后续候选。'
    }
  ];
  const practice = {
    general: [
      '找一项常做的任务，分别写出规则判断、数据预测和内容生成各能帮上什么忙。',
      '给模型一条缺少事实的问题，再补一段已核实的信息，比较两次答案能引用哪些证据。'
    ],
    retail: [
      '调整售罄率实验的价格和流行度，在笔记里区分预测结果和商品文案的用途。',
      '用第二讲的虚构白衬衫案例，分别测试有交期和缺交期两种输入，核对建议里的数字和假设。'
    ],
    supply: [
      '用第一讲补货练习的虚构销量与库存，先手算可售天数，再检查模型给出的优先级。',
      '从第二讲追单表挑一款货，比较日均销量、在途到货时间与预计缺口，并标出待核实的一项数据。'
    ],
    digital: [
      '选一个日常审批流程，写下哪些步骤可用固定规则，哪些需要模型解释，哪些应由人确认。',
      '围绕一条企业问答任务，写出输入来源、一个可验证指标，以及模型缺少数据时应如何反馈。'
    ]
  };

  form.addEventListener('input', () => {
    result.hidden = true;
    copyStatus.textContent = '';
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const { level, scenario, minutes, background } = form.elements;
    const firstDone = Boolean(localStorage.getItem('aiDone'));
    const secondDone = localStorage.getItem('ai_lesson2_done') === '1';
    const startWithSecond = firstDone || (!secondDone && level.value !== 'new');
    const index = startWithSecond ? 1 : 0;
    const lesson = lessons[index];
    const budget = Number(minutes.value);
    const reading = budget / 3;
    const reflection = reading;
    const exercise = budget - reading - reflection;
    const label = select => select.selectedOptions[0].textContent;
    const mode = firstDone && secondDone ? '复习' : '从这讲开始';

    summary.textContent = label(level) + ' · ' + label(scenario) + ' · 今天 ' + budget + ' 分钟。' + mode + '：' + lesson.name + '。';
    const activities = [
      reading + ' 分钟阅读：' + lesson.study,
      exercise + ' 分钟练习：' + practice[scenario.value][index],
      reflection + ' 分钟复盘：用自己的话写下结论、依据和一个待验证的问题。'
    ];
    steps.replaceChildren(...activities.map(activity => {
      const item = document.createElement('li');
      item.textContent = activity;
      return item;
    }));
    lessonLink.href = lesson.link;
    lessonLink.textContent = '打开' + lesson.name;
    prompt.value = [
      '请担任我的 AI Academy 学习教练，用通俗中文帮我完成一次 AI 学习。',
      '我的 AI 基础：' + label(level) + '。',
      '我的工作或兴趣场景：' + label(scenario) + '。',
      '我的补充背景或学习问题：' + (background.value.trim() || '未补充。'),
      '今天可用时间：' + budget + ' 分钟。推荐起点：' + lesson.name + '。',
      '课程网址：https://qingyingfengling-ctrl.github.io/ai-academy/' + lesson.link,
      '我的初步安排：',
      ...activities.map(activity => '- ' + activity),
      '请据此调整成一份可执行的学习计划，给出一个贴近我场景的虚构案例、具体练习和判断答案是否正确的方法。用中英文标注首次出现的术语。若需要补充假设，请明确说明。'
    ].join('\n');
    copyStatus.textContent = '';
    result.hidden = false;
    resultTitle.focus();
  });

  document.getElementById('personal-plan-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(prompt.value);
      copyStatus.textContent = '提示词已复制。';
    } catch {
      prompt.focus();
      prompt.select();
      copyStatus.textContent = '已选中提示词，请使用浏览器的复制功能。';
    }
  });
})();
