(() => {
  const byId = id => document.getElementById(id);
  const bind = (ids, event, action) => ids.forEach(id => byId(id).addEventListener(event, action));
  const enc = new TextEncoder();
  const text = byId('ctx-text');

  function measureText() {
    const sample = text.value;
    byId('ctx-text-result').textContent = 'Unicode 码点：' + Array.from(sample).length +
      ' 个 · UTF-8：' + enc.encode(sample).length + ' 字节。真实模型词元数请用对应分词器核对。';
  }
  text.addEventListener('input', measureText);
  document.querySelectorAll('[data-ctx-sample]').forEach(button => {
    button.addEventListener('click', () => {
      text.value = button.dataset.ctxSample;
      measureText();
    });
  });
  measureText();

  const budgetIds = ['ctx-window', 'ctx-output-cap', 'ctx-rules', 'ctx-history', 'ctx-evidence', 'ctx-reserve'];
  const number = id => byId(id).valueAsNumber;
  const validNumbers = ids => ids.every(id => byId(id).value !== '' && byId(id).validity.valid);
  function budget() {
    const result = byId('ctx-budget-result');
    const meter = byId('ctx-budget-meter');
    if (!validNumbers(budgetIds)) {
      result.textContent = '请在每个框内输入范围有效的整数。';
      meter.hidden = true;
      return;
    }
    const [windowLimit, outputLimit, rules, history, evidence, requested] = budgetIds.map(number);
    const input = rules + history + evidence;
    const outputBudget = Math.max(0, Math.min(outputLimit, windowLimit - input));
    const problems = [];
    if (requested > outputLimit) problems.push('预留超出输出上限 ' + (requested - outputLimit) + ' 个词元');
    if (input > windowLimit) problems.push('输入单独超出窗口 ' + (input - windowLimit) + ' 个词元');
    else if (input + requested > windowLimit) problems.push('输入加预留超出窗口 ' + (input + requested - windowLimit) + ' 个词元');
    result.textContent = '输入 ' + input + '，当前最多可预留 ' + outputBudget + '。' +
      (problems.length ? problems.join('；') + '。' : '预算通过，预留后剩余 ' + (windowLimit - input - requested) + '。');
    meter.hidden = false;
    meter.max = windowLimit;
    meter.value = Math.min(windowLimit, input + Math.min(requested, outputLimit));
  }
  bind(budgetIds, 'input', budget);
  budget();

  const caseFields = ['ctx-have-stock', 'ctx-have-terms', 'ctx-have-price', 'ctx-case-budget', 'ctx-case-discount'];
  const [stockField, termsField, priceField, caseBudget, caseDiscount] = caseFields;
  const example = { sold: 84, days: 7, lead: 5, available: 23, incoming: 0, carton: 10, unitCost: 90, discountLimit: 10 };
  function checkCase() {
    const result = byId('ctx-case-result');
    const lines = [];
    const hasStock = byId(stockField).checked;
    const hasTerms = byId(termsField).checked;
    const demand = Math.ceil(example.sold / example.days * example.lead);
    const gap = Math.max(0, demand - example.available - example.incoming);

    lines.push(hasStock ? '库存：预计需求 ' + demand + ' 件，理论缺口 ' + gap + ' 件。' : '缺库存或交期，理论缺口无法核算。');
    if (hasStock && hasTerms && validNumbers([caseBudget])) {
      const order = Math.ceil(gap / example.carton) * example.carton;
      const cost = order * example.unitCost;
      const extra = cost - number(caseBudget);
      lines.push('补足缺口需订 ' + order + ' 件，预计 ' + cost + ' 元。' +
        (extra > 0 ? '超预算 ' + extra + ' 元，转人工核验。' : '在预算内，仍需审批。'));
    } else if (!hasTerms || !hasStock) {
      lines.push('采购：资料不全，无法得出可执行订货数或预算结论。');
    } else {
      lines.push('采购：请输入有效的预算整数。');
    }
    if (byId(priceField).checked && validNumbers([caseDiscount])) {
      const difference = number(caseDiscount) - example.discountLimit;
      lines.push(difference > 0 ? '促销：高出政策上限 ' + difference + ' 个百分点。' : '促销：降价幅度在政策上限内。');
    } else {
      lines.push(byId(priceField).checked ? '促销：请输入 0–100 的整数。' : '缺折扣政策，不能判断降价是否合规。');
    }
    result.replaceChildren(...lines.map(line => {
      const p = document.createElement('p');
      p.textContent = line;
      return p;
    }));
  }
  bind(caseFields, 'input', checkCase);
  checkCase();

  const questions = [
    ['同一货号换成带连字符的写法，如何了解词元数变化？',
      ['在目标编码中对两种写法分别计数', '比较两种写法的 UTF-8 字节差', '用中文字符数加上英文单词数'], 0,
      '分词器根据编码和词表处理片段。字节数可以测数据大小，但一个词元可跨越多个字节，不能用字节差推导词元差。'],
    ['上下文窗口在请求中最接近什么含义？',
      ['前端永久保存的历史条目总量', '模型本轮可用的序列容量', '一次请求可以返回的最大文本长度'], 1,
      '窗口约束模型本次处理的序列总量。历史保存量由应用管理，输出另有独立上限。'],
    ['上传附件后，哪种结论最稳妥？',
      ['每一页都以原始字节完整进入输入', '附件计量一定等于网页显示的字数', '是否提取全文或检索部分取决于产品处理方式'], 2,
      '需查看附件与工具的处理文档。可见文件和模型本轮收到的输入之间可能还有提取、转换或检索步骤。'],
    ['窗口 12,000，输入 11,200，最大输出 2,000，最多应预留多少？',
      ['800', '2,000', '2,800'], 0,
      '总窗口只剩 800。可规划的输出取剩余窗口与最大输出两者的较小值。'],
    ['A17 的理论缺口 37 件，一箱 10 件、90 元一件、预算 3,500 元。怎样写建议？',
      ['按 37 件和 3,330 元执行', '四箱需 3,600 元，超预算 100 元，提交审批或调整方案', '三箱在预算内，也足以覆盖理论缺口'], 1,
      '应向上取整到 4 箱才覆盖缺口。3 箱只有 30 件，仍有 7 件缺口；采购还应核对交期和货源。'],
    ['支持很长的上下文，但多次遗漏位于月底周报中间的规则。优先试什么？',
      ['换更大的窗口继续发送同一份资料', '把会话记忆设为开启，直接假定规则会进入输入', '直接附上规则原文和日期，要求引用，再用样本检验'], 2,
      '放得下与能够准确利用是两个问题。把规则作为有出处的证据，并用对照样本检查遗漏和错误引用。'],
    ['输入费率每百万词元 2 元，输出 8 元。输入 10,000、输出 500，无其他费用，单次多少钱？',
      ['0.084 元', '0.024 元', '0.021 元'], 1,
      '输入费用是 10,000 ÷ 1,000,000 × 2 = 0.02 元。输出费用为 0.004 元，两者相加。'],
    ['从一段太长的旧会话迁移 A17 任务，哪份交接更能支持复核？',
      ['目标、原样硬约束、带日期的证据和未决事项', '完整保留模型最终建议，省略各条来源', '只保留简短结论和模型自报的置信度'], 0,
      '新会话需要可以核对的输入。建议和置信度不能还原政策出处或缺失的数据。']
  ];

  const quiz = byId('ctx-quiz');
  const score = byId('ctx-score');
  const quizKey = 'ai_lesson3_quiz';
  const feedback = questions.map(([question, options], index) => {
    const group = document.createElement('fieldset');
    const title = document.createElement('legend');
    title.textContent = (index + 1) + '. ' + question;
    group.append(title);
    options.forEach((option, choice) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'ctx-q' + index;
      input.value = choice;
      input.required = true;
      label.append(input, ' ' + 'ABC'[choice] + '. ' + option);
      group.append(label);
    });
    const answer = document.createElement('p');
    answer.className = 'result';
    answer.hidden = true;
    group.append(answer);
    byId('ctx-questions').append(group);
    return answer;
  });

  function grade(answers) {
    let points = 0;
    questions.forEach(([, options, correct, explanation], i) => {
      const correctChoice = answers[i] === correct;
      if (correctChoice) points++;
      feedback[i].hidden = false;
      feedback[i].textContent = (correctChoice ? '回答正确。' : '正确答案：' + options[correct] + '。') + explanation;
    });
    score.textContent = '客观题 ' + points + ' / ' + questions.length + ' 分，开放题请对照参考框架自评。';
  }
  function clearScore() {
    score.textContent = '';
    feedback.forEach(item => { item.hidden = true; item.textContent = ''; });
  }
  quiz.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(quiz);
    const answers = questions.map((_, index) => Number(data.get('ctx-q' + index)));
    grade(answers);
    localStorage.setItem(quizKey, JSON.stringify(answers));
  });
  quiz.addEventListener('change', clearScore);
  quiz.addEventListener('reset', () => { clearScore(); localStorage.removeItem(quizKey); });
  try {
    const saved = JSON.parse(localStorage.getItem(quizKey));
    if (Array.isArray(saved) && saved.length === questions.length && saved.every(v => [0, 1, 2].includes(v))) {
      saved.forEach((value, index) => { quiz.elements.namedItem('ctx-q' + index).value = String(value); });
      grade(saved);
    }
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    localStorage.removeItem(quizKey);
  }

  const completion = byId('ctx-completion');
  const doneKey = 'ai_lesson3_done';
  const renderDone = () => { completion.textContent = localStorage.getItem(doneKey) === '1' ? '第三讲已完成。' : ''; };
  const reference = byId('ctx-reference-done');
  reference.checked = localStorage.getItem('ai_lesson3_reference') === '1';
  reference.addEventListener('change', () => localStorage.setItem('ai_lesson3_reference', reference.checked ? '1' : '0'));
  ['ctx-notes', 'ctx-open-plan', 'ctx-open-risk'].forEach(id => {
    const input = byId(id);
    const key = 'ai_lesson3_' + id.slice(4);
    input.value = localStorage.getItem(key) ?? '';
    input.addEventListener('input', () => localStorage.setItem(key, input.value));
  });
  byId('ctx-complete').addEventListener('click', () => {
    localStorage.setItem(doneKey, '1');
    updateProgress();
    renderDone();
  });
  renderDone();
})();
