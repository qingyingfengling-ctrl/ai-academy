(() => {
  const lesson = document.getElementById('lesson-two');
  const byId = id => document.getElementById(id);

  const tokenInput = byId('llm-token-input');
  const tokenMode = byId('llm-token-mode');
  const tokenPieces = byId('llm-token-pieces');
  const tokenCount = byId('llm-token-count');
  const chunks = ['SKU-', '需要', '补货', '白衬衫', 'A17', '库存', 'Transformer', 'Token']
    .sort((left, right) => right.length - left.length);

  function renderTokens() {
    const text = tokenInput.value;
    const pieces = [];
    for (let offset = 0; offset < text.length;) {
      const matched = tokenMode.value === 'chunks' && chunks.find(piece => text.startsWith(piece, offset));
      const piece = matched || String.fromCodePoint(text.codePointAt(offset));
      pieces.push(piece);
      offset += piece.length;
    }
    tokenPieces.replaceChildren(...pieces.map(piece => {
      const chip = document.createElement('span');
      chip.textContent = piece.replace(/ /g, '␠');
      return chip;
    }));
    tokenCount.textContent = pieces.length ? '演示结果：' + pieces.length + ' 个词元' : '请输入一段文字。';
  }

  tokenInput.addEventListener('input', renderTokens);
  tokenMode.addEventListener('change', renderTokens);
  renderTokens();

  const attentionQuery = byId('llm-attention-query');
  const attentionWeights = byId('llm-attention-weights');
  const attentionResult = byId('llm-attention-result');
  const attentionTokens = ['白衬衫', '库存不足', '建议', '补货'];
  const attentionScores = [[1.4], [0.5, 1.5], [0.25, 1.8, 0.65], [0.2, 2.4, 0.8, 1]];
  const stockSignals = [0.1, 0.9, 0.25, 0.45];

  function renderAttention() {
    const position = Number(attentionQuery.value);
    const scores = attentionScores[position];
    const exponentials = scores.map(score => Math.exp(score));
    const total = exponentials.reduce((sum, value) => sum + value, 0);
    const weights = exponentials.map(value => value / total);
    const signal = weights.reduce((sum, weight, index) => sum + weight * stockSignals[index], 0);
    attentionWeights.replaceChildren(...attentionTokens.map((token, index) => {
      const row = document.createElement('div');
      const label = document.createElement('span');
      const meter = document.createElement('meter');
      const value = document.createElement('span');
      label.textContent = token;
      meter.max = 1;
      meter.value = weights[index] ?? 0;
      meter.setAttribute('aria-label', token + '的注意力权重');
      value.textContent = index > position ? '0% · 掩码' : (meter.value * 100).toFixed(1) + '%';
      row.append(label, meter, value);
      return row;
    }));
    attentionResult.textContent = '可见位置：' + (position + 1) + ' 个；库存信号的加权和：' + signal.toFixed(2) + '。';
  }

  attentionQuery.addEventListener('change', renderAttention);
  renderAttention();

  const nextText = byId('llm-next-text');
  const nextOptions = byId('llm-next-options');
  const initialText = '白衬衫还有 24 件，因此';
  const continuations = {
    start: [['建议', 60, 'suggest'], ['暂不', 40, 'wait']],
    suggest: [['核对', 72, 'check'], ['记录', 28, 'record']],
    wait: [['追加', 66, 'order'], ['下单', 34, 'order']],
    check: [['交期', 75, 'period'], ['需求', 25, 'period']],
    record: [['现货', 80, 'period'], ['库存', 20, 'period']],
    order: [['，先核实交期', 82, 'period'], ['，等待审批', 18, 'period']],
    period: [['。', 100, 'end']],
    end: []
  };
  let nextState = 'start';
  let generated = '';

  function renderCandidates() {
    nextText.textContent = initialText + generated;
    const candidates = continuations[nextState];
    nextOptions.replaceChildren(...candidates.map(([token, probability, target]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = token + ' · ' + probability + '%';
      button.addEventListener('click', () => {
        generated += token;
        nextState = target;
        renderCandidates();
        const nextControl = nextOptions.querySelector('button') || byId('llm-next-reset');
        nextControl.focus();
      });
      return button;
    }));
    if (!candidates.length) nextOptions.textContent = '生成结束。重置后可选择另一条路径。';
  }

  byId('llm-next-reset').addEventListener('click', () => {
    nextState = 'start';
    generated = '';
    renderCandidates();
    nextOptions.querySelector('button').focus();
  });
  renderCandidates();

  const resourceCount = byId('llm-resource-count');
  const resources = Array.from(lesson.querySelectorAll('[data-llm-resource]'));
  function renderResourceCount() {
    const done = resources.filter(input => input.checked).length;
    resourceCount.textContent = '已打卡 ' + done + ' / ' + resources.length + ' 项';
  }
  resources.forEach(input => {
    const key = 'ai_lesson2_resource_' + input.dataset.llmResource;
    input.checked = localStorage.getItem(key) === '1';
    input.addEventListener('change', () => {
      if (input.checked) localStorage.setItem(key, '1');
      else localStorage.removeItem(key);
      renderResourceCount();
    });
  });
  renderResourceCount();

  const quiz = byId('llm-quiz');
  const score = byId('llm-score');
  const answerKey = 'ai_lesson2_quiz';
  const questions = [
    ['模型答对一道复杂题，哪项结论最稳妥？',
      ['它一定拥有主观意识', '它在这道题上表现有效，可用新样本继续验证', '它知道公司当前库存'], 1,
      '答对是可观察的任务表现。主观意识不能由一次作答推出，实时库存也需要业务数据或工具证据。'],
    ['为什么同一条 SKU 编码在两个模型里可能有不同词元数？',
      ['词元数只能在训练时获得', '每套模型最多只识别一个词元', '分词器的词表和切分规则可以不同'], 2,
      '分词器把字符或字节片段映射成编号。同一编码中的连字符、大小写和空格可能以不同方式匹配各模型的词表。'],
    ['下列哪个描述最接近向量嵌入？',
      ['根据词元编号取出一组可计算的数字', '把商品图片压缩成一个文件名', '按拼音给词语排序'], 0,
      '编号用于索引嵌入表，向量才是后续网络使用的初始表示。编号相邻不代表语义相近。'],
    ['在带因果掩码的自注意力中，第 2 个词元可以直接读取什么？',
      ['第 3 个及之后的词元', '第 1 个词元和它自己', '只有模型最终选中的词元'], 1,
      '因果掩码把未来位置排除在注意力计算之外。可见位置的分数归一化后，仍可同时汇集多个位置的信息。'],
    ['在同一个开头里选了不同下一词元，接下来通常会怎样？',
      ['下一步概率一定完全相同', '模型参数会在回复中自动改写', '词元加入输入后，下一步候选概率可随之改变'], 2,
      '自回归生成把新词元接回上下文，后续概率基于新前缀重新计算。普通推理使用已有参数。'],
    ['哪一项会通过优化过程更新参数？',
      ['用库存表作当次问答', '在批准的数据上执行微调', '把温度调高以后再问一次'], 1,
      '微调是新的训练过程。表格改变输入，温度改变解码时的分布，二者并不直接更新模型参数。'],
    ['企业试用 GPT 和 Claude，哪种比较最可靠？',
      ['固定样本和验收标准，记录版本、成本及证据质量', '使用不同样本，只挑一条最精彩回答', '根据品牌猜出参数量再排名'], 0,
      '相同样本、规则、工具条件和指标能让结果可复现。模型版本会变化，未披露的参数量不能作为事实。'],
    ['C14 缺供应商交期时，建议如何处理？',
      ['用 A17 的交期补填并直接下单', '只根据三天后到货就断言没有断货风险', '记录已知现货和在途，标明缺交期并转人工核对'], 2,
      '缺交期就不能计算完整交期需求。发现现货可能先于在途耗尽时还要提示短时风险；下单仍需审核。']
  ];

  const feedback = questions.map(([question, options], index) => {
    const fieldset = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = (index + 1) + '. ' + question;
    fieldset.append(legend);
    options.forEach((option, choice) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'llm-q' + index;
      input.value = choice;
      input.required = true;
      label.append(input, ' ' + 'ABC'[choice] + '. ' + option);
      fieldset.append(label);
    });
    const explanation = document.createElement('p');
    explanation.className = 'result';
    explanation.hidden = true;
    fieldset.append(explanation);
    byId('llm-questions').append(fieldset);
    return explanation;
  });

  function grade(answers) {
    let correctCount = 0;
    questions.forEach(([, options, correct, explanation], index) => {
      const isCorrect = answers[index] === correct;
      if (isCorrect) correctCount++;
      feedback[index].textContent = (isCorrect ? '回答正确。' : '回答错误。正确答案为 ' + 'ABC'[correct] + '：' + options[correct] + '。') + explanation;
      feedback[index].hidden = false;
    });
    score.textContent = '成绩 ' + correctCount + ' / ' + questions.length + ' 分';
  }

  function clearResults() {
    feedback.forEach(item => {
      item.hidden = true;
      item.textContent = '';
    });
    score.textContent = '';
  }

  quiz.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(quiz);
    const answers = questions.map((_, index) => Number(data.get('llm-q' + index)));
    grade(answers);
    localStorage.setItem(answerKey, JSON.stringify(answers));
  });
  quiz.addEventListener('change', clearResults);
  quiz.addEventListener('reset', () => {
    clearResults();
    localStorage.removeItem(answerKey);
  });

  const savedAnswers = localStorage.getItem(answerKey);
  if (savedAnswers) {
    try {
      const answers = JSON.parse(savedAnswers);
      if (Array.isArray(answers) && answers.length === questions.length &&
          answers.every(answer => Number.isInteger(answer) && answer >= 0 && answer <= 2)) {
        answers.forEach((answer, index) => {
          quiz.elements.namedItem('llm-q' + index).value = String(answer);
        });
        grade(answers);
      }
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      localStorage.removeItem(answerKey);
    }
  }

  const notes = byId('llm-notes');
  notes.value = localStorage.getItem('ai_lesson2_notes') ?? '';
  notes.addEventListener('input', () => localStorage.setItem('ai_lesson2_notes', notes.value));

  function showCompletion() {
    byId('llm-completion-status').textContent =
      localStorage.getItem('ai_lesson2_done') === '1' ? '第二讲已完成，进度已更新。' : '';
  }

  byId('llm-complete').addEventListener('click', () => {
    localStorage.setItem('ai_lesson2_done', '1');
    updateProgress();
    showCompletion();
  });
  showCompletion();
})();
